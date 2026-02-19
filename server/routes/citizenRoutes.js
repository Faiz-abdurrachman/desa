const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const {
  getCitizens,
  createCitizen,
  updateCitizen,
  deleteCitizen,
} = require('../controllers/citizenController');

const router = express.Router();

router.use(authenticateToken);

router.get('/', getCitizens);
router.post('/', createCitizen);
router.put('/:id', updateCitizen);
router.delete('/:id', deleteCitizen);

module.exports = router;
