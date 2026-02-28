const express = require('express');
const router = express.Router();
const db = require('../db');

// Middleware to authenticate CLI client
const isUser = (req, res, next) => {
    // In production, verify JWT sent by client CLI
    next();
};

router.use(isUser);

// Get the best available tunnel server
router.get('/tunnel', (req, res) => {
    try {
        // Simple Load Balancing: Select the active server with the lowest current load
        const server = db.prepare(`
            SELECT id, name, ip_address, ssh_port, ssh_username, ssh_password, ssh_private_key, region 
            FROM servers 
            WHERE status = 'active'
            ORDER BY current_load ASC 
            LIMIT 1
        `).get();

        if (!server) {
            return res.status(404).json({ error: 'No active tunnel servers available' });
        }

        // Increase the load count temporarily to prevent stampedes (you would decrement this on disconnect)
        db.prepare('UPDATE servers SET current_load = current_load + 1 WHERE id = ?').run(server.id);

        res.json({
            message: 'Optimal server found',
            server: server
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
