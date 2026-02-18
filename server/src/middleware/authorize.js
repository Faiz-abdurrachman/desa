'use strict';

const { AuthorizationError } = require('../shared/errors/AppError');
const { hasPermission } = require('../shared/constants/permissions');

/**
 * RBAC authorization middleware factory
 * @param {...string} requiredPermissions - Permissions required to access the route
 * @returns {Function} Express middleware
 */
const authorize = (...requiredPermissions) => (req, res, next) => {
    if (!req.user) {
        return next(new AuthorizationError());
    }

    const { role } = req.user;
    const allGranted = requiredPermissions.every((perm) => hasPermission(role, perm));

    if (!allGranted) {
        return next(new AuthorizationError());
    }

    return next();
};

module.exports = authorize;
