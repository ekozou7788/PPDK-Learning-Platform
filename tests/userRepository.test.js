const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const pool = require('../backend/data-access/connection');
const userRepository = require(
    '../backend/data-access/userRepository'
);

// Test 1: Find teacher account
test('Find teacher by username', async () => {
    const user = await userRepository.findByUsername('teacher01');

    assert.ok(user);
    assert.equal(user.role, 'teacher');
    assert.ok(user.password_hash.startsWith('scrypt$'));
});

// Test 2: Find child account
test('Find child by ID', async () => {
    const user = await userRepository.findById(2);

    assert.ok(user);
    assert.equal(user.username, 'child01');
    assert.equal(user.role, 'child');
    assert.equal(user.teacher_id, 1);
    assert.equal(user.password_hash, undefined);
});

// Test 3: Reject nonexistent account
test('Return null for nonexistent user', async () => {
    const user = await userRepository.findByUsername(
        'nonexistent_user'
    );

    assert.equal(user, null);
});

// Close the database pool after testing
after(async () => {
    await pool.end();
});