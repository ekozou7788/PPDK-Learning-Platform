const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');

const app = require('../backend/server');
const pool = require('../backend/data-access/connection');

const progressRepository = require(
    '../backend/data-access/progressRepository'
);

let server;
let baseUrl;
let childCookie;
let secondChildCookie;
let teacherCookie;

const testTokens = [];

// Send an API request
async function request(
    path,
    cookie,
    method = 'GET',
    data
) {
    const headers = {};

    if (cookie) {
        headers.Cookie = cookie;
    }

    if (data !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    return fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: data === undefined
            ? undefined
            : JSON.stringify(data)
    });
}

// Log in and obtain the session cookie
async function login(username, password, role) {
    const response = await request(
        '/api/auth/login',
        null,
        'POST',
        {
            username,
            password,
            role
        }
    );

    assert.equal(response.status, 200);

    const cookie = response.headers.get('set-cookie');

    assert.ok(cookie);

    return cookie.split(';')[0];
}

// Create a valid test submission
function createSubmission() {
    const token = randomUUID();
    testTokens.push(token);

    return {
        activity_id: 1,
        attempt_token: token,
        answers: [
            {
                question_id: 1,
                selected_option_id: 2
            },
            {
                question_id: 2,
                selected_option_id: 5
            },
            {
                question_id: 3,
                selected_option_id: 8
            }
        ]
    };
}

// Submit a completed activity
async function submitResult(data, cookie = childCookie) {
    return request(
        '/api/progress/results',
        cookie,
        'POST',
        data
    );
}

// Start an independent test server
before(async () => {
    server = app.listen(0, '127.0.0.1');

    await once(server, 'listening');

    baseUrl =
        `http://127.0.0.1:${server.address().port}`;

    childCookie = await login(
        'child01',
        '1234',
        'child'
    );

    secondChildCookie = await login(
        'child02',
        '5678',
        'child'
    );

    teacherCookie = await login(
        'teacher01',
        'TeacherDemo2026!',
        'teacher'
    );
});

// Clean up temporary records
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

        for (const token of testTokens) {
            const connection = await pool.getConnection();

            try {
                await connection.beginTransaction();

                const result =
                    await progressRepository.findByAttemptToken(
                        token,
                        connection
                    );

                if (result && result.child_id === 2) {
                    await connection.execute(
                        'DELETE FROM rewards WHERE result_id = ?',
                        [result.result_id]
                    );

                    await connection.execute(
                        'DELETE FROM activity_answers WHERE result_id = ?',
                        [result.result_id]
                    );

                    await connection.execute(
                        `DELETE FROM activity_results
                         WHERE result_id = ?
                           AND child_id = ?
                           AND attempt_token = ?`,
                        [result.result_id, 2, token]
                    );
                }

                await connection.commit();

            } catch (error) {
                await connection.rollback();
                throw error;

            } finally {
                connection.release();
            }
        }

    } finally {
        await pool.end();
    }
});

// Test 1: Reject unauthenticated progress requests
test('should reject unauthenticated progress requests', async () => {
    const submission = await submitResult(
        {},
        null
    );

    assert.equal(submission.status, 401);

    for (const path of [
        '/api/progress/history',
        '/api/progress/summary'
    ]) {
        const response = await request(path, null);

        assert.equal(response.status, 401);
    }
});

// Test 2: Prevent teacher access to child progress APIs
test('should prevent teacher access to child progress APIs', async () => {
    const submission = await submitResult(
        {},
        teacherCookie
    );

    assert.equal(submission.status, 403);

    for (const path of [
        '/api/progress/history',
        '/api/progress/summary'
    ]) {
        const response = await request(
            path,
            teacherCookie
        );

        assert.equal(response.status, 403);
    }
});

// Test 3: Save results using server-side identity and score
test('should save results using server-side calculations', async () => {
    const submission = createSubmission();

    submission.answers[0].selected_option_id = 1;

    // Attempt to provide false values
    submission.child_id = 3;
    submission.correct_answers = 3;
    submission.points = 999;

    const response = await submitResult(submission);
    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.result.correct_answers, 2);
    assert.equal(data.result.points, 20);

    const saved =
        await progressRepository.findByAttemptToken(
            submission.attempt_token
        );

    assert.equal(saved.child_id, 2);
    assert.equal(saved.correct_answers, 2);
});

