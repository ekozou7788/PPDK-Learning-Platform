const POINTS_PER_CORRECT_ANSWER = 10;

// Calculate reward points
function calculatePoints(correctAnswers) {
    return correctAnswers * POINTS_PER_CORRECT_ANSWER;
}

module.exports = {
    calculatePoints
};