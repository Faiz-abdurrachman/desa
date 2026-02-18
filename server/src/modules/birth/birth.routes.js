'use strict';

const express = require('express');
const birthController = require('./birth.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize('birth:read'), birthController.list);
router.get('/:id', authorize('birth:read'), birthController.getById);
router.post('/', authorize('birth:create'), birthController.register);

module.exports = router;
