
const welcomeName = document.getElementById('welcomeName');
const logoutButton = document.getElementById('logoutButton');
const activityList = document.getElementById('activityList');
const pageStatus = document.getElementById('pageStatus');
const retryButton = document.getElementById('retryButton');

// Display names for activity categories
const categoryNames = {
    literacy: 'Literacy',
    numeracy: 'Numeracy',
    cognitive: 'Cognitive Skills',
    communication: 'Communication',
    living_social: 'Living and Social Skills'
};

// Illustrations for specific learning activities
const activityIllustrations = {
    'Basic Addition': '1 + 2 = ?',
    'Basic Subtraction': '5 − 2 = ?',
    'Pattern Recognition': '● ■ ● ?',
    'Shape Recognition': '● ▲ ■'
};

// Default illustrations for activity categories
const categoryIllustrations = {
    literacy: 'A B C',
    numeracy: '1 2 3',
    cognitive: '● ■ ▲',
    communication: '💬',
    living_social: '🌱'
};

// Display a loading or error message
function showStatus(message, isError = false) {
    pageStatus.textContent = message;
    pageStatus.classList.toggle('error', isError);
    pageStatus.hidden = false;
}

// Create an activity card
function createActivityCard(activity) {
    const card = document.createElement('article');
    card.className = 'activity-card';

    const illustration = document.createElement('div');

    illustration.className = 'activity-illustration';

    if (activity.category === 'cognitive') {
        illustration.classList.add('cognitive');
    }

    illustration.textContent =
        activityIllustrations[activity.title] ||
        categoryIllustrations[activity.category] || '📖';

    illustration.setAttribute('aria-hidden', 'true');

    const category = document.createElement('p');
    category.className = 'activity-category';

    category.textContent =
        categoryNames[activity.category] || 'Learning';

    const title = document.createElement('h3');
    title.textContent = activity.title;

    const description = document.createElement('p');
    description.className = 'activity-description';

    description.textContent =
        activity.description || 'Let us learn together.';

    const startButton = document.createElement('a');
    startButton.className = 'primary-button';
    startButton.textContent = 'Start learning';

    startButton.href =
        `/child/activity.html?id=${encodeURIComponent(
            activity.activity_id
        )}`;

    startButton.setAttribute(
        'aria-label',
        `Start learning ${activity.title}`
    );

    card.append(
        illustration,
        category,
        title,
        description,
        startButton
    );

    return card;
}

// Load the current user and available learning activities
async function loadHomePage() {
    activityList.replaceChildren();
    retryButton.hidden = true;
    logoutButton.disabled = true;

    showStatus('Loading learning activities...');

    try {
        const authData = await api.get('/auth/me');

        if (authData.user.role !== 'child') {
            window.location.replace(
                '/teacher/dashboard.html'
            );
            return;
        }

        welcomeName.textContent =
            `Hello, ${authData.user.full_name}!`;

        logoutButton.disabled = false;

        const data = await api.get('/activities');

        if (data.activities.length === 0) {
            showStatus(
                'No learning activities are available yet.'
            );
            return;
        }

        data.activities.forEach(activity => {
            activityList.appendChild(
                createActivityCard(activity)
            );
        });

        pageStatus.hidden = true;

    } catch (error) {
        if (error.status === 401) {
            window.location.replace('/');
            return;
        }

        showStatus(
            'Unable to load activities. Please try again.',
            true
        );

        retryButton.hidden = false;
    }
}

// Log out the current user
logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;

    try {
        await api.post('/auth/logout');

        window.location.replace('/');

    } catch (error) {
        if (error.status === 401) {
            window.location.replace('/');
            return;
        }

        showStatus(
            'Unable to log out. Please try again.',
            true
        );

        logoutButton.disabled = false;
    }
});

// Retry loading the page
retryButton.addEventListener('click', loadHomePage);

// Initialise the home page
loadHomePage();
