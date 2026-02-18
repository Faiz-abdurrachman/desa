'use strict';

const auditService = require('./audit.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const { page, limit, ...filters } = req.query;
    const result = await auditService.queryLogs({ page, limit, filters });
    return res.json({ success: true, ...result });
});

module.exports = { list };
