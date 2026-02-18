'use strict';

const citizenService = require('./citizen.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

/**
 * GET /api/v1/citizens
 */
const list = asyncHandler(async (req, res) => {
    const { page, limit, search, ...filters } = req.query;
    const result = await citizenService.listCitizens({ page, limit, filters, search });
    return res.json({ success: true, ...result });
});

/**
 * GET /api/v1/citizens/:id
 */
const getById = asyncHandler(async (req, res) => {
    const citizen = await citizenService.getCitizenById(req.params.id);
    return res.json({ success: true, data: citizen });
});

/**
 * POST /api/v1/citizens
 */
const create = asyncHandler(async (req, res) => {
    const citizen = await citizenService.createCitizen(req.body, req.user.userId);
    return res.status(201).json({ success: true, data: citizen });
});

/**
 * PUT /api/v1/citizens/:id
 */
const update = asyncHandler(async (req, res) => {
    const citizen = await citizenService.updateCitizen(req.params.id, req.body, req.user.userId);
    return res.json({ success: true, data: citizen });
});

/**
 * DELETE /api/v1/citizens/:id
 */
const remove = asyncHandler(async (req, res) => {
    const result = await citizenService.deleteCitizen(req.params.id, req.user.userId);
    return res.json({ success: true, data: result });
});

module.exports = { list, getById, create, update, remove };
