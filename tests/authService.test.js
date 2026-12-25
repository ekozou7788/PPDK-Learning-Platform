const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const authService = require(
    '../backend/services/authentication/authService'
);

const pool = require('../backend/data-access/connection');

// Test valid teacher login
test('Teacher can log in with correct credentials', async () => {
    const user = await authService.authenticate(
        'teacher01',
        'TeacherDemo2026!',
        'teacher'
    );

    assert.ok(user);
    assert.equal(user.role, 'teacher');
});

// Test valid child login
test('Child can log in with correct credentials', async () => {
    const user = await authService.authenticate(
        'child01',
        '1234',
        'child'
    );

    assert.ok(user);
    assert.equal(user.role, 'child');
});

// Test incorrect password
test('Incorrect password is rejected', async () => {
    const user = await authService.authenticate(
        'child01',
        '9999',
        'child'
    );

    assert.equal(user, null);
});

// Test incorrect role
test('Child cannot log in as teacher', async () => {
    const user = await authService.authenticate(
        'child01',
        '1234',
        'teacher'
    );

    assert.equal(user, null);
});

// Test unknown username
test('Unknown username is rejected', async () => {
    const user = await authService.authenticate(
        'unknown_user',
        '1234',
        'child'
    );

    assert.equal(user, null);
});

// Test password hash protection
test('Password hash is not returned', async () => {
    const user = await authService.authenticate(
        'child01',
        '1234',
        'child'
    );

    assert.ok(user);
    assert.equal('password_hash' in user, false);
});

// Close the database connection pool
after(async () => {
    await pool.end();
});