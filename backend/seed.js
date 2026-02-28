const db = require('./db');
const bcrypt = require('bcrypt');

async function seed() {
    const adminPass = await bcrypt.hash('admin123', 10);
    const userPass = await bcrypt.hash('user123', 10);

    try {
        db.prepare(`INSERT INTO users (username, password_hash, role, data_limit_gb) VALUES (?, ?, 'admin', 9999)`)
            .run('admin', adminPass);
        console.log('✅ Admin user created (admin / admin123)');

        db.prepare(`INSERT INTO users (username, password_hash, role, data_limit_gb) VALUES (?, ?, 'user', 500)`)
            .run('testuser', userPass);
        console.log('✅ Test user created (testuser / user123)');
    } catch (e) {
        console.log('Database might already be seeded. Ignoring constraint errors.');
    }
}

seed();
