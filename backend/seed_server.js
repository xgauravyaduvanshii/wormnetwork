const db = require('./db');
const fs = require('fs');
const path = require('path');

const pemContent = `-----BEGIN RSA PRIVATE KEY-----
MOCK_KEY_DATA_REPLACE_WITH_YOUR_OWN_PEM_CONTENT
-----END RSA PRIVATE KEY-----`;

async function addDefaultServer() {
    try {
        const stmt = db.prepare(`
            INSERT INTO servers (name, ip_address, ssh_port, ssh_username, ssh_password, ssh_private_key, status, region) 
            VALUES (?, ?, ?, ?, ?, ?, 'active', ?)
        `);
        const info = stmt.run('Wormnetwork Edge Default', '203.0.113.10', 22, 'ubuntu', 'secure_mock_password', pemContent, 'default');
        console.log('✅ Default EC2 server "Wormnetwork Edge Default" added successfully (ID: ' + info.lastInsertRowid + ')');
    } catch (dbErr) {
        console.error('❌ Failed to add default server:', dbErr.message);
    }
}

addDefaultServer();
