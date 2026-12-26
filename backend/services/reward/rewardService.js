const rewardRepository = require(
    '../../data-access/rewardRepository'
);

const POINTS_PER_CORRECT_ANSWER = 10;

// Calculate reward points
function calculatePoints(correctAnswers) {
    return correctAnswers * POINTS_PER_CORRECT_ANSWER;
}

// Get a child's reward history
async function getHistory(childId) {
    const history =
        await rewardRepository.findHistory(childId);

    return history.map(reward => ({
        ...reward,
        points: Number(reward.points)
    }));
}

// Get a child's reward summary
async function getSummary(childId) {
    const summary =
        await rewardRepository.findSummary(childId);

    return {
        total_points: Number(summary.total_points),
        total_rewards: Number(summary.total_rewards)
    };
}

module.exports = {
    calculatePoints,
    getHistory,
    getSummary
};