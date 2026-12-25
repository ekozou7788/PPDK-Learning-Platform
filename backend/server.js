const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Parse JSON request bodies
app.use(express.json());

// Health check API
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Start the server
app.listen(PORT, '127.0.0.1', () => {
    console.log(`Server running at http://localhost:${PORT}`);
});