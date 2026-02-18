'use strict';

const config = require('./index');

const jwtConfig = {
    accessToken: {
        secret: config.jwt.accessSecret,
        expiresIn: config.jwt.accessExpiry,
        algorithm: 'HS256',
    },
    refreshToken: {
        secret: config.jwt.refreshSecret,
        expiresIn: config.jwt.refreshExpiry,
    },
};

module.exports = jwtConfig;
