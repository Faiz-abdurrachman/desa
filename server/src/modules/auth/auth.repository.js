'use strict';

const db = require('../../config/database');

/**
 * Auth Repository — handles users and refresh_tokens tables
 */

/**
 * Find user by username
 * @param {string} username
 * @returns {Promise<Object|null>}
 */
const findByUsername = (username) =>
    db('users').where({ username }).whereNull('deleted_at').first();

/**
 * Find user by ID
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
const findById = (id) =>
    db('users').where({ id }).first();

/**
 * Update user login tracking fields
 * @param {string} id
 * @param {Object} data
 */
const updateLoginTracking = (id, data) =>
    db('users').where({ id }).update({ ...data, updated_at: db.fn.now() });

/**
 * Store a hashed refresh token
 * @param {Object} tokenData
 */
const storeRefreshToken = (tokenData) =>
    db('refresh_tokens').insert(tokenData);

/**
 * Find refresh token by hash
 * @param {string} tokenHash
 * @returns {Promise<Object|null>}
 */
const findRefreshToken = (tokenHash) =>
    db('refresh_tokens')
        .where({ token_hash: tokenHash, is_revoked: false })
        .where('expires_at', '>', db.fn.now())
        .first();

/**
 * Revoke a refresh token by hash
 * @param {string} tokenHash
 */
const revokeRefreshToken = (tokenHash) =>
    db('refresh_tokens').where({ token_hash: tokenHash }).update({ is_revoked: true });

/**
 * Revoke all refresh tokens for a user
 * @param {string} userId
 */
const revokeAllUserTokens = (userId) =>
    db('refresh_tokens').where({ user_id: userId }).update({ is_revoked: true });

/**
 * Get all users (for admin management)
 * @param {Object} filters
 */
const findAll = (filters = {}) => {
    const query = db('users').select(
        'id', 'username', 'email', 'full_name', 'role', 'is_active',
        'last_login_at', 'created_at', 'updated_at'
    );
    if (filters.role) query.where({ role: filters.role });
    if (filters.is_active !== undefined) query.where({ is_active: filters.is_active });
    return query.orderBy('created_at', 'desc');
};

/**
 * Create a new user
 * @param {Object} userData
 */
const create = (userData) =>
    db('users').insert(userData).returning('*');

/**
 * Update user
 * @param {string} id
 * @param {Object} data
 */
const update = (id, data) =>
    db('users').where({ id }).update({ ...data, updated_at: db.fn.now() }).returning('*');

module.exports = {
    findByUsername,
    findById,
    updateLoginTracking,
    storeRefreshToken,
    findRefreshToken,
    revokeRefreshToken,
    revokeAllUserTokens,
    findAll,
    create,
    update,
};
