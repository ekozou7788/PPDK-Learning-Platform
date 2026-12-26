const express = require('express');

const teacherService =
    require('../services/teacher-dashboard/teacherService');

const {
    requireAuth,
    requireRole
} = require('./middleware/authMiddleware');

const router = express.Router();

// Prevent caching of private learning records
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Restrict all teacher endpoints
router.use(requireAuth);
router.use(requireRole('teacher'));

// Handle teacher API errors
function handleError(res, error) {
    if (error.status === 400 || error.status === 404) {
        return res.status(error.status).json({
            error: error.message
        });
    }

    console.error(
        'Teacher API error:',
        error.code || error.name
    );

    return res.status(500).json({
        error: 'Unable to load teacher information'
    });
}

// Get assigned students
router.get('/students', async (req, res) => {
    try {
        const teacherId = req.session.user.user_id;

        const students =
            await teacherService.getStudents(teacherId);

        res.json({
            students
        });

    } catch (error) {
        handleError(res, error);
    }
});

// Get teacher dashboard statistics
router.get('/dashboard', async (req, res) => {
    try {
        const teacherId = req.session.user.user_id;

        const dashboard =
            await teacherService.getDashboard(teacherId);

        res.json(dashboard);

    } catch (error) {
        handleError(res, error);
    }
});

// Get learning progress of an assigned student
router.get('/students/:id/progress', async (req, res) => {
    try {
        const teacherId = req.session.user.user_id;
        const childId = req.params.id;

        const progress =
            await teacherService.getStudentProgress(
                teacherId,
                childId
            );

        res.json(progress);

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;