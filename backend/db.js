const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir);
}

const dbPath = path.join(dbDir, 'tunnels.db');
const db = new Database(dbPath, { verbose: console.log });

// Initialize schema
db.pragma('journal_mode = WAL');

const initDb = () => {
    // Users table
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user', -- 'admin' or 'user'
      data_limit_gb INTEGER DEFAULT 500,
      data_used_bytes INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Servers table
    db.exec(`
    CREATE TABLE IF NOT EXISTS servers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      ip_address TEXT NOT NULL,
      ssh_port INTEGER DEFAULT 22,
      ssh_username TEXT NOT NULL,
      ssh_password TEXT,
      ssh_private_key TEXT,
      status TEXT DEFAULT 'inactive', -- 'active', 'inactive', 'error'
      current_load INTEGER DEFAULT 0, -- Active connections
      region TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Server Logs or bandwidth usage (optional for future)
    db.exec(`
    CREATE TABLE IF NOT EXISTS tunnel_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      server_id INTEGER,
      bytes_transferred INTEGER DEFAULT 0,
      connected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      disconnected_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (server_id) REFERENCES servers(id)
    )
  `);

    console.log('Database initialized successfully.');
};

initDb();

module.exports = db;
