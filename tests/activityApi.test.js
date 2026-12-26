const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

const app = require('../backend/server');
const pool = require('../backend/data-access/connection');

let server;
let baseUrl;
let childCookie;
let teacherCookie;

// Log in using a demo account
async function login(username, password, role) {
    const response = await fetch(
        `${baseUrl}/api/auth/login`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password,
                role
            })
        }
    );

    assert.equal(response.status, 200);

    const cookie = response.headers.get('set-cookie');

    assert.ok(cookie);

    return cookie.split(';')[0];
}

// Start a temporary server before testing
before(async () => {
    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    baseUrl = `http://127.0.0.1:${server.address().port}`;

    childCookie = await login(
        'child01',
        '1234',
        'child'
    );

    teacherCookie = await login(
        'teacher01',
        'TeacherDemo2026!',
        'teacher'
    );
});

// Close the server and database connections
after(async () => {
    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close(error => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }
    } finally {
        await pool.end();
    }
});

// Submit an answer using the child session
async function submitAnswer(data) {
    return await fetch(
        `${baseUrl}/api/activities/1/check-answer`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: childCookie
            },
            body: JSON.stringify(data)
        }
    );
}

// Test 1: Reject unauthenticated users
test('should reject unauthenticated requests', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities`
    );

    assert.equal(response.status, 401);
});

// Test 2: Reject teacher access
test('should reject teacher access to child activities', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities`,
        {
            headers: {
                Cookie: teacherCookie
            }
        }
    );

    assert.equal(response.status, 403);
});

// Test 3: Allow child access
test('should return activities for an authenticated child', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities`,
        {
            headers: {
                Cookie: childCookie
            }
        }
    );

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.ok(data.activities.length >= 2);
});

// Test 4: Get activity details safely
test('should return questions without exposing correct answers', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities/1`,
        {
            headers: {
                Cookie: childCookie
            }
        }
    );

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(data.activity.questions.length, 3);

    data.activity.questions.forEach(question => {
        assert.equal(question.options.length, 3);

        question.options.forEach(option => {
            assert.equal(
                Object.hasOwn(option, 'is_correct'),
                false
            );
        });
    });
});

// Test 5: Handle a non-existing activity
test('should return 404 for a non-existing activity', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities/999999`,
        {
            headers: {
                Cookie: childCookie
            }
        }
    );

    assert.equal(response.status, 404);
});

// Test 6: Reject an invalid activity ID
test('should return 400 for an invalid activity ID', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities/abc`,
        {
            headers: {
                Cookie: childCookie
            }
        }
    );

    assert.equal(response.status, 400);
});

// Test 7: Check a correct answer
test('should accept a correct answer', async () => {
    const response = await submitAnswer({
        question_id: 1,
        option_id: 2
    });

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(data.is_correct, true);
});

// Test 8: Check an incorrect answer
test('should return feedback for an incorrect answer', async () => {
    const response = await submitAnswer({
        question_id: 1,
        option_id: 1
    });

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(data.is_correct, false);
});

// Test 9: Reject an unrelated answer option
test('should reject an option from another question', async () => {
    const response = await submitAnswer({
        question_id: 1,
        option_id: 5
    });

    assert.equal(response.status, 404);
});

// Test 10: Reject missing answer information
test('should reject missing answer information', async () => {
    const response = await submitAnswer({});

    assert.equal(response.status, 400);
});

// Test 11: Reject unauthenticated answer submissions
test('should reject unauthenticated answer submissions', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities/1/check-answer`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                question_id: 1,
                option_id: 2
            })
        }
    );

    assert.equal(response.status, 401);
});

// Test 12: Prevent teachers from submitting answers
test('should prevent teachers from submitting answers', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities/1/check-answer`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: teacherCookie
            },
            body: JSON.stringify({
                question_id: 1,
                option_id: 2
            })
        }
    );

    assert.equal(response.status, 403);
});

// Test 13: Check a cognitive activity answer
test('should check a cognitive activity answer correctly', async () => {
    const response = await fetch(
        `${baseUrl}/api/activities/2/check-answer`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: childCookie
            },
            body: JSON.stringify({
                question_id: 4,
                option_id: 10
            })
        }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.is_correct, true);
});

// Test 14: Reject questions from another activity
test('should reject questions from another activity', async () => {
    const response = await submitAnswer({
        question_id: 4,
        option_id: 10
    });

    assert.equal(response.status, 404);
});