'use strict';

const express = require('express');
const userController = require('./user.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');
const { createUserSchema, updateUserSchema } = require('../auth/auth.validation');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize('user:read'), userController.list);
router.get('/:id', authorize('user:read'), userController.getById);
router.post('/', authorize('user:create'), validate(createUserSchema), userController.create);
router.put('/:id', authorize('user:update'), validate(updateUserSchema), userController.update);

module.exports = router;
