// Centralized error handler — must be registered LAST in Express
const errorHandler = (err, req, res, next) => {
    const isDev = process.env.NODE_ENV !== 'production';

    // Log the error in development
    if (isDev) {
        console.error(`[ERROR] ${req.method} ${req.originalUrl} —`, err);
    } else {
        console.error(`[ERROR] ${req.method} ${req.originalUrl} — ${err.message}`);
    }

    const statusCode = err.statusCode || err.status || 500;

    res.status(statusCode).json({
        message: err.message || 'Internal Server Error',
        ...(isDev && { stack: err.stack }),
    });
};

module.exports = { errorHandler };
