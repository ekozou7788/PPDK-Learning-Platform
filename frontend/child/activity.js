
// Load the selected learning activity
async function loadActivity() {
    const pageStatus =
        document.getElementById('pageStatus');

    const activityContent =
        document.getElementById('activityContent');

    try {
        const authData = await api.get('/auth/me');

        if (authData.user.role !== 'child') {
            window.location.replace(
                '/teacher/dashboard.html'
            );
            return;
        }

        const params = new URLSearchParams(
            window.location.search
        );

        const activityId = Number(params.get('id'));

        if (
            !Number.isSafeInteger(activityId) ||
            activityId <= 0
        ) {
            throw new Error('Invalid activity');
        }

        const data = await api.get(
            `/activities/${activityId}`
        );

        const activity = data.activity;

        document.getElementById('activityTitle')
            .textContent = activity.title;

        document.getElementById('activityDescription')
            .textContent = activity.description || '';

        document.getElementById('questionCount')
            .textContent =
            `${activity.questions.length} questions`;

        pageStatus.hidden = true;
        activityContent.hidden = false;

    } catch (error) {
        if (error.status === 401) {
            window.location.replace('/');
            return;
        }

        pageStatus.textContent =
            'Unable to load this activity. Please go back.';
    }
}

loadActivity();
