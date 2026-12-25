const express = require('express');
const path = require('path');

const pool = require('./data-access/connection');
const app = express();
const PORT = 3000;

// Parse JSON request bodies
app.use(express.json());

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


// Start the server
app.listen(PORT, '127.0.0.1', () => {
    console.log(`Server running at http://localhost:${PORT}`);
});