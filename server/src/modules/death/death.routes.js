'use strict';

const express = require('express');
const deathController = require('./death.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize('death:read'), deathController.list);
router.get('/:id', authorize('death:read'), deathController.getById);
router.post('/', authorize('death:create'), deathController.register);

module.exports = router;
