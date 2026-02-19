const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const { createDeath } = require('../controllers/deathController');

const router = express.Router();

router.use(authenticateToken);

router.post('/', createDeath);

module.exports = router;
