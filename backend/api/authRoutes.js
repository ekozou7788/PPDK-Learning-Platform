const express = require('express');
const { rateLimit } = require('express-rate-limit');

const authService = require(
    '../services/authentication/authService'
);

const { requireAuth } = require('./middleware/authMiddleware');

const router = express.Router();

// Prevent caching of authentication responses
router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Limit repeated failed login attempts
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: {
        error: 'Too many login attempts. Please try again later.'
    }
});

// Login API
router.post('/login', loginLimiter, async (req, res) => {
    const { username, password, role } = req.body || {};

    // Validate input
    if (
        typeof username !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !password ||
        username.length > 50 ||
        password.length > 128 ||
        !['child', 'teacher'].includes(role)
    ) {
        return res.status(400).json({
            error: 'Invalid login input'
        });
    }

    try {
        const user = await authService.authenticate(
            username.trim(),
            password,
            role
        );

        if (!user) {
            return res.status(401).json({
                error: 'Invalid username, password or role'
            });
        }

        // Create a new session after successful login
        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    error: 'Unable to create session'
                });
            }

            req.session.user = user;

            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        error: 'Unable to save session'
                    });
                }

                res.json({ user });
            });
        });

    } catch (error) {
        console.error('Login failed:', error.code || error.name);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

// Get current logged-in user
router.get('/me', requireAuth, (req, res) => {
    res.json({
        user: req.session.user
    });
});

// Logout API
router.post('/logout', requireAuth, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                error: 'Unable to log out'
            });
        }

        res.clearCookie('ppdk.sid', { path: '/' });

        res.json({
            message: 'Logged out successfully'
        });
    });
});

module.exports = router;