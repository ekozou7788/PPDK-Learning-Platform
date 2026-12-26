const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const pool = require('../backend/data-access/connection');
const activityRepository = require(
    '../backend/data-access/activityRepository'
);

after(async () => {
    await pool.end();
});

// Test 1: Get active learning activities
test('should return active learning activities', async () => {
    const activities =
        await activityRepository.findAllActive();

    assert.ok(activities.length >= 2);

    assert.ok(
        activities.some(activity =>
            activity.category === 'numeracy'
        )
    );

    assert.ok(
        activities.some(activity =>
            activity.category === 'cognitive'
        )
    );
});

// Test 2: Get an existing activity
test('should return an existing activity', async () => {
    const activity =
        await activityRepository.findActiveById(1);

    assert.ok(activity);
    assert.equal(activity.activity_id, 1);
    assert.equal(activity.category, 'numeracy');
});

// Test 3: Handle a non-existing activity
test('should return null for an invalid activity ID', async () => {
    const activity =
        await activityRepository.findActiveById(-1);

    assert.equal(activity, null);
});

// Test 4: Get questions for an activity
test('should return questions in display order', async () => {
    const questions =
        await activityRepository.findQuestionsByActivityId(1);

    assert.equal(questions.length, 3);

    assert.deepEqual(
        questions.map(question => question.display_order),
        [1, 2, 3]
    );
});

// Test 5: Do not expose correct answers
test('should return options without correct answer flags', async () => {
    const options =
        await activityRepository.findOptionsByActivityId(1);

    assert.equal(options.length, 9);

    options.forEach(option => {
        assert.equal(
            Object.hasOwn(option, 'is_correct'),
            false
        );
    });
});

// Test 6: Find a correct answer
test('should identify a correct answer option', async () => {
    const option =
        await activityRepository.findAnswerOption(1, 1, 2);

    assert.ok(option);
    assert.equal(Number(option.is_correct), 1);
});

// Test 7: Reject an option belonging to another question
test('should reject an unrelated answer option', async () => {
    const option =
        await activityRepository.findAnswerOption(1, 1, 5);

    assert.equal(option, null);
});