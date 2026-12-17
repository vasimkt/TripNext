const Destination = require('../models/Destination');
const Category = require('../models/Category');
const Package = require('../models/Package');
const { generateAiDestinationSuggestions } = require('../services/geminiService');

/**
 * @desc    List destinations with search, category filter, and sort
 * @route   GET /api/destinations
 * @access  Public
 */
async function getDestinations(req, res, next) {
  try {
    const { category, search, sort = 'popular', limit, travelType } = req.query;

    const filter = {};
    if (category && category !== 'All') {
      filter.category = { $regex: `^${category}$`, $options: 'i' };
    }
    if (travelType) {
      filter.travelTypes = { $in: [travelType] };
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { country: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    let sortObj = { popularityScore: -1, rating: -1 };
    if (sort === 'rating') sortObj = { rating: -1, popularityScore: -1 };
    else if (sort === 'budget_asc') sortObj = { averageDailyBudget: 1 };
    else if (sort === 'budget_desc') sortObj = { averageDailyBudget: -1 };
    else if (sort === 'name') sortObj = { name: 1 };

    let query = Destination.find(filter).sort(sortObj);
    if (limit) query = query.limit(Number(limit));

    const [destinations, categories] = await Promise.all([
      query.lean(),
      Category.find({ isActive: true }).sort({ name: 1 }).lean(),
    ]);

    res.json({
      success: true,
      count: destinations.length,
      data: {
        destinations,
        categories,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get single destination guide + matching agency packages
 * @route   GET /api/destinations/:id
 * @access  Public
 */
async function getDestinationById(req, res, next) {
  try {
    const destination = await Destination.findById(req.params.id).lean();
    if (!destination) {
      res.status(404);
      throw new Error('Destination not found');
    }

    const packages = await Package.find({
      isActive: true,
      $or: [
        { destination: destination._id },
        { destinationName: { $regex: destination.name, $options: 'i' } },
      ],
    })
      .populate('agency', 'name rating isVerified headquarters')
      .lean();

    res.json({
      success: true,
      data: {
        destination,
        packages,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get destination categories
 * @route   GET /api/destinations/categories
 * @access  Public
 */
async function getCategories(_req, res, next) {
  try {
    const categories = await Category.find({ isActive: true }).sort({ createdAt: 1 }).lean();
    res.json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get AI budget & interest-based destination recommendations
 * @route   GET /api/destinations/recommendations
 * @access  Public
 */
async function getAiRecommendations(req, res, next) {
  try {
    const { budget = 1800, days = 5, interest = 'Beaches', travelType = 'family-friendly' } = req.query;
    const suggestions = await generateAiDestinationSuggestions({
      budget: Number(budget),
      days: Number(days),
      interest,
      travelType,
    });

    res.json({
      success: true,
      data: suggestions,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDestinations,
  getDestinationById,
  getCategories,
  getAiRecommendations,
};
