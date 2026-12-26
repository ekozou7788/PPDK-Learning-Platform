const express = require('express');

const rewardService = require(
    '../services/reward/rewardService'
);

const {
    requireAuth,
    requireRole
} = require('./middleware/authMiddleware');

const router = express.Router();

// Restrict access to authenticated children
router.use(requireAuth, requireRole('child'));

// Prevent caching of personal reward records
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Handle reward API errors
function sendError(res, error) {
    console.error(
        'Reward API error:',
        error.code || error.message
    );

    return res.status(500).json({
        error: 'Unable to load rewards'
    });
}

// Get reward history
router.get('/', async (req, res) => {
    try {
        const childId = req.session.user.user_id;

        const rewards =
            await rewardService.getHistory(childId);

        res.json({
            rewards
        });

    } catch (error) {
        sendError(res, error);
    }
});

// Get total reward points
router.get('/summary', async (req, res) => {
    try {
        const childId = req.session.user.user_id;

        const summary =
            await rewardService.getSummary(childId);

        res.json({
            summary
        });

    } catch (error) {
        sendError(res, error);
    }
});

module.exports = router;