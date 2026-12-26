const pageStatus =
    document.getElementById('pageStatus');

const dashboardContent =
    document.getElementById('dashboardContent');

const retryButton =
    document.getElementById('retryButton');

const refreshButton =
    document.getElementById('refreshButton');

const logoutButton =
    document.getElementById('logoutButton');

// Create an element containing safe text
function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

// Format the last learning date
function formatDate(value) {
    if (!value) {
        return 'No learning records yet';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Date unavailable';
    }

    return date.toLocaleString('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
}

// Display dashboard statistics
function renderSummary(summary) {
    document.getElementById('totalStudents')
        .textContent = summary.total_students;

    document.getElementById('activeStudents')
        .textContent = summary.active_students;

    document.getElementById('totalAttempts')
        .textContent = summary.total_attempts;

    document.getElementById('totalQuestions')
        .textContent = summary.total_questions;

    document.getElementById('overallAccuracy')
        .textContent = `${summary.accuracy}%`;

    document.getElementById('totalPoints')
        .textContent = summary.total_points;
}

// Create one student statistic
function createMetric(label, value) {
    const metric = createElement(
        'div',
        'student-metric'
    );

    metric.appendChild(
        createElement(
            'p',
            'student-metric-label',
            label
        )
    );

    metric.appendChild(
        createElement(
            'p',
            'student-metric-value',
            value
        )
    );

    return metric;
}

// Create a student card
function createStudentCard(student) {
    const card = createElement(
        'article',
        'student-card'
    );

    const heading = createElement(
        'div',
        'student-heading'
    );

    const avatar = createElement(
        'span',
        'student-avatar',
        '👤'
    );

    avatar.setAttribute('aria-hidden', 'true');

    const nameContainer = createElement('div');

    nameContainer.appendChild(
        createElement(
            'h3',
            'student-name',
            student.full_name
        )
    );

    nameContainer.appendChild(
        createElement(
            'p',
            'student-username',
            student.username
        )
    );

    heading.append(avatar, nameContainer);

    card.appendChild(heading);

    // Learning statistics
    const metrics = createElement(
        'div',
        'student-metrics'
    );

    metrics.appendChild(
        createMetric(
            'Learning Attempts',
            student.total_attempts
        )
    );

    metrics.appendChild(
        createMetric(
            'Completed Activities',
            student.completed_activities
        )
    );

    metrics.appendChild(
        createMetric(
            'Correct Answers',
            `${student.correct_answers}/${student.total_questions}`
        )
    );

    metrics.appendChild(
        createMetric(
            'Reward Points',
            student.total_points
        )
    );

    card.appendChild(metrics);

    // Learning accuracy
    const accuracyHeading = createElement(
        'div',
        'accuracy-heading'
    );

    accuracyHeading.appendChild(
        createElement(
            'p',
            '',
            'Learning Accuracy'
        )
    );

    const accuracyText =
        student.total_questions === 0
            ? 'Not started'
            : `${student.accuracy}%`;

    accuracyHeading.appendChild(
        createElement(
            'p',
            'accuracy-value',
            accuracyText
        )
    );

    card.appendChild(accuracyHeading);

    const accuracyBar = createElement(
        'progress',
        'accuracy-bar'
    );

    accuracyBar.max = 100;
    accuracyBar.value = student.accuracy;

    accuracyBar.setAttribute(
        'aria-label',
        `${student.full_name} learning accuracy`
    );

    card.appendChild(accuracyBar);

    // Last completed learning activity
    card.appendChild(
        createElement(
            'p',
            'student-last-active',
            student.last_completed_at
                ? `Last learning activity: ${
                    formatDate(student.last_completed_at)
                }`
                : 'No learning records yet'
        )
    );

    // Link to the individual student learning report
    const actions = createElement(
        'div',
        'student-actions'
    );

    const progressLink = createElement(
        'a',
        'primary-button',
        'View progress & report'
    );

    progressLink.href =
        '/teacher/report.html?id=' +
        encodeURIComponent(student.child_id);

    actions.appendChild(progressLink);

    card.appendChild(actions);

    return card;
}

// Display assigned students
function renderStudents(students) {
    const studentList =
        document.getElementById('studentList');

    studentList.replaceChildren();

    document.getElementById('studentCount')
        .textContent =
        `${students.length} assigned student${
            students.length === 1 ? '' : 's'
        }`;

    if (students.length === 0) {
        studentList.appendChild(
            createElement(
                'p',
                'empty-message',
                'No students have been assigned yet.'
            )
        );

        return;
    }

    for (const student of students) {
        studentList.appendChild(
            createStudentCard(student)
        );
    }
}

// Handle authentication and permission errors
function handleAccessError(error) {
    if (error.status === 401) {
        window.location.replace('/');
        return true;
    }

    if (error.status === 403) {
        window.location.replace('/child/home.html');
        return true;
    }

    return false;
}

// Load dashboard information
async function loadDashboard() {
    pageStatus.hidden = false;
    pageStatus.textContent = 'Loading dashboard...';

    retryButton.hidden = true;
    dashboardContent.hidden = true;

    refreshButton.disabled = true;
    logoutButton.disabled = true;

    try {
        // Verify the current session
        const session = await api.get('/auth/me');

        if (session.user.role !== 'teacher') {
            window.location.replace('/child/home.html');
            return;
        }

        document.getElementById('welcomeName')
            .textContent =
            `Welcome, ${session.user.full_name}!`;

        logoutButton.disabled = false;

        // Retrieve dashboard data from the backend
        const data =
            await api.get('/teacher/dashboard');

        renderSummary(data.summary);
        renderStudents(data.students);

        pageStatus.hidden = true;
        dashboardContent.hidden = false;

    } catch (error) {
        if (handleAccessError(error)) {
            return;
        }

        pageStatus.textContent =
            'Unable to load the dashboard. Please try again.';

        retryButton.hidden = false;

    } finally {
        refreshButton.disabled = false;
    }
}

// Log out of the current session
async function logout() {
    logoutButton.disabled = true;

    try {
        await api.post('/auth/logout');

        dashboardContent.hidden = true;

        window.location.replace('/');

    } catch (error) {
        if (error.status === 401) {
            window.location.replace('/');
            return;
        }

        pageStatus.textContent =
            'Unable to log out. Please try again.';

        pageStatus.hidden = false;
        logoutButton.disabled = false;
    }
}

// Register button events
retryButton.addEventListener(
    'click',
    loadDashboard
);

refreshButton.addEventListener(
    'click',
    loadDashboard
);

logoutButton.addEventListener(
    'click',
    logout
);

// Revalidate the page when restored from browser history
window.addEventListener('pageshow', event => {
    if (event.persisted) {
        loadDashboard();
    }
});

// Load the dashboard when the page opens
loadDashboard();