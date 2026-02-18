'use strict';

const rateLimit = require('express-rate-limit');
const config = require('../config');

/**
 * Global rate limiter: 100 req/min per IP
 */
const globalLimiter = rateLimit({
    windowMs: config.security.rateLimitWindowMs,
    max: config.security.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Terlalu banyak permintaan. Silakan coba lagi nanti.',
        },
    },
});

/**
 * Auth rate limiter: 5 req/min per IP (for login endpoint)
 */
const authLimiter = rateLimit({
    windowMs: config.security.rateLimitWindowMs,
    max: config.security.authRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 1 menit.',
        },
    },
});

/**
 * Export rate limiter: 10 req/min per user
 */
const exportLimiter = rateLimit({
    windowMs: config.security.rateLimitWindowMs,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.user?.userId || req.ip,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Terlalu banyak permintaan ekspor. Silakan coba lagi nanti.',
        },
    },
});

module.exports = { globalLimiter, authLimiter, exportLimiter };
