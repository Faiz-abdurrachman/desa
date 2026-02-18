'use strict';

const { ROLES } = require('./roles');

/**
 * RBAC Permission Matrix
 * Maps each role to its allowed permissions
 */
const PERMISSION_MATRIX = {
    [ROLES.ADMIN]: [
        'citizen:create', 'citizen:read', 'citizen:update', 'citizen:delete',
        'family_card:create', 'family_card:read', 'family_card:update',
        'birth:create', 'birth:read',
        'death:create', 'death:read',
        'migration:create', 'migration:approve', 'migration:read',
        'letter:generate', 'letter:read', 'letter:revoke',
        'dashboard:view',
        'report:generate', 'report:export',
        'audit:read',
        'user:read', 'user:create', 'user:update', 'user:delete',
        'settings:manage',
    ],
    [ROLES.STAFF]: [
        'citizen:read',
        'family_card:read',
        'birth:read',
        'death:read',
        'migration:read',
        'letter:generate', 'letter:read',
    ],
    [ROLES.KEPALA_DESA]: [
        'citizen:read',
        'family_card:read',
        'birth:read',
        'death:read',
        'migration:approve', 'migration:read',
        'letter:read', 'letter:sign', 'letter:revoke',
        'dashboard:view',
        'report:generate', 'report:export',
    ],
};

/**
 * Check if a role has a specific permission
 * @param {string} role - User role
 * @param {string} permission - Permission string
 * @returns {boolean}
 */
const hasPermission = (role, permission) => {
    const permissions = PERMISSION_MATRIX[role] || [];
    return permissions.includes(permission);
};

/**
 * Get all permissions for a role
 * @param {string} role
 * @returns {string[]}
 */
const getPermissions = (role) => PERMISSION_MATRIX[role] || [];

module.exports = { PERMISSION_MATRIX, hasPermission, getPermissions };
