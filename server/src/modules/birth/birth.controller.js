'use strict';

const birthService = require('./birth.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await birthService.listBirths({ page, limit });
    return res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
    const birth = await birthService.getBirthById(req.params.id);
    return res.json({ success: true, data: birth });
});

const register = asyncHandler(async (req, res) => {
    const result = await birthService.registerBirth(req.body, req.user.userId);
    return res.status(201).json({ success: true, data: result });
});

module.exports = { list, getById, register };
