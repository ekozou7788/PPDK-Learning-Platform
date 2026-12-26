const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const pool = require('../backend/data-access/connection');

const teacherService =
    require('../backend/services/teacher-dashboard/teacherService');

after(async () => {
    await pool.end();
});

// Test 1: Calculate accuracy
test('should calculate and round learning accuracy', () => {
    assert.equal(
        teacherService.calculateAccuracy(5, 6),
        83
    );
});

// Test 2: Handle zero questions
test('should return zero accuracy when no questions exist', () => {
    assert.equal(
        teacherService.calculateAccuracy(0, 0),
        0
    );
});

// Test 3: Get assigned students
test('should return formatted student summaries', async () => {
    const students = await teacherService.getStudents(1);

    assert.ok(Array.isArray(students));
    assert.ok(students.length >= 2);

    students.forEach(student => {
        assert.equal(
            typeof student.total_attempts,
            'number'
        );

        assert.equal(
            typeof student.total_points,
            'number'
        );

        assert.ok(student.accuracy >= 0);
        assert.ok(student.accuracy <= 100);
    });
});

// Test 4: Get dashboard summary
test('should calculate dashboard statistics correctly', async () => {
    const dashboard =
        await teacherService.getDashboard(1);

    const { summary, students } = dashboard;

    assert.equal(
        summary.total_students,
        students.length
    );

    const expectedAttempts = students.reduce(
        (total, student) =>
            total + student.total_attempts,
        0
    );

    const expectedPoints = students.reduce(
        (total, student) =>
            total + student.total_points,
        0
    );

    assert.equal(
        summary.total_attempts,
        expectedAttempts
    );

    assert.equal(
        summary.total_points,
        expectedPoints
    );

    assert.equal(
        summary.accuracy,
        teacherService.calculateAccuracy(
            summary.correct_answers,
            summary.total_questions
        )
    );
});

// Test 5: Get individual student progress
test('should return progress for an assigned student', async () => {
    const progress =
        await teacherService.getStudentProgress(1, 2);

    assert.equal(progress.student.child_id, 2);

    assert.equal(
        progress.student.username,
        'child01'
    );

    assert.ok(Array.isArray(progress.history));

    assert.equal(
        progress.summary.total_attempts,
        progress.history.length
    );
});

// Test 6: Reject invalid student IDs
test('should reject an invalid student ID', async () => {
    await assert.rejects(
        () => teacherService.getStudentProgress(1, 'abc'),
        {
            message: 'Invalid student ID',
            status: 400
        }
    );

    await assert.rejects(
        () => teacherService.getStudentProgress(1, -1),
        {
            status: 400
        }
    );
});

// Test 7: Reject unassigned students
test('should reject students outside the teacher scope', async () => {
    await assert.rejects(
        () => teacherService.getStudentProgress(999999, 2),
        {
            message: 'Student not found',
            status: 404
        }
    );
});

// Test 8: Handle an empty teacher dashboard
test('should return zero statistics when no students exist', async () => {
    const dashboard =
        await teacherService.getDashboard(999999);

    assert.deepEqual(dashboard.students, []);

    assert.deepEqual(dashboard.summary, {
        total_students: 0,
        active_students: 0,
        total_attempts: 0,
        total_questions: 0,
        correct_answers: 0,
        accuracy: 0,
        total_points: 0
    });
});