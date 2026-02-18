'use strict';

const express = require('express');
const migrationController = require('./migration.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize('migration:read'), migrationController.list);
router.get('/:id', authorize('migration:read'), migrationController.getById);
router.post('/', authorize('migration:create'), migrationController.create);
router.put('/:id/approve', authorize('migration:approve'), migrationController.approve);
router.put('/:id/reject', authorize('migration:approve'), migrationController.reject);

module.exports = router;
