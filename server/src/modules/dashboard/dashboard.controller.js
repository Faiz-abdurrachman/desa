'use strict';

const dashboardService = require('./dashboard.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

const getSummary = asyncHandler(async (req, res) => {
    const data = await dashboardService.getSummary();
    return res.json({ success: true, data });
});

const getTrends = asyncHandler(async (req, res) => {
    const months = parseInt(req.query.months, 10) || 12;
    const data = await dashboardService.getTrends(months);
    return res.json({ success: true, data });
});

const getLetterStats = asyncHandler(async (req, res) => {
    const months = parseInt(req.query.months, 10) || 12;
    const data = await dashboardService.getLetterStats(months);
    return res.json({ success: true, data });
});

module.exports = { getSummary, getTrends, getLetterStats };
