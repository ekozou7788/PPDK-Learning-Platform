const requiredRole = document.body.dataset.role;
const pageStatus = document.getElementById('pageStatus');

// Check the current session
async function checkSession() {
    try {
        const result = await api.get('/auth/me');

        if (result.user.role !== requiredRole) {
            window.location.replace('/');
            return;
        }

        document.getElementById('userName').textContent =
            result.user.full_name;

        document.getElementById('pageContent').hidden = false;

        pageStatus.textContent = '';

    } catch (error) {

        if (error.status === 401) {
            window.location.replace('/');

        } else {
            pageStatus.textContent =
                'Unable to verify login. Please refresh.';
        }
    }
}

// Handle logout
document.getElementById('logoutButton')
    .addEventListener('click', async () => {

        try {
            await api.post('/auth/logout');

            window.location.replace('/');

        } catch (error) {
            pageStatus.textContent =
                'Unable to log out. Please try again.';
        }
    });

checkSession();