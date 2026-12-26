const express = require('express');

const activityService = require(
    '../services/learning-activity/activityService'
);

const {
    requireAuth,
    requireRole
} = require('./middleware/authMiddleware');

const router = express.Router();

// Prevent caching of activity API responses
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Only authenticated children can access learning activities
router.use(requireAuth, requireRole('child'));

// Handle activity errors
function handleError(res, error) {
    if (
        error.statusCode === 400 ||
        error.statusCode === 404
    ) {
        return res.status(error.statusCode).json({
            error: error.message
        });
    }

    console.error('Activity request failed:', error.message);

    return res.status(500).json({
        error: 'Unable to process learning activity'
    });
}

// GET /api/activities
router.get('/', async (req, res) => {
    try {
        const activities =
            await activityService.getActivities();

        res.json({ activities });
    } catch (error) {
        handleError(res, error);
    }
});

// GET /api/activities/:id
router.get('/:id', async (req, res) => {
    try {
        const activityId = Number(req.params.id);

        const activity =
            await activityService.getActivityById(activityId);

        res.json({ activity });
    } catch (error) {
        handleError(res, error);
    }
});

// POST /api/activities/:id/check-answer
router.post('/:id/check-answer', async (req, res) => {
    try {
        const activityId = Number(req.params.id);

        const { question_id, option_id } = req.body || {};

        const result = await activityService.checkAnswer(
            activityId,
            question_id,
            option_id
        );

        res.json(result);
    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;