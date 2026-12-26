const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const pool = require('../backend/data-access/connection');

const reportService =
    require('../backend/services/reporting/reportService');

const teacherService =
    require('../backend/services/teacher-dashboard/teacherService');

after(async () => {
    await pool.end();
});

// Test 1: Generate an individual student report
test('should generate a report for an assigned student', async () => {
    const report =
        await reportService.getStudentReport(1, 2);

    assert.equal(report.student.child_id, 2);

    assert.ok(report.summary);
    assert.ok(Array.isArray(report.categories));
    assert.ok(Array.isArray(report.history));
});

// Test 2: Verify category statistics
test('should calculate category accuracy correctly', async () => {
    const report =
        await reportService.getStudentReport(1, 2);

    report.categories.forEach(category => {
        assert.equal(
            category.accuracy,
            teacherService.calculateAccuracy(
                category.correct_answers,
                category.total_questions
            )
        );

        assert.ok(category.total_points >= 0);
    });
});

// Test 3: Generate overall learning report
test('should generate a summary report for assigned students', async () => {
    const report =
        await reportService.getSummaryReport(1);

    assert.ok(Array.isArray(report.students));

    assert.equal(
        report.summary.total_students,
        report.students.length
    );

    assert.ok(report.summary.total_points >= 0);
});

// Test 4: Prevent unauthorised report access
test('should reject reports outside the teacher scope', async () => {
    await assert.rejects(
        () => reportService.getStudentReport(999999, 2),
        {
            message: 'Student not found',
            status: 404
        }
    );
});

// Test 5: Reject invalid student IDs
test('should reject invalid student report identifiers', async () => {
    await assert.rejects(
        () => reportService.getStudentReport(1, 'invalid'),
        {
            message: 'Invalid student ID',
            status: 400
        }
    );
});