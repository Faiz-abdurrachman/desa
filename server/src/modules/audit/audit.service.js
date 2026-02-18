'use strict';

const auditRepository = require('./audit.repository');
const { logger } = require('../../middleware/requestLogger');
const { paginate } = require('../../shared/utils/pagination');

/**
 * Log an audit event (non-blocking)
 * @param {string|null} userId
 * @param {string} action
 * @param {string} entityType
 * @param {string} entityId
 * @param {Object|null} oldValues
 * @param {Object|null} newValues
 * @param {Object} req - Express request object
 */
const log = (userId, action, entityType, entityId, oldValues, newValues, req) => {
    // Non-blocking: use setImmediate to not delay the main request
    setImmediate(async () => {
        try {
            await auditRepository.insert({
                user_id: userId || null,
                action,
                entity_type: entityType,
                entity_id: String(entityId),
                old_values: oldValues ? JSON.stringify(oldValues) : null,
                new_values: newValues ? JSON.stringify(newValues) : null,
                ip_address: req?.ip || null,
                user_agent: req?.get('user-agent') || null,
                metadata: req?.requestId ? JSON.stringify({ requestId: req.requestId }) : null,
            });
        } catch (err) {
            // Gracefully handle logging failures — never crash the main request
            logger.error('Audit log failed', { error: err.message, action, entityType, entityId });
        }
    });
};

/**
 * Query audit logs with filters and pagination
 */
const queryLogs = async ({ page, limit, filters }) => {
    const { data, total } = await auditRepository.findAll({ page, limit, filters });
    return { data, meta: paginate(page, limit, total) };
};

module.exports = { log, queryLogs };
