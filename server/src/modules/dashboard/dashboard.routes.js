'use strict';

const express = require('express');
const dashboardController = require('./dashboard.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const router = express.Router();
router.use(authenticate);

router.get('/summary', authorize('dashboard:view'), dashboardController.getSummary);
router.get('/trends', authorize('dashboard:view'), dashboardController.getTrends);
router.get('/letter-stats', authorize('dashboard:view'), dashboardController.getLetterStats);

module.exports = router;
