'use strict';

const familyCardService = require('./familyCard.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const { page, limit, search } = req.query;
    const result = await familyCardService.listFamilyCards({ page, limit, search });
    return res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
    const fc = await familyCardService.getFamilyCardById(req.params.id);
    return res.json({ success: true, data: fc });
});

const create = asyncHandler(async (req, res) => {
    const fc = await familyCardService.createFamilyCard(req.body, req.user.userId);
    return res.status(201).json({ success: true, data: fc });
});

const update = asyncHandler(async (req, res) => {
    const fc = await familyCardService.updateFamilyCard(req.params.id, req.body, req.user.userId);
    return res.json({ success: true, data: fc });
});

const addMember = asyncHandler(async (req, res) => {
    const { citizenId, relationship } = req.body;
    const member = await familyCardService.addMember(req.params.id, citizenId, relationship, req.user.userId);
    return res.status(201).json({ success: true, data: member });
});

const removeMember = asyncHandler(async (req, res) => {
    const result = await familyCardService.removeMember(req.params.id, req.params.citizenId);
    return res.json({ success: true, data: result });
});

module.exports = { list, getById, create, update, addMember, removeMember };
