const express = require('express');
const {
  getDestinations,
  getDestinationById,
  getCategories,
  getAiRecommendations,
} = require('../controllers/destinationController');

const router = express.Router();

router.get('/categories', getCategories);
router.get('/recommendations', getAiRecommendations);
router.get('/', getDestinations);
router.get('/:id', getDestinationById);

module.exports = router;
