'use strict';

const db = require('../../config/database');
const { logger } = require('../../middleware/requestLogger');

/**
 * Audit Repository — INSERT-only, no UPDATE or DELETE
 */

/**
 * Insert an audit log entry
 * @param {Object} logData
 */
const insert = (logData) => db('audit_logs').insert(logData);

/**
 * Find audit logs by entity
 */
const findByEntity = (entityType, entityId, { page = 1, limit = 20 } = {}) => {
    const offset = (page - 1) * limit;
    return db('audit_logs as al')
        .leftJoin('users as u', 'al.user_id', 'u.id')
        .select('al.*', 'u.username', 'u.full_name as user_name')
        .where({ 'al.entity_type': entityType, 'al.entity_id': String(entityId) })
        .orderBy('al.created_at', 'desc')
        .limit(limit)
        .offset(offset);
};

/**
 * Find all audit logs with filters and pagination
 */
const findAll = ({ page = 1, limit = 20, filters = {} }) => {
    const offset = (page - 1) * limit;
    const query = db('audit_logs as al')
        .leftJoin('users as u', 'al.user_id', 'u.id')
        .select('al.*', 'u.username', 'u.full_name as user_name');

    if (filters.entity_type) query.where('al.entity_type', filters.entity_type);
    if (filters.entity_id) query.where('al.entity_id', filters.entity_id);
    if (filters.user_id) query.where('al.user_id', filters.user_id);
    if (filters.action) query.where('al.action', filters.action);
    if (filters.date_from) query.where('al.created_at', '>=', filters.date_from);
    if (filters.date_to) query.where('al.created_at', '<=', filters.date_to);

    const countQuery = query.clone().clearSelect().count('al.id as total').first();

    return Promise.all([
        query.clone().orderBy('al.created_at', 'desc').limit(limit).offset(offset),
        countQuery,
    ]).then(([data, c]) => ({ data, total: parseInt(c.total, 10) }));
};

module.exports = { insert, findByEntity, findAll };
