const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Server Error';

    // 1. Fix: CastError logic (and fixed the typo with the period)
    if (err.name === 'CastError') {
        message = 'Resource Not Found';
        statusCode = 404;
    }

    // 2. Fix: Duplicate Key Error usually has code 11000, not name '11000'
    if (err.code === 11000) {
        // Safe check for keyValue in case it's undefined
        const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'Field';
        message = `${field} already exists`;
        statusCode = 400;
    }

    // 3. Validation Error
    if (err.name === 'ValidationError') {
        message = Object.values(err.errors).map(val => val.message).join(', ');
        statusCode = 400;
    }

    if (err.name === 'LIMIT_FILE_SIZE') {
        message = 'File size exceeds the limits of 10MB';
        statusCode = 400;
    }
    
    if (err.name === 'JsonWebTokenError') {
        message = 'Invalid token';
        statusCode = 401;
    }

    if (res.headersSent) {
        return next(err);
      }
    // --- CRITICAL FIX IS HERE ---
    // You were missing this part, so Postman was waiting forever.
    res.status(statusCode).json({
        success: false,
        message: message, // Use the 'message' variable we processed above
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

export default errorHandler;