const pool = require('../../data-access/connection');
const teacherRepository =
    require('../../data-access/teacherRepository');

// Create a service error with an HTTP status code
function createError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Validate a student ID
function validateStudentId(childId) {
    const value = String(childId);

    if (!/^[1-9]\d*$/.test(value)) {
        throw createError('Invalid student ID', 400);
    }

    const id = Number(value);

    if (!Number.isSafeInteger(id)) {
        throw createError('Invalid student ID', 400);
    }

    return id;
}

// Calculate learning accuracy
function calculateAccuracy(correctAnswers, totalQuestions) {
    if (totalQuestions === 0) {
        return 0;
    }

    return Math.round(
        correctAnswers / totalQuestions * 100
    );
}

// Convert database statistics into frontend data
function formatStudentSummary(row) {
    const totalQuestions = Number(row.total_questions);
    const correctAnswers = Number(row.correct_answers);

    return {
        child_id: Number(row.child_id),
        username: row.username,
        full_name: row.full_name,
        total_attempts: Number(row.total_attempts),
        completed_activities:
            Number(row.completed_activities),
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        accuracy: calculateAccuracy(
            correctAnswers,
            totalQuestions
        ),
        total_points: Number(row.total_points),
        last_completed_at: row.last_completed_at
    };
}

// Format an individual learning history record
function formatHistoryRecord(row) {
    const totalQuestions = Number(row.total_questions);
    const correctAnswers = Number(row.correct_answers);

    return {
        result_id: Number(row.result_id),
        activity_id: Number(row.activity_id),
        title: row.title,
        category: row.category,
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        accuracy: calculateAccuracy(
            correctAnswers,
            totalQuestions
        ),
        points: Number(row.points),
        completed_at: row.completed_at
    };
}

// Get learning summaries of assigned students
async function getStudents(teacherId) {
    const rows =
        await teacherRepository.findStudentSummaries(teacherId);

    return rows.map(formatStudentSummary);
}

// Get overall teacher dashboard statistics
async function getDashboard(teacherId) {
    const students = await getStudents(teacherId);

    const summary = {
        total_students: students.length,
        active_students: 0,
        total_attempts: 0,
        total_questions: 0,
        correct_answers: 0,
        accuracy: 0,
        total_points: 0
    };

    for (const student of students) {
        if (student.total_attempts > 0) {
            summary.active_students++;
        }

        summary.total_attempts += student.total_attempts;
        summary.total_questions += student.total_questions;
        summary.correct_answers += student.correct_answers;
        summary.total_points += student.total_points;
    }

    summary.accuracy = calculateAccuracy(
        summary.correct_answers,
        summary.total_questions
    );

    return {
        summary,
        students
    };
}

// Get learning progress of an assigned student
async function getStudentProgress(teacherId, childId) {
    const studentId = validateStudentId(childId);

    const connection = await pool.getConnection();

    try {
        // Use a consistent snapshot for related queries
        await connection.query(
            'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ'
        );

        await connection.beginTransaction();

        const row =
            await teacherRepository.findStudentSummary(
                teacherId,
                studentId,
                connection
            );

        if (!row) {
            throw createError('Student not found', 404);
        }

        const summary = formatStudentSummary(row);

        const history =
            await teacherRepository.findStudentHistory(
                teacherId,
                studentId,
                connection
            );

        await connection.commit();

        return {
            student: {
                child_id: summary.child_id,
                username: summary.username,
                full_name: summary.full_name
            },
            summary: {
                total_attempts: summary.total_attempts,
                completed_activities:
                summary.completed_activities,
                total_questions: summary.total_questions,
                correct_answers: summary.correct_answers,
                accuracy: summary.accuracy,
                total_points: summary.total_points,
                last_completed_at: summary.last_completed_at
            },
            history: history.map(formatHistoryRecord)
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

module.exports = {
    calculateAccuracy,
    getStudents,
    getDashboard,
    getStudentProgress
};