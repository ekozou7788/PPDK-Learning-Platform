const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const pool = require('../backend/data-access/connection');

const teacherRepository =
    require('../backend/data-access/teacherRepository');

// Close the database pool after testing
after(async () => {
    await pool.end();
});

// Test 1: Get assigned students
test('should return students assigned to the teacher', async () => {
    const students =
        await teacherRepository.findStudentsByTeacherId(1);

    assert.ok(Array.isArray(students));

    const studentIds = students.map(student =>
        Number(student.child_id)
    );

    assert.ok(studentIds.includes(2));
    assert.ok(studentIds.includes(3));

    students.forEach(student => {
        assert.equal(
            Object.hasOwn(student, 'password_hash'),
            false
        );
    });
});

// Test 2: Find an assigned student
test('should find a student assigned to the teacher', async () => {
    const student =
        await teacherRepository.findStudentById(1, 2);

    assert.ok(student);
    assert.equal(Number(student.child_id), 2);
    assert.equal(student.username, 'child01');
});

// Test 3: Reject an unrelated student
test('should not return a student outside the assigned scope', async () => {
    const student =
        await teacherRepository.findStudentById(999999, 2);

    assert.equal(student, null);
});

// Test 4: Get summaries for assigned students
test('should return learning summaries for assigned students', async () => {
    const summaries =
        await teacherRepository.findStudentSummaries(1);

    assert.ok(Array.isArray(summaries));
    assert.ok(summaries.length >= 2);

    summaries.forEach(summary => {
        assert.ok(Number(summary.total_attempts) >= 0);
        assert.ok(Number(summary.total_questions) >= 0);
        assert.ok(Number(summary.correct_answers) >= 0);
        assert.ok(Number(summary.total_points) >= 0);

        assert.ok(
            Number(summary.correct_answers) <=
            Number(summary.total_questions)
        );

        assert.ok(
            Number(summary.completed_activities) <=
            Number(summary.total_attempts)
        );
    });
});

// Test 5: Get one student's learning summary
test('should return the summary of an assigned student', async () => {
    const summary =
        await teacherRepository.findStudentSummary(1, 2);

    assert.ok(summary);

    assert.equal(Number(summary.child_id), 2);

    assert.ok(Number(summary.total_attempts) >= 0);
    assert.ok(Number(summary.total_points) >= 0);
});

// Test 6: Get student learning history
test('should return the learning history of an assigned student', async () => {
    const history =
        await teacherRepository.findStudentHistory(1, 2);

    assert.ok(Array.isArray(history));

    history.forEach(record => {
        assert.ok(Number(record.result_id) > 0);
        assert.ok(Number(record.total_questions) > 0);

        assert.ok(
            Number(record.correct_answers) <=
            Number(record.total_questions)
        );

        assert.ok(Number(record.points) >= 0);
    });
});

// Test 7: Get performance by learning category
test('should return student performance by category', async () => {
    const categories =
        await teacherRepository.findStudentCategorySummary(1, 2);

    assert.ok(Array.isArray(categories));

    categories.forEach(category => {
        assert.ok(category.category);
        assert.ok(Number(category.total_attempts) > 0);

        assert.ok(
            Number(category.correct_answers) <=
            Number(category.total_questions)
        );
    });
});

// Test 8: Prevent unauthorised record access
test('should prevent access to unrelated student learning records', async () => {
    const summary =
        await teacherRepository.findStudentSummary(999999, 2);

    const history =
        await teacherRepository.findStudentHistory(999999, 2);

    const categories =
        await teacherRepository.findStudentCategorySummary(999999, 2);

    assert.equal(summary, null);
    assert.deepEqual(history, []);
    assert.deepEqual(categories, []);
});