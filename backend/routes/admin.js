const express = require('express');
const router = express.Router();
const db = require('../db');
const { Client } = require('ssh2');

// Middleware to check admin role (placeholder for now)
const isAdmin = (req, res, next) => {
    // In production, verify JWT
    next();
};

router.use(isAdmin);

// --- Servers Management ---

// Get all servers
router.get('/servers', (req, res) => {
    try {
        const servers = db.prepare('SELECT id, name, ip_address, ssh_port, ssh_username, status, current_load, region, created_at FROM servers').all();
        res.json({ servers });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add new server and test connection
router.post('/servers', async (req, res) => {
    const { name, ip_address, ssh_port = 22, ssh_username, ssh_password, ssh_private_key, region } = req.body;

    // Test SSH connection before saving
    const conn = new Client();

    conn.on('ready', () => {
        conn.end();
        // Insert into DB if successful
        try {
            const stmt = db.prepare(`
                INSERT INTO servers (name, ip_address, ssh_port, ssh_username, ssh_password, ssh_private_key, status, region) 
                VALUES (?, ?, ?, ?, ?, ?, 'active', ?)
            `);
            const info = stmt.run(name, ip_address, ssh_port, ssh_username, ssh_password, ssh_private_key, region);
            res.status(201).json({ message: 'Server added and verified successfully', serverId: info.lastInsertRowid });
        } catch (dbErr) {
            res.status(500).json({ error: 'Database error', details: dbErr.message });
        }
    }).on('error', (err) => {
        res.status(400).json({ error: 'SSH Connection failed', details: err.message });
    }).connect({
        host: ip_address,
        port: ssh_port,
        username: ssh_username,
        password: ssh_password,
        privateKey: ssh_private_key,
        readyTimeout: 10000
    });
});

// Delete a server
router.delete('/servers/:id', (req, res) => {
    try {
        db.prepare('DELETE FROM servers WHERE id = ?').run(req.params.id);
        res.json({ message: 'Server deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Users Management ---

// Get all users
router.get('/users', (req, res) => {
    try {
        const users = db.prepare('SELECT id, username, role, data_limit_gb, data_used_bytes, created_at FROM users').all();
        res.json({ users });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
