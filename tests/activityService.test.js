const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const pool = require('../backend/data-access/connection');

const activityService = require(
    '../backend/services/learning-activity/activityService'
);

after(async () => {
    await pool.end();
});

// Test 1: Get learning activities
test('should return learning activities', async () => {
    const activities = await activityService.getActivities();

    assert.ok(activities.length >= 2);
});

// Test 2: Get numeracy activity details
test('should return numeracy questions and options', async () => {
    const activity =
        await activityService.getActivityById(1);

    assert.equal(activity.category, 'numeracy');
    assert.equal(activity.questions.length, 3);

    activity.questions.forEach(question => {
        assert.equal(question.options.length, 3);
    });
});

// Test 3: Get cognitive activity details
test('should return cognitive questions and options', async () => {
    const activity =
        await activityService.getActivityById(2);

    assert.equal(activity.category, 'cognitive');
    assert.equal(activity.questions.length, 3);

    activity.questions.forEach(question => {
        assert.equal(question.options.length, 3);
    });
});

// Test 4: Reject an invalid activity ID
test('should reject an invalid activity ID', async () => {
    await assert.rejects(
        () => activityService.getActivityById(-1),
        { statusCode: 400 }
    );
});

// Test 5: Handle a non-existing activity
test('should reject a non-existing activity', async () => {
    await assert.rejects(
        () => activityService.getActivityById(999999),
        { statusCode: 404 }
    );
});

// Test 6: Check a correct answer
test('should return positive feedback for a correct answer', async () => {
    const result =
        await activityService.checkAnswer(1, 1, 2);

    assert.equal(result.is_correct, true);
    assert.equal(
        result.message,
        'Great job! That is correct.'
    );
});

// Test 7: Check an incorrect answer
test('should return friendly feedback for an incorrect answer', async () => {
    const result =
        await activityService.checkAnswer(1, 1, 1);

    assert.equal(result.is_correct, false);
    assert.equal(
        result.message,
        'Good try! Keep learning.'
    );
});

// Test 8: Reject an unrelated answer option
test('should reject an unrelated answer option', async () => {
    await assert.rejects(
        () => activityService.checkAnswer(1, 1, 5),
        { statusCode: 404 }
    );
});

// Test 9: Reject invalid answer information
test('should reject invalid answer information', async () => {
    await assert.rejects(
        () => activityService.checkAnswer(1, 0, 2),
        { statusCode: 400 }
    );
});