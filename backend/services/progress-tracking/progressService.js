const pool = require('../../data-access/connection');

const progressRepository = require(
    '../../data-access/progressRepository'
);

const rewardRepository = require(
    '../../data-access/rewardRepository'
);

const rewardService = require('../reward/rewardService');

// Create a service error
function createError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Validate an integer ID
function isValidId(id) {
    return Number.isSafeInteger(id) &&
        id > 0 &&
        id <= 2147483647;
}

// Validate submitted learning results
function validateSubmission(data) {
    if (!data || !isValidId(data.activity_id)) {
        throw createError('Invalid activity ID', 400);
    }

    const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
        typeof data.attempt_token !== 'string' ||
        !uuidPattern.test(data.attempt_token)
    ) {
        throw createError('Invalid attempt token', 400);
    }

    if (!Array.isArray(data.answers) || data.answers.length === 0) {
        throw createError('Answers are required', 400);
    }

    const questionIds = new Set();

    for (const answer of data.answers) {
        if (
            !answer ||
            !isValidId(answer.question_id) ||
            !isValidId(answer.selected_option_id)
        ) {
            throw createError('Invalid answer data', 400);
        }

        if (questionIds.has(answer.question_id)) {
            throw createError('Duplicate question in submission', 400);
        }

        questionIds.add(answer.question_id);
    }

    return {
        activity_id: data.activity_id,
        attempt_token: data.attempt_token.toLowerCase(),
        answers: data.answers.map(answer => ({
            question_id: answer.question_id,
            selected_option_id: answer.selected_option_id
        })).sort((a, b) => a.question_id - b.question_id)
    };
}

// Calculate accuracy as a percentage
function calculateAccuracy(correctAnswers, totalQuestions) {
    if (totalQuestions === 0) {
        return 0;
    }

    return Math.round(
        correctAnswers / totalQuestions * 100
    );
}

// Validate answers and calculate the final score
function calculateResult(activityOptions, submittedAnswers) {
    if (activityOptions.length === 0) {
        throw createError('Activity has no available questions', 404);
    }

    const questionMap = new Map();

    for (const row of activityOptions) {
        if (!questionMap.has(row.question_id)) {
            questionMap.set(row.question_id, new Map());
        }

        if (row.option_id !== null) {
            questionMap.get(row.question_id).set(
                row.option_id,
                Number(row.is_correct) === 1
            );
        }
    }

    if (submittedAnswers.length !== questionMap.size) {
        throw createError('All questions must be answered', 400);
    }

    let correctAnswers = 0;
    const checkedAnswers = [];

    for (const answer of submittedAnswers) {
        const options = questionMap.get(answer.question_id);

        if (!options) {
            throw createError('Question does not belong to activity', 400);
        }

        if (!options.has(answer.selected_option_id)) {
            throw createError('Invalid answer option', 400);
        }

        const isCorrect = options.get(
            answer.selected_option_id
        );

        if (isCorrect) {
            correctAnswers++;
        }

        checkedAnswers.push({
            question_id: answer.question_id,
            selected_option_id: answer.selected_option_id,
            is_correct: isCorrect
        });
    }

    return {
        total_questions: questionMap.size,
        correct_answers: correctAnswers,
        answers: checkedAnswers
    };
}

// Return an existing result for a repeated submission
async function getExistingResult(
    connection,
    existingResult,
    childId,
    submission
) {
    if (
        existingResult.child_id !== childId ||
        existingResult.activity_id !== submission.activity_id
    ) {
        throw createError('Attempt token conflict', 409);
    }

    const savedAnswers =
        await progressRepository.findAnswersByResultId(
            existingResult.result_id,
            connection
        );

    const sameAnswers =
        savedAnswers.length === submission.answers.length &&
        savedAnswers.every((answer, index) =>
            answer.question_id ===
            submission.answers[index].question_id &&
            answer.selected_option_id ===
            submission.answers[index].selected_option_id
        );

    if (!sameAnswers) {
        throw createError('Attempt token conflict', 409);
    }

    const reward = await rewardRepository.findByResultId(
        existingResult.result_id,
        connection
    );

    if (!reward) {
        throw new Error('Saved result has no reward record');
    }

    return {
        result_id: existingResult.result_id,
        activity_id: existingResult.activity_id,
        total_questions: existingResult.total_questions,
        correct_answers: existingResult.correct_answers,
        accuracy: calculateAccuracy(
            existingResult.correct_answers,
            existingResult.total_questions
        ),
        points: reward.points,
        already_saved: true
    };
}

// Submit and save a completed learning activity
async function submitResult(childId, data) {
    if (!isValidId(childId)) {
        throw createError('Invalid user identity', 400);
    }

    const submission = validateSubmission(data);

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Prevent duplicate submissions
        const existingResult =
            await progressRepository.findByAttemptToken(
                submission.attempt_token,
                connection
            );

        if (existingResult) {
            const savedResult = await getExistingResult(
                connection,
                existingResult,
                childId,
                submission
            );

            await connection.commit();

            return savedResult;
        }

        // Load correct answers from the database
        const activityOptions =
            await progressRepository.findActivityAnswerOptions(
                submission.activity_id,
                connection
            );

        const result = calculateResult(
            activityOptions,
            submission.answers
        );

        // Calculate reward points on the backend
        const points = rewardService.calculatePoints(
            result.correct_answers
        );

        // Save the activity result
        const resultId = await progressRepository.createResult(
            connection,
            {
                child_id: childId,
                activity_id: submission.activity_id,
                attempt_token: submission.attempt_token,
                total_questions: result.total_questions,
                correct_answers: result.correct_answers
            }
        );

        // Save individual answers
        for (const answer of result.answers) {
            await progressRepository.createAnswer(
                connection,
                resultId,
                answer
            );
        }

        // Save reward points
        await rewardRepository.createReward(
            connection,
            resultId,
            points
        );

        await connection.commit();

        return {
            result_id: resultId,
            activity_id: submission.activity_id,
            total_questions: result.total_questions,
            correct_answers: result.correct_answers,
            accuracy: calculateAccuracy(
                result.correct_answers,
                result.total_questions
            ),
            points,
            already_saved: false
        };

    } catch (error) {
        await connection.rollback();

        // Handle simultaneous duplicate submissions
        if (error.code === 'ER_DUP_ENTRY') {
            const existingResult =
                await progressRepository.findByAttemptToken(
                    submission.attempt_token,
                    connection
                );

            if (existingResult) {
                return await getExistingResult(
                    connection,
                    existingResult,
                    childId,
                    submission
                );
            }
        }

        throw error;

    } finally {
        connection.release();
    }
}

// Get a child's learning history
async function getHistory(childId) {
    const history =
        await progressRepository.findHistory(childId);

    return history.map(result => ({
        ...result,
        points: Number(result.points),
        accuracy: calculateAccuracy(
            result.correct_answers,
            result.total_questions
        )
    }));
}

// Get a child's progress summary
async function getSummary(childId) {
    const summary =
        await progressRepository.findSummary(childId);

    const totalQuestions = Number(summary.total_questions);
    const correctAnswers = Number(summary.correct_answers);

    return {
        total_attempts: Number(summary.total_attempts),
        completed_activities: Number(summary.completed_activities),
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        accuracy: calculateAccuracy(
            correctAnswers,
            totalQuestions
        )
    };
}

module.exports = {
    submitResult,
    getHistory,
    getSummary
};