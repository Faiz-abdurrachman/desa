'use strict';

const { AppError } = require('../shared/errors/AppError');
const logger = require('./requestLogger').logger;

/**
 * Global error handler middleware
 * Returns consistent JSON error envelope
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    let statusCode = 500;
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let message = 'Terjadi kesalahan internal pada server';
    let details = [];

    if (err instanceof AppError) {
        statusCode = err.statusCode;
        errorCode = err.errorCode;
        message = err.message;
        details = err.details || [];
    } else if (err.code === '23505') {
        // PostgreSQL unique violation
        statusCode = 409;
        errorCode = 'CONFLICT';
        message = 'Data sudah ada. Terdapat duplikasi data.';
    } else if (err.code === '23503') {
        // PostgreSQL foreign key violation
        statusCode = 400;
        errorCode = 'BAD_REQUEST';
        message = 'Referensi data tidak valid.';
    }

    // Log non-operational errors
    if (!err.isOperational) {
        logger.error('Unhandled error', {
            error: err.message,
            stack: err.stack,
            requestId: req.requestId,
            method: req.method,
            url: req.originalUrl,
        });
    }

    return res.status(statusCode).json({
        success: false,
        error: {
            code: errorCode,
            message,
            details,
        },
    });
};

module.exports = errorHandler;
