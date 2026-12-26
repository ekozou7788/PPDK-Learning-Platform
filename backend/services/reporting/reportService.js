const teacherService =
    require('../teacher-dashboard/teacherService');

// Calculate performance by learning category
function buildCategorySummary(history) {
    const categories = new Map();

    for (const record of history) {
        if (!categories.has(record.category)) {
            categories.set(record.category, {
                category: record.category,
                total_attempts: 0,
                total_questions: 0,
                correct_answers: 0,
                accuracy: 0,
                total_points: 0
            });
        }

        const category = categories.get(record.category);

        category.total_attempts++;
        category.total_questions += record.total_questions;
        category.correct_answers += record.correct_answers;
        category.total_points += record.points;
    }

    const result = Array.from(categories.values());

    for (const category of result) {
        category.accuracy =
            teacherService.calculateAccuracy(
                category.correct_answers,
                category.total_questions
            );
    }

    return result.sort((a, b) =>
        a.category.localeCompare(b.category)
    );
}

// Generate an individual student learning report
async function getStudentReport(teacherId, childId) {
    const progress =
        await teacherService.getStudentProgress(
            teacherId,
            childId
        );

    return {
        student: progress.student,
        summary: progress.summary,
        categories: buildCategorySummary(progress.history),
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