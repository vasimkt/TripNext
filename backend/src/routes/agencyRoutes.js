const express = require('express');
const {
  getAgencies,
  getMyAgency,
  createAgency,
  updateAgency,
} = require('../controllers/agencyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getAgencies);
router.get('/my', protect, getMyAgency);
router.post('/', protect, createAgency);
router.put('/:id', protect, updateAgency);

module.exports = router;
