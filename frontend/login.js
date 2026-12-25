const loginForm = document.getElementById('loginForm');
const loginButton = document.getElementById('loginButton');
const errorMessage = document.getElementById('errorMessage');

// Handle login form submission
loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    errorMessage.textContent = '';

    const formData = new FormData(loginForm);

    const username = formData.get('username').trim();
    const password = formData.get('password');
    const role = formData.get('role');

    // Validate required fields
    if (!username || !password || !role) {
        errorMessage.textContent =
            'Please complete all fields.';
        return;
    }

    // Prevent repeated submissions
    loginButton.disabled = true;
    loginButton.textContent = 'Logging in...';

    try {
        const result = await api.post('/auth/login', {
            username,
            password,
            role
        });

        // Redirect based on the authenticated role
        if (result.user.role === 'child') {
            window.location.href = '/child/home.html';

        } else if (result.user.role === 'teacher') {
            window.location.href = '/teacher/dashboard.html';

        } else {
            errorMessage.textContent =
                'Unable to identify your account role.';
        }

    } catch (error) {

        if (error.status === 401) {
            errorMessage.textContent =
                "Let's try again. Please check your username, password or role.";

        } else if (error.status === 429) {
            errorMessage.textContent =
                "Let's take a short break. Please try again later.";

        } else {
            errorMessage.textContent =
                'Unable to log in right now. Please try again.';
        }

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = 'Log In';
    }
});