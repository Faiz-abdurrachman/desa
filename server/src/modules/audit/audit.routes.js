'use strict';

const express = require('express');
const auditController = require('./audit.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize('audit:read'), auditController.list);

module.exports = router;
