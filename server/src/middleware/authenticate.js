'use strict';

const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const { AuthenticationError } = require('../shared/errors/AppError');

/**
 * JWT authentication middleware
 * Verifies Bearer token and attaches user to req.user
 */
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AuthenticationError('Token autentikasi diperlukan', 'INVALID_TOKEN'));
    }

    const token = authHeader.substring(7);

    try {
        const decoded = jwt.verify(token, jwtConfig.accessToken.secret, {
            algorithms: [jwtConfig.accessToken.algorithm],
        });
        req.user = decoded;
        return next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return next(new AuthenticationError('Token telah kedaluwarsa', 'TOKEN_EXPIRED'));
        }
        return next(new AuthenticationError('Token tidak valid', 'INVALID_TOKEN'));
    }
};

module.exports = authenticate;
