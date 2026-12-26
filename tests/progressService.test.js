const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const pool = require('../backend/data-access/connection');

const progressService = require(
    '../backend/services/progress-tracking/progressService'
);

const progressRepository = require(
    '../backend/data-access/progressRepository'
);

const testTokens = [];

// Create a valid test submission
function createSubmission() {
    const token = randomUUID();
    testTokens.push(token);

    return {
        activity_id: 1,
        attempt_token: token,
        answers: [
            {
                question_id: 1,
                selected_option_id: 2
            },
            {
                question_id: 2,
                selected_option_id: 5
            },
            {
                question_id: 3,
                selected_option_id: 8
            }
        ]
    };
}

// Remove only the learning records created by these tests
after(async () => {
    try {
        for (const token of testTokens) {
            const connection = await pool.getConnection();

            try {
                await connection.beginTransaction();

                const result =
                    await progressRepository.findByAttemptToken(
                        token,
                        connection
                    );

                if (result && result.child_id === 2) {
                    await connection.execute(
                        'DELETE FROM rewards WHERE result_id = ?',
                        [result.result_id]
                    );

                    await connection.execute(
                        'DELETE FROM activity_answers WHERE result_id = ?',
                        [result.result_id]
                    );

                    await connection.execute(
                        `DELETE FROM activity_results
                         WHERE result_id = ?
                           AND child_id = ?
                           AND attempt_token = ?`,
                        [result.result_id, 2, token]
                    );
                }

                await connection.commit();

            } catch (error) {
                await connection.rollback();
                throw error;

            } finally {
                connection.release();
            }
        }
    } finally {
        await pool.end();
    }
});

// Test 1: Calculate a full score
test('should calculate a full score and 30 reward points', async () => {
    const result = await progressService.submitResult(
        2,
        createSubmission()
    );

    assert.equal(result.total_questions, 3);
    assert.equal(result.correct_answers, 3);
    assert.equal(result.accuracy, 100);
    assert.equal(result.points, 30);
    assert.equal(result.already_saved, false);
});

// Test 2: Calculate a partial score
test('should calculate the correct partial score', async () => {
    const submission = createSubmission();

    submission.answers[0].selected_option_id = 1;

    const result = await progressService.submitResult(
        2,
        submission
    );

    assert.equal(result.correct_answers, 2);
    assert.equal(result.accuracy, 67);
    assert.equal(result.points, 20);
});

// Test 3: Reject invalid submission data
test('should reject invalid submission data', async () => {
    await assert.rejects(
        () => progressService.submitResult(2, {}),
        { status: 400 }
    );
});

// Test 4: Reject incomplete answers
test('should reject an incomplete activity submission', async () => {
    const submission = createSubmission();

    submission.answers.pop();

    await assert.rejects(
        () => progressService.submitResult(2, submission),
        { status: 400 }
    );
});

// Test 5: Reject duplicate questions
test('should reject duplicate questions', async () => {
    const submission = createSubmission();

    submission.answers[1] = {
        question_id: 1,
        selected_option_id: 2
    };

    await assert.rejects(
        () => progressService.submitResult(2, submission),
        { status: 400 }
    );
});

// Test 6: Reject an unrelated answer option
test('should reject an invalid answer option', async () => {
    const submission = createSubmission();

    submission.answers[0].selected_option_id = 5;

    await assert.rejects(
        () => progressService.submitResult(2, submission),
        { status: 400 }
    );
});

// Test 7: Prevent duplicate result submissions
test('should return the existing result for a repeated submission', async () => {
    const submission = createSubmission();

    const first = await progressService.submitResult(
        2,
        submission
    );

    const second = await progressService.submitResult(
        2,
        submission
    );

    assert.equal(first.result_id, second.result_id);
    assert.equal(second.already_saved, true);
    assert.equal(second.points, 30);
});

// Test 8: Reject changed answers with the same token
test('should reject conflicting submissions', async () => {
    const submission = createSubmission();

    await progressService.submitResult(2, submission);

    submission.answers[0].selected_option_id = 1;

    await assert.rejects(
        () => progressService.submitResult(2, submission),
        { status: 409 }
    );
});

// Test 9: Prevent simultaneous duplicate submissions
test('should handle simultaneous duplicate submissions', async () => {
    const submission = createSubmission();

    const results = await Promise.all([
        progressService.submitResult(2, submission),
        progressService.submitResult(2, submission)
    ]);

    assert.equal(
        results[0].result_id,
        results[1].result_id
    );

    assert.equal(
        results.filter(
            result => result.already_saved === false
        ).length,
        1
    );
});

// Test 10: Check learning history and user isolation
test('should return the correct learning history and summary', async () => {
    const result = await progressService.submitResult(
        2,
        createSubmission()
    );

    const history = await progressService.getHistory(2);
    const otherHistory = await progressService.getHistory(3);
    const summary = await progressService.getSummary(2);

    assert.ok(
        history.some(item => item.result_id === result.result_id)
    );

    assert.ok(
        !otherHistory.some(item => item.result_id === result.result_id)
    );

    assert.ok(summary.total_attempts > 0);
    assert.ok(summary.accuracy >= 0);
    assert.ok(summary.accuracy <= 100);
});

// Test 11: Calculate rewards when all answers are incorrect
test('should award zero points when all answers are incorrect', async () => {
    const submission = createSubmission();

    submission.answers[0].selected_option_id = 1;
    submission.answers[1].selected_option_id = 4;
    submission.answers[2].selected_option_id = 7;

    const result = await progressService.submitResult(
        2,
        submission
    );

    assert.equal(result.correct_answers, 0);
    assert.equal(result.accuracy, 0);
    assert.equal(result.points, 0);
});

// Test 12: Verify that repeated submissions do not duplicate records
test('should store only one result and one reward for the same attempt', async () => {
    const submission = createSubmission();

    const result = await progressService.submitResult(
        2,
        submission
    );

    await progressService.submitResult(
        2,
        submission
    );

    const [resultRows] = await pool.execute(
        `SELECT COUNT(*) AS record_count
         FROM activity_results
         WHERE attempt_token = ?`,
        [submission.attempt_token]
    );

    const [answerRows] = await pool.execute(
        `SELECT COUNT(*) AS record_count
         FROM activity_answers
         WHERE result_id = ?`,
        [result.result_id]
    );

    const [rewardRows] = await pool.execute(
        `SELECT
            COUNT(*) AS record_count,
            COALESCE(SUM(points), 0) AS total_points
         FROM rewards
         WHERE result_id = ?`,
        [result.result_id]
    );

    assert.equal(Number(resultRows[0].record_count), 1);
    assert.equal(Number(answerRows[0].record_count), 3);
    assert.equal(Number(rewardRows[0].record_count), 1);
    assert.equal(Number(rewardRows[0].total_points), 30);
});

// Test 13: Reject questions belonging to another activity
test('should reject unrelated questions without saving a result', async () => {
    const submission = createSubmission();

    submission.answers[0] = {
        question_id: 4,
        selected_option_id: 10
    };

    await assert.rejects(
        () => progressService.submitResult(2, submission),
        { status: 400 }
    );

    const saved =
        await progressRepository.findByAttemptToken(
            submission.attempt_token
        );

    assert.equal(saved, null);
});