const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('./routes/routes');
const { logger, notFound, errorHandler } = require('./middleware/middleware');

const app = express();

// Keamanan header HTTP dasar
app.use(helmet());
// CORS: hanya origin frontend yang diizinkan (dapat diatur lewat .env).
// Origin Capacitor (aplikasi Android) ikut diizinkan agar APK bisa mengakses API.
const corsOrigins = (process.env.CORS_ORIGIN ||
  'http://localhost:5173,http://localhost:4173,capacitor://localhost,http://localhost,https://localhost')
  .split(',');
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin tidak diizinkan oleh CORS'));
  },
  credentials: true,
}));
app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'API Sistem Manajemen Game PC/Mobile berjalan', docs: 'Lihat docs/API.md' });
});
app.get('/health', (req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
