const pool = require('./connection');

// Get all active learning activities
async function findAllActive() {
    const [rows] = await pool.query(`
        SELECT activity_id, title, description,
               category, difficulty
        FROM activities
        WHERE is_active = TRUE
        ORDER BY activity_id
    `);

    return rows;
}

// Get one active learning activity
async function findActiveById(activityId) {
    const [rows] = await pool.execute(`
        SELECT activity_id, title, description,
               category, difficulty
        FROM activities
        WHERE activity_id = ?
          AND is_active = TRUE
    `, [activityId]);

    return rows[0] || null;
}

// Get questions belonging to an active activity
async function findQuestionsByActivityId(activityId) {
    const [rows] = await pool.execute(`
        SELECT q.question_id, q.question_text,
               q.image_url, q.audio_url, q.display_order
        FROM questions q
        JOIN activities a
            ON q.activity_id = a.activity_id
        WHERE a.activity_id = ?
          AND a.is_active = TRUE
        ORDER BY q.display_order
    `, [activityId]);

    return rows;
}

// Get answer options without revealing correct answers
async function findOptionsByActivityId(activityId) {
    const [rows] = await pool.execute(`
        SELECT o.option_id, o.question_id,
               o.option_text, o.image_url
        FROM answer_options o
        JOIN questions q
            ON o.question_id = q.question_id
        JOIN activities a
            ON q.activity_id = a.activity_id
        WHERE a.activity_id = ?
          AND a.is_active = TRUE
        ORDER BY q.display_order, o.option_id
    `, [activityId]);

    return rows;
}

// Find the selected answer for verification
async function findAnswerOption(activityId, questionId, optionId) {
    const [rows] = await pool.execute(`
        SELECT o.option_id, o.question_id, o.is_correct
        FROM answer_options o
        JOIN questions q
            ON o.question_id = q.question_id
        JOIN activities a
            ON q.activity_id = a.activity_id
        WHERE a.activity_id = ?
          AND q.question_id = ?
          AND o.option_id = ?
          AND a.is_active = TRUE
    `, [activityId, questionId, optionId]);

    return rows[0] || null;
}

module.exports = {
    findAllActive,
    findActiveById,
    findQuestionsByActivityId,
    findOptionsByActivityId,
    findAnswerOption
};