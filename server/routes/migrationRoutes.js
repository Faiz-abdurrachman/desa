const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const { createMigration } = require('../controllers/migrationController');

const router = express.Router();

router.use(authenticateToken);

router.post('/', createMigration);

module.exports = router;
