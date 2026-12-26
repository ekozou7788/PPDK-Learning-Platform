const pool = require('./connection');

// Get questions and options for score calculation
async function findActivityAnswerOptions(activityId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            q.question_id,
            o.option_id,
            o.is_correct
         FROM activities a
         JOIN questions q
            ON a.activity_id = q.activity_id
         LEFT JOIN answer_options o
            ON q.question_id = o.question_id
         WHERE a.activity_id = ?
           AND a.is_active = TRUE
         ORDER BY q.display_order, o.option_id`,
        [activityId]
    );

    return rows;
}

// Find an existing learning attempt
async function findByAttemptToken(attemptToken, db = pool) {
    const [rows] = await db.execute(
        `SELECT *
         FROM activity_results
         WHERE attempt_token = ?`,
        [attemptToken]
    );

    return rows[0] || null;
}

// Save an activity result
async function createResult(connection, result) {
    const [response] = await connection.execute(
        `INSERT INTO activity_results (
            child_id,
            activity_id,
            attempt_token,
            total_questions,
            correct_answers
         )
         VALUES (?, ?, ?, ?, ?)`,
        [
            result.child_id,
            result.activity_id,
            result.attempt_token,
            result.total_questions,
            result.correct_answers
        ]
    );

    return response.insertId;
}

// Save an individual answer
async function createAnswer(connection, resultId, answer) {
    await connection.execute(
        `INSERT INTO activity_answers (
            result_id,
            question_id,
            selected_option_id,
            is_correct
         )
         VALUES (?, ?, ?, ?)`,
        [
            resultId,
            answer.question_id,
            answer.selected_option_id,
            answer.is_correct
        ]
    );
}

// Get answers belonging to a saved result
async function findAnswersByResultId(resultId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            question_id,
            selected_option_id,
            is_correct
         FROM activity_answers
         WHERE result_id = ?
         ORDER BY question_id`,
        [resultId]
    );

    return rows;
}

// Get a child's learning history
async function findHistory(childId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            ar.result_id,
            ar.activity_id,
            a.title,
            a.category,
            ar.total_questions,
            ar.correct_answers,
            ar.completed_at,
            COALESCE(r.points, 0) AS points
         FROM activity_results ar
         JOIN activities a
            ON ar.activity_id = a.activity_id
         LEFT JOIN rewards r
            ON ar.result_id = r.result_id
         WHERE ar.child_id = ?
         ORDER BY ar.completed_at DESC, ar.result_id DESC`,
        [childId]
    );

    return rows;
}

// Get a child's overall learning progress
async function findSummary(childId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            COUNT(*) AS total_attempts,
            COUNT(DISTINCT activity_id) AS completed_activities,
            COALESCE(SUM(total_questions), 0) AS total_questions,
            COALESCE(SUM(correct_answers), 0) AS correct_answers
         FROM activity_results
         WHERE child_id = ?`,
        [childId]
    );

    return rows[0];
}

module.exports = {
    findActivityAnswerOptions,
    findByAttemptToken,
    createResult,
    createAnswer,
    findAnswersByResultId,
    findHistory,
    findSummary
};