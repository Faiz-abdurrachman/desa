const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const {
  getFamilyCards,
  createFamilyCard,
  addFamilyMember,
} = require('../controllers/familyCardController');

const router = express.Router();

router.use(authenticateToken);

router.get('/', getFamilyCards);
router.post('/', createFamilyCard);
router.post('/:id/members', addFamilyMember);

module.exports = router;
