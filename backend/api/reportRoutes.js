const express = require('express');

const reportService =
    require('../services/reporting/reportService');

const {
    requireAuth,
    requireRole
} = require('./middleware/authMiddleware');

const router = express.Router();

// Prevent caching of private reports
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Restrict all report endpoints
router.use(requireAuth);
router.use(requireRole('teacher'));

// Handle reporting API errors
function handleError(res, error) {
    if (error.status === 400 || error.status === 404) {
        return res.status(error.status).json({
            error: error.message
        });
    }

    console.error(
        'Report API error:',
        error.code || error.name
    );

    return res.status(500).json({
        error: 'Unable to load learning report'
    });
}

// Get an individual student report
router.get('/student/:id', async (req, res) => {
    try {
        const teacherId = req.session.user.user_id;
        const childId = req.params.id;

        const report =
            await reportService.getStudentReport(
                teacherId,
                childId
            );

        res.json(report);

    } catch (error) {
        handleError(res, error);
    }
});

// Get the overall learning report
router.get('/summary', async (req, res) => {
    try {
        const teacherId = req.session.user.user_id;

        const report =
            await reportService.getSummaryReport(teacherId);

        res.json(report);

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;