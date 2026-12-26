const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const app = require('../backend/server');
const pool = require('../backend/data-access/connection');

let server;
let baseUrl;

let originalChildId;
let testTeacherId;
let testChildId;

let originalTeacherCookie;
let testTeacherCookie;

// Generate unique usernames for temporary test accounts
const suffix = randomUUID().slice(0, 12);

const testTeacherUsername = `test_teacher_${suffix}`;
const testChildUsername = `test_child_${suffix}`;

// Log in and obtain the session cookie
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

    await response.json();

    return cookie.split(';')[0];
}

// Send an authenticated GET request
async function get(path, cookie) {
    const response = await fetch(
        `${baseUrl}${path}`,
        {
            headers: {
                Cookie: cookie
            }
        }
    );

    const data = await response.json();

    return {
        status: response.status,
        data
    };
}

// Prepare temporary test accounts
before(async () => {
    // Find an existing demo child
    const [children] = await pool.execute(
        `SELECT user_id
         FROM users
         WHERE username = ?
           AND role = 'child'`,
        ['child01']
    );

    assert.equal(children.length, 1);

    originalChildId = children[0].user_id;

    // Create a temporary teacher
    const [teacherResult] = await pool.execute(
        `INSERT INTO users
            (username, password_hash, full_name, role, teacher_id)
         SELECT
            ?, password_hash, ?, 'teacher', NULL
         FROM users
         WHERE username = ?
           AND role = 'teacher'`,
        [
            testTeacherUsername,
            'Temporary Test Teacher',
            'teacher01'
        ]
    );

    assert.equal(teacherResult.affectedRows, 1);

    testTeacherId = teacherResult.insertId;

    // Create a child assigned to the temporary teacher
    const [childResult] = await pool.execute(
        `INSERT INTO users
            (username, password_hash, full_name, role, teacher_id)
         SELECT
            ?, password_hash, ?, 'child', ?
         FROM users
         WHERE username = ?
           AND role = 'child'`,
        [
            testChildUsername,
            'Temporary Test Child',
            testTeacherId,
            'child01'
        ]
    );

    assert.equal(childResult.affectedRows, 1);

    testChildId = childResult.insertId;

    // Start an independent test server
    server = await new Promise((resolve, reject) => {
        const instance = app.listen(
            0,
            '127.0.0.1',
            () => resolve(instance)
        );

        instance.once('error', reject);
    });

    baseUrl =
        `http://127.0.0.1:${server.address().port}`;

    // Authenticate both teachers
    originalTeacherCookie = await login(
        'teacher01',
        'TeacherDemo2026!',
        'teacher'
    );

    testTeacherCookie = await login(
        testTeacherUsername,
        'TeacherDemo2026!',
        'teacher'
    );
});

// Remove temporary test accounts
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
        try {
            // Remove the child before removing the teacher
            if (testChildId) {
                await pool.execute(
                    `DELETE FROM users
                     WHERE user_id = ?
                       AND username = ?`,
                    [testChildId, testChildUsername]
                );
            }

            if (testTeacherId) {
                await pool.execute(
                    `DELETE FROM users
                     WHERE user_id = ?
                       AND username = ?`,
                    [testTeacherId, testTeacherUsername]
                );
            }
        } finally {
            await pool.end();
        }
    }
});

// Test 1: A teacher can only list assigned students
test('should only list students assigned to the teacher',
    async () => {
        const result = await get(
            '/api/teacher/students',
            testTeacherCookie
        );

        assert.equal(result.status, 200);
        assert.equal(result.data.students.length, 1);

        assert.equal(
            result.data.students[0].child_id,
            testChildId
        );
    }
);

// Test 2: Existing teacher cannot see another teacher's child
test('should exclude students assigned to another teacher',
    async () => {
        const result = await get(
            '/api/teacher/students',
            originalTeacherCookie
        );

        assert.equal(result.status, 200);

        const studentIds = result.data.students.map(
            student => student.child_id
        );

        assert.ok(
            studentIds.includes(originalChildId)
        );

        assert.equal(
            studentIds.includes(testChildId),
            false
        );
    }
);

// Test 3: Reject unauthorised access to an existing child
test('should reject access to another teacher student',
    async () => {
        const progress = await get(
            `/api/teacher/students/${originalChildId}/progress`,
            testTeacherCookie
        );

        assert.equal(progress.status, 404);

        const report = await get(
            `/api/reports/student/${originalChildId}`,
            testTeacherCookie
        );

        assert.equal(report.status, 404);
    }
);

// Test 4: Verify access restrictions in the other direction
test('should enforce teacher isolation in both directions',
    async () => {
        const progress = await get(
            `/api/teacher/students/${testChildId}/progress`,
            originalTeacherCookie
        );

        assert.equal(progress.status, 404);

        const report = await get(
            `/api/reports/student/${testChildId}`,
            originalTeacherCookie
        );

        assert.equal(report.status, 404);
    }
);

// Test 5: Return valid progress for a child without records
test('should return empty progress and reports for a new student',
    async () => {
        const progress = await get(
            `/api/teacher/students/${testChildId}/progress`,
            testTeacherCookie
        );

        assert.equal(progress.status, 200);

        assert.equal(
            progress.data.student.child_id,
            testChildId
        );

        assert.equal(
            progress.data.summary.total_attempts,
            0
        );

        assert.equal(
            progress.data.summary.total_questions,
            0
        );

        assert.equal(
            progress.data.summary.correct_answers,
            0
        );

        assert.equal(
            progress.data.summary.total_points,
            0
        );

        assert.equal(
            progress.data.summary.accuracy,
            0
        );

        assert.deepEqual(
            progress.data.history,
            []
        );

        const report = await get(
            `/api/reports/student/${testChildId}`,
            testTeacherCookie
        );

        assert.equal(report.status, 200);

        assert.equal(
            report.data.student.child_id,
            testChildId
        );

        assert.equal(
            report.data.summary.total_attempts,
            0
        );

        assert.equal(
            report.data.summary.total_points,
            0
        );

        assert.deepEqual(report.data.history, []);

        assert.deepEqual(report.data.categories, []);
    }
);

// Test 6: Dashboard and summary only include assigned data
test('should isolate dashboard and report summary data',
    async () => {
        const endpoints = [
            '/api/teacher/dashboard',
            '/api/reports/summary'
        ];

        for (const endpoint of endpoints) {
            const result = await get(
                endpoint,
                testTeacherCookie
            );

            assert.equal(result.status, 200);

            assert.equal(
                result.data.summary.total_students,
                1
            );

            assert.equal(
                result.data.summary.active_students,
                0
            );

            assert.equal(
                result.data.summary.total_attempts,
                0
            );

            assert.equal(
                result.data.summary.total_questions,
                0
            );

            assert.equal(
                result.data.summary.total_points,
                0
            );

            assert.equal(
                result.data.summary.accuracy,
                0
            );

            assert.equal(
                result.data.students.length,
                1
            );

            assert.equal(
                result.data.students[0].child_id,
                testChildId
            );
        }
    }
);