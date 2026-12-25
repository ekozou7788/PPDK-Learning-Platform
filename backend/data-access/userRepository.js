const pool = require('./connection');

// Find a user by username
async function findByUsername(username) {
    const [rows] = await pool.execute(
        `SELECT user_id, username, password_hash,
                full_name, role, teacher_id
         FROM users
         WHERE username = ?`,
        [username]
    );

    return rows[0] || null;
}

// Find a user by ID
async function findById(userId) {
    const [rows] = await pool.execute(
        `SELECT user_id, username, full_name,
                role, teacher_id
         FROM users
         WHERE user_id = ?`,
        [userId]
    );

    return rows[0] || null;
}

module.exports = {
    findByUsername,
    findById
};