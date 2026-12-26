const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const pool = require('../backend/data-access/connection');
const progressRepository = require(
    '../backend/data-access/progressRepository'
);

after(async () => {
    await pool.end();
});

// Create temporary test data
async function withTestTransaction(callback) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();
        await callback(connection);
    } finally {
        try {
            await connection.rollback();
        } finally {
            connection.release();
        }
    }
}

// Test 1: Get answer options
test('should return options for score calculation', async () => {
    const options =
        await progressRepository.findActivityAnswerOptions(1);

    assert.equal(options.length, 9);

    const correctOptions = options.filter(
        option => Number(option.is_correct) === 1
    );

    assert.equal(correctOptions.length, 3);
});

// Test 2: Handle a non-existent activity
test('should return no options for a non-existent activity', async () => {
    const options =
        await progressRepository.findActivityAnswerOptions(999999);

    assert.equal(options.length, 0);
});

// Test 3: Save and retrieve an activity result
test('should save and retrieve an activity result', async () => {
    await withTestTransaction(async connection => {
        const attemptToken = randomUUID();

        const resultId = await progressRepository.createResult(
            connection,
            {
                child_id: 2,
                activity_id: 1,
                attempt_token: attemptToken,
                total_questions: 3,
                correct_answers: 2
            }
        );

        const result =
            await progressRepository.findByAttemptToken(
                attemptToken,
                connection
            );

        assert.equal(result.result_id, resultId);
        assert.equal(result.child_id, 2);
        assert.equal(result.correct_answers, 2);
    });
});

// Test 4: Save and retrieve an individual answer
test('should save and retrieve an individual answer', async () => {
    await withTestTransaction(async connection => {
        const resultId = await progressRepository.createResult(
            connection,
            {
                child_id: 2,
                activity_id: 1,
                attempt_token: randomUUID(),
                total_questions: 3,
                correct_answers: 1
            }
        );

        await progressRepository.createAnswer(
            connection,
            resultId,
            {
                question_id: 1,
                selected_option_id: 2,
                is_correct: true
            }
        );

        const answers =
            await progressRepository.findAnswersByResultId(
                resultId,
                connection
            );

        assert.equal(answers.length, 1);
        assert.equal(answers[0].question_id, 1);
        assert.equal(answers[0].selected_option_id, 2);
        assert.equal(Number(answers[0].is_correct), 1);
    });
});

// Test 5: Check learning history and summary
test('should return the correct learning history and summary', async () => {
    await withTestTransaction(async connection => {
        const before =
            await progressRepository.findSummary(2, connection);

        const resultId = await progressRepository.createResult(
            connection,
            {
                child_id: 2,
                activity_id: 1,
                attempt_token: randomUUID(),
                total_questions: 3,
                correct_answers: 2
            }
        );

        const history =
            await progressRepository.findHistory(2, connection);

        const otherChildHistory =
            await progressRepository.findHistory(3, connection);

        const summary =
            await progressRepository.findSummary(2, connection);

        assert.ok(
            history.some(result => result.result_id === resultId)
        );

        assert.ok(
            !otherChildHistory.some(
                result => result.result_id === resultId
            )
        );

        assert.equal(
            Number(summary.total_attempts),
            Number(before.total_attempts) + 1
        );

        assert.equal(
            Number(summary.correct_answers),
            Number(before.correct_answers) + 2
        );
    });
});