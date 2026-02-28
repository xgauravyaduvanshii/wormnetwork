require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
const adminRoutes = require('./routes/admin');
const clientRoutes = require('./routes/client');
const authRoutes = require('./routes/auth');

// Apply routes
app.use('/api/admin', adminRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/auth', authRoutes);

// Database check route
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Tunnels Control Server is running.' });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend Control Server running on port ${PORT}`);
});
