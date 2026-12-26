const express = require('express');
const path = require('path');
const pool = require('./data-access/connection');
const session = require('express-session');
const authRoutes = require('./api/authRoutes');
const activityRoutes = require('./api/activityRoutes');
const progressRoutes = require('./api/progressRoutes');
const rewardRoutes = require('./api/rewardRoutes');
const app = express();
const PORT = 3000;
const teacherRoutes = require('./api/teacherRoutes');
const reportRoutes = require('./api/reportRoutes');

// Parse JSON request bodies
app.use(express.json());
// Check session configuration
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}

// Configure session management
app.use(session({
    name: 'ppdk.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 2 * 60 * 60 * 1000
    }
}));

// Register authentication API routes
app.use('/api/auth', authRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/reports', reportRoutes);

// Health check API
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Database connection health check
app.get('/api/health/db', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        res.json({
            status: 'ok',
            database: 'connected'
        });
    } catch (error) {
        console.error('Database connection failed:', error.code);

        res.status(503).json({
            status: 'error',
            database: 'disconnected'
        });
    }
});

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));


// Start the server when running this file directly
if (require.main === module) {
    app.listen(PORT, '127.0.0.1', () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

// Export the application for integration testing
module.exports = app;