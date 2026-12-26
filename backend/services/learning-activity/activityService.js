const activityRepository = require(
    '../../data-access/activityRepository'
);

// Check whether an ID is valid
function isValidId(id) {
    return Number.isSafeInteger(id) && id > 0;
}

// Create an error with an HTTP status code
function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// Get all available learning activities
async function getActivities() {
    return await activityRepository.findAllActive();
}

// Get activity details with questions and options
async function getActivityById(activityId) {
    if (!isValidId(activityId)) {
        throw createError('Invalid activity ID', 400);
    }

    const activity =
        await activityRepository.findActiveById(activityId);

    if (!activity) {
        throw createError('Activity not found', 404);
    }

    const questions =
        await activityRepository.findQuestionsByActivityId(
            activityId
        );

    const options =
        await activityRepository.findOptionsByActivityId(
            activityId
        );

    const activityQuestions = questions.map(question => {
        return {
            ...question,
            options: options.filter(option =>
                option.question_id === question.question_id
            )
        };
    });

    return {
        ...activity,
        questions: activityQuestions
    };
}

// Check whether the selected answer is correct
async function checkAnswer(activityId, questionId, optionId) {
    if (
        !isValidId(activityId) ||
        !isValidId(questionId) ||
        !isValidId(optionId)
    ) {
        throw createError('Invalid answer information', 400);
    }

    const option = await activityRepository.findAnswerOption(
        activityId,
        questionId,
        optionId
    );

    if (!option) {
        throw createError('Answer option not found', 404);
    }

    const isCorrect = Number(option.is_correct) === 1;

    return {
        is_correct: isCorrect,
        message: isCorrect
            ? 'Great job! That is correct.'
            : 'Good try! Keep learning.'
    };
}

module.exports = {
    getActivities,
    getActivityById,
    checkAnswer
};