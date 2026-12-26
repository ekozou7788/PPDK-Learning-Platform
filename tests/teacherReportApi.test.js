const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

const app = require('../backend/server');
const pool = require('../backend/data-access/connection');

let server;
let baseUrl;
let teacherCookie;
let childCookie;

// Log in and return the session cookie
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

    await response.json();

    assert.equal(response.status, 200);

    const cookie = response.headers.get('set-cookie');

    assert.ok(cookie);

    return cookie.split(';')[0];
}

// Send an authenticated GET request
async function get(path, cookie = null) {
    const headers = {};

    if (cookie) {
        headers.Cookie = cookie;
    }

    const response = await fetch(
        `${baseUrl}${path}`,
        { headers }
    );

    const data = await response.json();

    return {
        status: response.status,
        headers: response.headers,
        data
    };
}

// Start a temporary server before testing
before(async () => {
    await new Promise((resolve, reject) => {
        server = app.listen(0, '127.0.0.1', resolve);
        server.once('error', reject);
    });

    baseUrl =
        `http://127.0.0.1:${server.address().port}`;

    teacherCookie = await login(
        'teacher01',
        'TeacherDemo2026!',
        'teacher'
    );

    childCookie = await login(
        'child01',
        '1234',
        'child'
    );
});

// Close the server and database pool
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

const protectedEndpoints = [
    '/api/teacher/students',
    '/api/teacher/dashboard',
    '/api/teacher/students/2/progress',
    '/api/reports/student/2',
    '/api/reports/summary'
];

// Test 1: Reject unauthenticated requests
test('should require authentication for teacher and report APIs', async () => {
    for (const path of protectedEndpoints) {
        const response = await get(path);

        assert.equal(response.status, 401);
    }
});

// Test 2: Reject child access
test('should prevent children from accessing teacher APIs', async () => {
    for (const path of protectedEndpoints) {
        const response = await get(
            path,
            childCookie
        );

        assert.equal(response.status, 403);
    }
});

// Test 3: Get assigned students
test('should return assigned students for the teacher', async () => {
    const response = await get(
        '/api/teacher/students',
        teacherCookie
    );

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.data.students));

    const ids = response.data.students.map(
        student => student.child_id
    );

    assert.ok(ids.includes(2));
    assert.ok(ids.includes(3));

    response.data.students.forEach(student => {
        assert.equal(
            Object.hasOwn(student, 'password_hash'),
            false
        );
    });
});

// Test 4: Get dashboard statistics
test('should return teacher dashboard statistics', async () => {
    const response = await get(
        '/api/teacher/dashboard',
        teacherCookie
    );

    assert.equal(response.status, 200);

    const { summary, students } = response.data;

    assert.equal(
        summary.total_students,
        students.length
    );

    assert.ok(summary.accuracy >= 0);
    assert.ok(summary.accuracy <= 100);
});

// Test 5: Get student progress
test('should return the progress of an assigned student', async () => {
    const response = await get(
        '/api/teacher/students/2/progress',
        teacherCookie
    );

    assert.equal(response.status, 200);

    assert.equal(
        response.data.student.child_id,
        2
    );

    assert.equal(
        response.data.summary.total_attempts,
        response.data.history.length
    );
});

// Test 6: Get an individual student report
test('should return an individual student learning report', async () => {
    const response = await get(
        '/api/reports/student/2',
        teacherCookie
    );

    assert.equal(response.status, 200);

    const { student, summary, categories, history } =
        response.data;

    assert.equal(student.child_id, 2);
    assert.ok(Array.isArray(categories));
    assert.ok(Array.isArray(history));

    const categoryQuestions = categories.reduce(
        (total, category) =>
            total + category.total_questions,
        0
    );

    const categoryPoints = categories.reduce(
        (total, category) =>
            total + category.total_points,
        0
    );

    assert.equal(
        categoryQuestions,
        summary.total_questions
    );

    assert.equal(
        categoryPoints,
        summary.total_points
    );
});

// Test 7: Get the overall summary report
test('should return the overall learning summary report', async () => {
    const response = await get(
        '/api/reports/summary',
        teacherCookie
    );

    assert.equal(response.status, 200);

    assert.equal(
        response.data.summary.total_students,
        response.data.students.length
    );
});

// Test 8: Reject invalid student IDs
test('should reject invalid student identifiers', async () => {
    const progress = await get(
        '/api/teacher/students/abc/progress',
        teacherCookie
    );

    const report = await get(
        '/api/reports/student/abc',
        teacherCookie
    );

    assert.equal(progress.status, 400);
    assert.equal(report.status, 400);
});

// Test 9: Reject nonexistent students
test('should reject nonexistent student identifiers', async () => {
    const progress = await get(
        '/api/teacher/students/999999/progress',
        teacherCookie
    );

    const report = await get(
        '/api/reports/student/999999',
        teacherCookie
    );

    assert.equal(progress.status, 404);
    assert.equal(report.status, 404);
});

// Test 10: Prevent caching of private information
test('should prevent caching of private teacher and report data', async () => {
    for (const path of protectedEndpoints) {
        const response = await get(
            path,
            teacherCookie
        );

        assert.equal(response.status, 200);

        assert.ok(
            response.headers
                .get('cache-control')
                ?.includes('no-store')
        );
    }
});