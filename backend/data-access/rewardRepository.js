const pool = require('./connection');

// Save reward points for a completed activity
async function createReward(connection, resultId, points) {
    const [response] = await connection.execute(
        `INSERT INTO rewards (
            result_id,
            points
         )
         VALUES (?, ?)`,
        [resultId, points]
    );

    return response.insertId;
}

// Find the reward for a completed activity
async function findByResultId(resultId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            reward_id,
            result_id,
            points,
            earned_at
         FROM rewards
         WHERE result_id = ?`,
        [resultId]
    );

    return rows[0] || null;
}

// Get a child's reward history
async function findHistory(childId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            r.reward_id,
            r.result_id,
            a.title,
            r.points,
            r.earned_at
         FROM rewards r
         JOIN activity_results ar
            ON r.result_id = ar.result_id
         JOIN activities a
            ON ar.activity_id = a.activity_id
         WHERE ar.child_id = ?
         ORDER BY r.earned_at DESC, r.reward_id DESC`,
        [childId]
    );

    return rows;
}

// Get the total reward points of a child
async function findSummary(childId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            COALESCE(SUM(r.points), 0) AS total_points,
            COUNT(r.reward_id) AS total_rewards
         FROM rewards r
         JOIN activity_results ar
            ON r.result_id = ar.result_id
         WHERE ar.child_id = ?`,
        [childId]
    );

    return rows[0];
}

module.exports = {
    createReward,
    findByResultId,
    findHistory,
    findSummary
};