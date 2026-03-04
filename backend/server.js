require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const { initDb } = require('./db');
const authRoutes = require('./routes/authRoutes');
const clipboardRoutes = require('./routes/clipboardRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// ── Security ────────────────────────────────────────────────────────────────
app.use(helmet());

// CORS — allow only configured origins
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',');
app.use(
    cors({
        origin: (origin, cb) => {
            // Allow server-to-server calls (no origin) and whitelisted origins
            if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
            cb(new Error(`CORS: origin ${origin} not allowed`));
        },
        credentials: true,
    })
);

// ── Performance ──────────────────────────────────────────────────────────────
app.use(compression());

// ── Logging ──────────────────────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // Prevent huge payloads

// ── Rate limiting ─────────────────────────────────────────────────────────────
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,                   // max 20 requests per window per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests from this IP. Please try again in 15 minutes.' },
});
app.use('/api/auth', authLimiter);

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/clipboard', clipboardRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({ message: 'Cloud Clipboard API is running', env: process.env.NODE_ENV });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
});

// ── Centralized error handler (MUST be last) ─────────────────────────────────
app.use(errorHandler);

// ── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

initDb()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`🚀 Server [${process.env.NODE_ENV}] running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Database initialization failed:', err.message);
        process.exit(1);
    });
