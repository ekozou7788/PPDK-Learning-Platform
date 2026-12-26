const pageStatus = document.getElementById('pageStatus');
const pageContent = document.getElementById('pageContent');
const retryButton = document.getElementById('retryButton');
const historyList = document.getElementById('historyList');

const isProgressPage =
    document.getElementById('completedActivities') !== null;

// Format a saved date
function formatDate(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// Display an empty history message
function showEmptyHistory(message) {
    const paragraph = document.createElement('p');

    paragraph.className = 'empty-state';
    paragraph.textContent = message;

    historyList.appendChild(paragraph);
}

// Create a history card
function createHistoryCard(title, details, points) {
    const card = document.createElement('article');
    card.className = 'history-card';

    const information = document.createElement('div');

    const heading = document.createElement('h3');
    heading.textContent = title;

    information.appendChild(heading);

    details.forEach(detail => {
        const paragraph = document.createElement('p');
        paragraph.textContent = detail;

        information.appendChild(paragraph);
    });

    const reward = document.createElement('span');

    reward.className = 'history-points';
    reward.textContent = `+${points} points`;

    card.append(information, reward);

    return card;
}

// Load learning progress
async function loadProgress() {
    const [summaryData, historyData] = await Promise.all([
        api.get('/progress/summary'),
        api.get('/progress/history')
    ]);

    const summary = summaryData.summary;

    document.getElementById('completedActivities')
        .textContent = summary.completed_activities;

    document.getElementById('totalAttempts')
        .textContent = summary.total_attempts;

    document.getElementById('totalQuestions')
        .textContent = summary.total_questions;

    document.getElementById('overallAccuracy')
        .textContent = `${summary.accuracy}%`;

    historyList.replaceChildren();

    if (historyData.history.length === 0) {
        showEmptyHistory(
            'Complete an activity to see your learning progress here.'
        );

        return;
    }

    historyData.history.forEach(result => {
        const card = createHistoryCard(
            result.title,
            [
                `Score: ${result.correct_answers} / ${result.total_questions}`,
                `Accuracy: ${result.accuracy}%`,
                formatDate(result.completed_at)
            ],
            result.points
        );

        historyList.appendChild(card);
    });
}

// Load reward information
async function loadRewards() {
    const [summaryData, rewardData] = await Promise.all([
        api.get('/rewards/summary'),
        api.get('/rewards')
    ]);

    const summary = summaryData.summary;

    document.getElementById('totalPoints')
        .textContent = summary.total_points;

    document.getElementById('rewardCount')
        .textContent =
        `${summary.total_rewards} learning rewards`;

    historyList.replaceChildren();

    if (rewardData.rewards.length === 0) {
        showEmptyHistory(
            'Complete a learning activity to earn your first reward!'
        );

        return;
    }

    rewardData.rewards.forEach(reward => {
        const card = createHistoryCard(
            reward.title,
            [
                formatDate(reward.earned_at)
            ],
            reward.points
        );

        historyList.appendChild(card);
    });
}

// Load the current page
async function loadPage() {
    pageStatus.textContent = 'Loading...';
    pageStatus.hidden = false;

    pageContent.hidden = true;
    retryButton.hidden = true;

    try {
        const authData = await api.get('/auth/me');

        if (authData.user.role !== 'child') {
            window.location.replace(
                '/teacher/dashboard.html'
            );

            return;
        }

        if (isProgressPage) {
            await loadProgress();
        } else {
            await loadRewards();
        }

        pageStatus.hidden = true;
        pageContent.hidden = false;

    } catch (error) {
        if (
            error.status === 401 ||
            error.status === 403
        ) {
            window.location.replace('/');
            return;
        }

        pageStatus.textContent =
            'Unable to load your information. Please try again.';

        retryButton.hidden = false;
    }
}

retryButton.addEventListener('click', loadPage);

// Initialise the page
loadPage();