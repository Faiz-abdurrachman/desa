const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const { getDashboard } = require('../controllers/dashboardController');

const router = express.Router();

router.use(authenticateToken);

router.get('/', getDashboard);

module.exports = router;
