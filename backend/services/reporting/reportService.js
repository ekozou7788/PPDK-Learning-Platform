const teacherRepository =
    require('../../data-access/teacherRepository');

const teacherService =
    require('../teacher-dashboard/teacherService');

// Format learning performance by category
function formatCategorySummary(row) {
    const totalQuestions = Number(row.total_questions);
    const correctAnswers = Number(row.correct_answers);

    return {
        category: row.category,
        total_attempts: Number(row.total_attempts),
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        accuracy: teacherService.calculateAccuracy(
            correctAnswers,
            totalQuestions
        ),
        total_points: Number(row.total_points)
    };
}

// Generate an individual student learning report
async function getStudentReport(teacherId, childId) {
    // Reuse student validation and access control
    const progress =
        await teacherService.getStudentProgress(
            teacherId,
            childId
        );

    const categoryRows =
        await teacherRepository.findStudentCategorySummary(
            teacherId,
            progress.student.child_id
        );

    return {
        student: progress.student,
        summary: progress.summary,
        categories: categoryRows.map(formatCategorySummary),
        history: progress.history
    };
}

// Generate a report for all assigned students
async function getSummaryReport(teacherId) {
    const dashboard =
        await teacherService.getDashboard(teacherId);

    return {
        summary: dashboard.summary,
        students: dashboard.students
    };
}

module.exports = {
    getStudentReport,
    getSummaryReport
};