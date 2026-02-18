'use strict';

const deathService = require('./death.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await deathService.listDeaths({ page, limit });
    return res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
    const death = await deathService.getDeathById(req.params.id);
    return res.json({ success: true, data: death });
});

const register = asyncHandler(async (req, res) => {
    const result = await deathService.registerDeath(req.body, req.user.userId);
    return res.status(201).json({ success: true, data: result });
});

module.exports = { list, getById, register };
