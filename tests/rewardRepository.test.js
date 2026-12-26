const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const pool = require('../backend/data-access/connection');

const progressRepository = require(
    '../backend/data-access/progressRepository'
);

const rewardRepository = require(
    '../backend/data-access/rewardRepository'
);

after(async () => {
    await pool.end();
});

// Create a temporary activity result
async function withTestResult(callback) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const resultId = await progressRepository.createResult(
            connection,
            {
                child_id: 2,
                activity_id: 1,
                attempt_token: randomUUID(),
                total_questions: 3,
                correct_answers: 3
            }
        );

        await callback(connection, resultId);

    } finally {
        try {
            await connection.rollback();
        } finally {
            connection.release();
        }
    }
}

// Test 1: Save and retrieve reward points
test('should save and retrieve reward points', async () => {
    await withTestResult(async (connection, resultId) => {
        await rewardRepository.createReward(
            connection,
            resultId,
            30
        );

        const reward = await rewardRepository.findByResultId(
            resultId,
            connection
        );

        assert.equal(reward.result_id, resultId);
        assert.equal(reward.points, 30);
    });
});

// Test 2: Check reward history and summary
test('should return the correct reward summary and history', async () => {
    await withTestResult(async (connection, resultId) => {
        const before =
            await rewardRepository.findSummary(2, connection);

        await rewardRepository.createReward(
            connection,
            resultId,
            30
        );

        const summary =
            await rewardRepository.findSummary(2, connection);

        const history =
            await rewardRepository.findHistory(2, connection);

        const otherChildHistory =
            await rewardRepository.findHistory(3, connection);

        assert.equal(
            Number(summary.total_points),
            Number(before.total_points) + 30
        );

        assert.ok(
            history.some(reward => reward.result_id === resultId)
        );

        assert.ok(
            !otherChildHistory.some(
                reward => reward.result_id === resultId
            )
        );
    });
});

// Test 3: Prevent duplicate rewards
test('should prevent duplicate rewards for the same result', async () => {
    await withTestResult(async (connection, resultId) => {
        await rewardRepository.createReward(
            connection,
            resultId,
            30
        );

        await assert.rejects(
            () => rewardRepository.createReward(
                connection,
                resultId,
                30
            ),
            {
                code: 'ER_DUP_ENTRY'
            }
        );
    });
});