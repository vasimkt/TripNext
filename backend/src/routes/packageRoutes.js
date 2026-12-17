const express = require('express');
const {
  getPackages,
  matchPackages,
  comparePackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
} = require('../controllers/packageController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/match', matchPackages);
router.post('/match', matchPackages);
router.get('/compare', comparePackages);
router.post('/compare', comparePackages);

router.get('/', getPackages);
router.get('/:id', getPackageById);
router.post('/', protect, authorize('agency', 'admin'), createPackage);
router.put('/:id', protect, authorize('agency', 'admin'), updatePackage);
router.delete('/:id', protect, authorize('agency', 'admin'), deletePackage);

module.exports = router;
