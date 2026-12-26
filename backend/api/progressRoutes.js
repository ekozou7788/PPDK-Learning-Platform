const express = require('express');

const progressService = require(
    '../services/progress-tracking/progressService'
);

const {
    requireAuth,
    requireRole
} = require('./middleware/authMiddleware');

const router = express.Router();

// Restrict access to authenticated children
router.use(requireAuth, requireRole('child'));

// Prevent caching of personal learning records
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Handle service errors
function sendError(res, error) {
    if ([400, 404, 409].includes(error.status)) {
        return res.status(error.status).json({
            error: error.message
        });
    }

    console.error(
        'Progress API error:',
        error.code || error.message
    );

    return res.status(500).json({
        error: 'Unable to process learning progress'
    });
}

// Submit a completed learning activity
router.post('/results', async (req, res) => {
    try {
        const childId = req.session.user.user_id;

        const result = await progressService.submitResult(
            childId,
            req.body
        );

        const status = result.already_saved ? 200 : 201;

        res.status(status).json({
            result
        });

    } catch (error) {
        sendError(res, error);
    }
});

// Get learning history
router.get('/history', async (req, res) => {
    try {
        const childId = req.session.user.user_id;

        const history =
            await progressService.getHistory(childId);

        res.json({
            history
        });

    } catch (error) {
        sendError(res, error);
    }
});

// Get learning progress summary
router.get('/summary', async (req, res) => {
    try {
        const childId = req.session.user.user_id;

        const summary =
            await progressService.getSummary(childId);

        res.json({
            summary
        });

    } catch (error) {
        sendError(res, error);
    }
});

module.exports = router;