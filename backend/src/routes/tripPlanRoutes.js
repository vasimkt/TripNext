const express = require('express');
const {
  generateAiTripPlan,
  saveTripPlan,
  getMyTripPlans,
  getTripPlanById,
  updateTripPlan,
  deleteTripPlan,
} = require('../controllers/tripPlanController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/generate', optionalAuth, generateAiTripPlan);
router.get('/my', protect, getMyTripPlans);
router.post('/', protect, saveTripPlan);
router.get('/:id', protect, getTripPlanById);
router.put('/:id', protect, updateTripPlan);
router.delete('/:id', protect, deleteTripPlan);

module.exports = router;
