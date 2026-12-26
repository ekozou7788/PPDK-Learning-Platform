const pool = require('./connection');

// Get students assigned to a teacher
async function findStudentsByTeacherId(teacherId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            user_id AS child_id,
            username,
            full_name
         FROM users
         WHERE teacher_id = ?
           AND role = 'child'
         ORDER BY full_name, user_id`,
        [teacherId]
    );

    return rows;
}

// Find one student assigned to a teacher
async function findStudentById(teacherId, childId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            user_id AS child_id,
            username,
            full_name
         FROM users
         WHERE teacher_id = ?
           AND user_id = ?
           AND role = 'child'`,
        [teacherId, childId]
    );

    return rows[0] || null;
}

// Get learning statistics for all assigned students
async function findStudentSummaries(teacherId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            u.user_id AS child_id,
            u.username,
            u.full_name,
            COUNT(ar.result_id) AS total_attempts,
            COUNT(DISTINCT ar.activity_id) AS completed_activities,
            COALESCE(SUM(ar.total_questions), 0) AS total_questions,
            COALESCE(SUM(ar.correct_answers), 0) AS correct_answers,
            COALESCE(SUM(r.points), 0) AS total_points,
            MAX(ar.completed_at) AS last_completed_at
         FROM users u
         LEFT JOIN activity_results ar
             ON u.user_id = ar.child_id
         LEFT JOIN rewards r
             ON ar.result_id = r.result_id
         WHERE u.teacher_id = ?
           AND u.role = 'child'
         GROUP BY
             u.user_id,
             u.username,
             u.full_name
         ORDER BY u.full_name, u.user_id`,
        [teacherId]
    );

    return rows;
}

// Get the learning summary of one assigned student
async function findStudentSummary(teacherId, childId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            u.user_id AS child_id,
            u.username,
            u.full_name,
            COUNT(ar.result_id) AS total_attempts,
            COUNT(DISTINCT ar.activity_id) AS completed_activities,
            COALESCE(SUM(ar.total_questions), 0) AS total_questions,
            COALESCE(SUM(ar.correct_answers), 0) AS correct_answers,
            COALESCE(SUM(r.points), 0) AS total_points,
            MAX(ar.completed_at) AS last_completed_at
         FROM users u
         LEFT JOIN activity_results ar
             ON u.user_id = ar.child_id
         LEFT JOIN rewards r
             ON ar.result_id = r.result_id
         WHERE u.teacher_id = ?
           AND u.user_id = ?
           AND u.role = 'child'
         GROUP BY
             u.user_id,
             u.username,
             u.full_name`,
        [teacherId, childId]
    );

    return rows[0] || null;
}

// Get learning history for an assigned student
async function findStudentHistory(teacherId, childId, db = pool) {
    const [rows] = await db.execute(
        `SELECT
            ar.result_id,
            ar.activity_id,
            a.title,
            a.category,
            ar.total_questions,
            ar.correct_answers,
            COALESCE(r.points, 0) AS points,
            ar.completed_at
         FROM activity_results ar
         INNER JOIN users u
             ON ar.child_id = u.user_id
         INNER JOIN activities a
             ON ar.activity_id = a.activity_id
         LEFT JOIN rewards r
             ON ar.result_id = r.result_id
         WHERE u.teacher_id = ?
           AND u.user_id = ?
           AND u.role = 'child'
         ORDER BY ar.completed_at DESC,
                  ar.result_id DESC`,
        [teacherId, childId]
    );

    return rows;
}

// Get learning performance by activity category
async function findStudentCategorySummary(
    teacherId,
    childId,
    db = pool
) {
    const [rows] = await db.execute(
        `SELECT
            a.category,
            COUNT(ar.result_id) AS total_attempts,
            COALESCE(SUM(ar.total_questions), 0) AS total_questions,
            COALESCE(SUM(ar.correct_answers), 0) AS correct_answers,
            COALESCE(SUM(r.points), 0) AS total_points
         FROM activity_results ar
         INNER JOIN users u
             ON ar.child_id = u.user_id
         INNER JOIN activities a
             ON ar.activity_id = a.activity_id
         LEFT JOIN rewards r
             ON ar.result_id = r.result_id
         WHERE u.teacher_id = ?
           AND u.user_id = ?
           AND u.role = 'child'
         GROUP BY a.category
         ORDER BY a.category`,
        [teacherId, childId]
    );

    return rows;
}

module.exports = {
    findStudentsByTeacherId,
    findStudentById,
    findStudentSummaries,
    findStudentSummary,
    findStudentHistory,
    findStudentCategorySummary
};