'use strict';

const migrationService = require('./migration.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const { page, limit, ...filters } = req.query;
    const result = await migrationService.listMigrations({ page, limit, filters });
    return res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
    const migration = await migrationService.getMigrationById(req.params.id);
    return res.json({ success: true, data: migration });
});

const create = asyncHandler(async (req, res) => {
    const migration = await migrationService.createMigration(req.body, req.user.userId);
    return res.status(201).json({ success: true, data: migration });
});

const approve = asyncHandler(async (req, res) => {
    const migration = await migrationService.approveMigration(req.params.id, req.user.userId);
    return res.json({ success: true, data: migration });
});

const reject = asyncHandler(async (req, res) => {
    const { rejection_reason } = req.body;
    const migration = await migrationService.rejectMigration(req.params.id, rejection_reason, req.user.userId);
    return res.json({ success: true, data: migration });
});

module.exports = { list, getById, create, approve, reject };
