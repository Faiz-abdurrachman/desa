const express = require('express');
const { login } = require('../controllers/authController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);

router.get(
  '/admin-only',
  authenticateToken,
  authorizeRoles('admin'),
  (req, res) => {
    return res.json({ message: 'Admin route accessed', user: req.user });
  }
);

router.get(
  '/admin-staff',
  authenticateToken,
  authorizeRoles('admin', 'staff'),
  (req, res) => {
    return res.json({ message: 'Admin/Staff route accessed', user: req.user });
  }
);

module.exports = router;
