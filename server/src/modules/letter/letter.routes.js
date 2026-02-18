'use strict';

const express = require('express');
const letterController = require('./letter.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const { exportLimiter } = require('../../middleware/rateLimiter');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize('letter:read'), letterController.list);
router.get('/:id', authorize('letter:read'), letterController.getById);
router.get('/:id/pdf', authorize('letter:read'), exportLimiter, letterController.getPdf);
router.post('/generate', authorize('letter:create'), letterController.generate);
router.put('/:id/revoke', authorize('letter:revoke'), letterController.revoke);

module.exports = router;