// Test 4: Prevent duplicate results
test('should prevent duplicate result submissions', async () => {
    const submission = createSubmission();

    const first = await submitResult(submission);
    const firstData = await first.json();

    const second = await submitResult(submission);
    const secondData = await second.json();

    assert.equal(first.status, 201);
    assert.equal(second.status, 200);

    assert.equal(
        firstData.result.result_id,
        secondData.result.result_id
    );

    assert.equal(
        secondData.result.already_saved,
        true
    );
});

// Test 5: Reject incomplete submissions
test('should reject incomplete submissions', async () => {
    const submission = createSubmission();

    submission.answers.pop();

    const response = await submitResult(submission);

    assert.equal(response.status, 400);

    const saved =
        await progressRepository.findByAttemptToken(
            submission.attempt_token
        );

    assert.equal(saved, null);
});

// Test 6: Reject another child's attempt token
test('should reject another child using an existing token', async () => {
    const submission = createSubmission();

    const first = await submitResult(submission);

    assert.equal(first.status, 201);

    const second = await submitResult(
        submission,
        secondChildCookie
    );

    assert.equal(second.status, 409);
});

// Test 7: Get personal learning history and summary
test('should return personal learning history and summary', async () => {
    const submission = await submitResult(
        createSubmission()
    );

    const saved = await submission.json();

    assert.equal(submission.status, 201);

    const historyResponse = await request(
        '/api/progress/history',
        childCookie
    );

    const historyData = await historyResponse.json();

    assert.equal(historyResponse.status, 200);

    assert.ok(
        historyData.history.some(
            item => item.result_id === saved.result.result_id
        )
    );

    const otherResponse = await request(
        '/api/progress/history',
        secondChildCookie
    );

    const otherData = await otherResponse.json();

    assert.equal(otherResponse.status, 200);

    assert.ok(
        !otherData.history.some(
            item => item.result_id === saved.result.result_id
        )
    );

    const summaryResponse = await request(
        '/api/progress/summary',
        childCookie
    );

    const summaryData = await summaryResponse.json();

    assert.equal(summaryResponse.status, 200);
    assert.ok(summaryData.summary.total_attempts > 0);
});

// Test 8: Reject unauthenticated reward requests
test('should reject unauthenticated reward requests', async () => {
    for (const path of [
        '/api/rewards',
        '/api/rewards/summary'
    ]) {
        const response = await request(path, null);

        assert.equal(response.status, 401);
    }
});

// Test 9: Prevent teacher access to child reward APIs
test('should prevent teacher access to child reward APIs', async () => {
    for (const path of [
        '/api/rewards',
        '/api/rewards/summary'
    ]) {
        const response = await request(
            path,
            teacherCookie
        );

        assert.equal(response.status, 403);
    }
});

// Test 10: Get personal reward history and summary
test('should return personal reward history and summary', async () => {
    const submission = await submitResult(
        createSubmission()
    );

    const saved = await submission.json();

    assert.equal(submission.status, 201);

    const rewardResponse = await request(
        '/api/rewards',
        childCookie
    );

    const rewardData = await rewardResponse.json();

    assert.equal(rewardResponse.status, 200);

    const reward = rewardData.rewards.find(
        item => item.result_id === saved.result.result_id
    );

    assert.ok(reward);
    assert.equal(reward.points, 30);

    const otherResponse = await request(
        '/api/rewards',
        secondChildCookie
    );

    const otherData = await otherResponse.json();

    assert.equal(otherResponse.status, 200);

    assert.ok(
        !otherData.rewards.some(
            item => item.result_id === saved.result.result_id
        )
    );

    const summaryResponse = await request(
        '/api/rewards/summary',
        childCookie
    );

    const summaryData = await summaryResponse.json();

    assert.equal(summaryResponse.status, 200);
    assert.ok(summaryData.summary.total_points >= 30);
});