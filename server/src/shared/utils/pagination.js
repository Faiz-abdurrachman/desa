'use strict';

/**
 * Build pagination metadata and offset
 * @param {number} page - Current page (1-indexed)
 * @param {number} limit - Items per page
 * @param {number} total - Total item count
 * @returns {Object} Pagination metadata
 */
const paginate = (page, limit, total) => {
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const totalPages = Math.ceil(total / perPage);
    const offset = (currentPage - 1) * perPage;

    return {
        page: currentPage,
        limit: perPage,
        total,
        totalPages,
        offset,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
    };
};

module.exports = { paginate };
