const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const { createBirth } = require('../controllers/birthController');

const router = express.Router();

router.use(authenticateToken);

router.post('/', createBirth);

module.exports = router;
