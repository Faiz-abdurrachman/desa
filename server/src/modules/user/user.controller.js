'use strict';

const userService = require('./user.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const users = await userService.listUsers();
    return res.json({ success: true, data: users });
});

const getById = asyncHandler(async (req, res) => {
    const user = await userService.getUserById(req.params.id);
    return res.json({ success: true, data: user });
});

const create = asyncHandler(async (req, res) => {
    const user = await userService.createUser(req.body);
    return res.status(201).json({ success: true, data: user });
});

const update = asyncHandler(async (req, res) => {
    const user = await userService.updateUser(req.params.id, req.body);
    return res.json({ success: true, data: user });
});

module.exports = { list, getById, create, update };
