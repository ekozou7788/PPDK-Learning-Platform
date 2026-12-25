const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

const app = require('../backend/server');
const pool = require('../backend/data-access/connection');

let server;
let baseUrl;

// Start a temporary test server
before(async () => {
    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Send a login request
async function login(username, password, role) {
    return fetch(baseUrl + '/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username,
            password,
            role
        })
    });
}

// Test 1: Access without login
test('Unauthenticated access returns 401', async () => {
    const response = await fetch(
        baseUrl + '/api/auth/me'
    );

    assert.equal(response.status, 401);
});

// Test 2: Teacher login
test('Teacher login succeeds', async () => {
    const response = await login(
        'teacher01',
        'TeacherDemo2026!',
        'teacher'
    );

    assert.equal(response.status, 200);

    const result = await response.json();

    assert.equal(result.user.role, 'teacher');
    assert.equal(result.user.username, 'teacher01');
    assert.equal('password_hash' in result.user, false);
});

// Test 3: First child login
test('First child login succeeds', async () => {
    const response = await login(
        'child01',
        '1234',
        'child'
    );

    assert.equal(response.status, 200);

    const result = await response.json();

    assert.equal(result.user.username, 'child01');
    assert.equal(result.user.role, 'child');
});

// Test 4: Second child login
test('Second child login succeeds', async () => {
    const response = await login(
        'child02',
        '5678',
        'child'
    );

    assert.equal(response.status, 200);

    const result = await response.json();

    assert.equal(result.user.username, 'child02');
    assert.equal(result.user.role, 'child');
});

// Test 5: Incorrect password
test('Incorrect password returns 401', async () => {
    const response = await login(
        'child01',
        '9999',
        'child'
    );

    assert.equal(response.status, 401);
});

// Test 6: Incorrect role
test('Child cannot log in as teacher', async () => {
    const response = await login(
        'child01',
        '1234',
        'teacher'
    );

    assert.equal(response.status, 401);
});

// Test 7: Missing username
test('Invalid input returns 400', async () => {
    const response = await login(
        '',
        '1234',
        'child'
    );

    assert.equal(response.status, 400);
});

// Test 8: Session and logout
test('Session is valid until logout', async () => {
    const loginResponse = await login(
        'teacher01',
        'TeacherDemo2026!',
        'teacher'
    );

    assert.equal(loginResponse.status, 200);

    const cookie = loginResponse.headers
        .get('set-cookie')
        .split(';')[0];

    // Access current user with session cookie
    const userResponse = await fetch(
        baseUrl + '/api/auth/me',
        {
            headers: {
                Cookie: cookie
            }
        }
    );

    assert.equal(userResponse.status, 200);

    const result = await userResponse.json();

    assert.equal(result.user.username, 'teacher01');

    // Logout
    const logoutResponse = await fetch(
        baseUrl + '/api/auth/logout',
        {
            method: 'POST',
            headers: {
                Cookie: cookie
            }
        }
    );

    assert.equal(logoutResponse.status, 200);

    // Old session must no longer work
    const finalResponse = await fetch(
        baseUrl + '/api/auth/me',
        {
            headers: {
                Cookie: cookie
            }
        }
    );

    assert.equal(finalResponse.status, 401);
});

// Test 9: Repeated failed login attempts
test('Repeated failed login attempts are limited', async () => {
    let blocked = false;

    for (let i = 0; i < 11; i++) {
        const response = await login(
            'child01',
            '9999',
            'child'
        );

        if (response.status === 429) {
            blocked = true;
            break;
        }

        assert.equal(response.status, 401);
    }

    assert.equal(blocked, true);
});

// Close the test server and database pool
after(async () => {
    if (server) {
        await new Promise((resolve) => {
            server.close(resolve);
        });
    }

    await pool.end();
});