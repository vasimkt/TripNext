const express = require('express');
const {
  getAnalytics,
  getAllUsers,
  updateUserStatus,
  getAllAgencies,
  updateAgencyStatus,
  getAllTripPlans,
  getAllExpenses,
  createDestination,
  updateDestination,
  deleteDestination,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.patch('/users/:id', updateUserStatus);
router.get('/agencies', getAllAgencies);
router.patch('/agencies/:id', updateAgencyStatus);
router.get('/trips', getAllTripPlans);
router.get('/expenses', getAllExpenses);

router.post('/destinations', createDestination);
router.put('/destinations/:id', updateDestination);
router.delete('/destinations/:id', deleteDestination);

router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
