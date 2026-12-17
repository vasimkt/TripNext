const TripPlan = require('../models/TripPlan');
const User = require('../models/User');
const Destination = require('../models/Destination');
const { generateTripItinerary } = require('../services/geminiService');
const { getRouteAndPlaces } = require('../services/mapsService');

/**
 * @desc    Generate AI day-wise trip plan + Google Maps route suggestions
 * @route   POST /api/trips/generate
 * @access  Public (auto-saves if user is authenticated and save=true)
 */
async function generateAiTripPlan(req, res, next) {
  try {
    const {
      startingLocation,
      destination,
      travelDate,
      days = 4,
      travellers = 2,
      totalBudget = 2000,
      interestType = 'Culture & Sightseeing',
      travelType = 'family-friendly',
      specialConditions = [],
      save = false,
    } = req.body;

    if (!startingLocation || !destination) {
      res.status(400);
      throw new Error('Starting location and destination are required');
    }

    const effectiveDate = travelDate || new Date().toISOString().split('T')[0];

    const routeSuggestions = await getRouteAndPlaces({
      origin: startingLocation,
      destination,
    });

    const generated = await generateTripItinerary({
      startingLocation,
      destination,
      travelDate: effectiveDate,
      days,
      travellers,
      totalBudget,
      interestType,
      travelType,
      specialConditions,
      routeInfo: routeSuggestions,
    });

    const destDoc = await Destination.findOne({
      $or: [
        { name: { $regex: destination, $options: 'i' } },
        { country: { $regex: destination, $options: 'i' } },
      ],
    }).lean();

    const draftPlan = {
      title: generated.title,
      startingLocation,
      destination,
      destinationRef: destDoc?._id || undefined,
      travelDate: effectiveDate,
      days: Number(days),
      travellers: Number(travellers),
      totalBudget: Number(totalBudget),
      interestType,
      travelType,
      specialConditions,
      aiSource: generated.aiSource,
      overview: generated.overview,
      routeSuggestions,
      dayWisePlan: generated.dayWisePlan,
      budgetBreakdown: generated.budgetBreakdown,
      estimatedTotalCost: generated.estimatedTotalCost,
      status: 'saved',
      isSaved: Boolean(save && req.user),
    };

    let savedPlan = null;
    if (save && req.user) {
      savedPlan = await TripPlan.create({
        ...draftPlan,
        user: req.user._id,
        isSaved: true,
      });
      await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { savedTripPlans: savedPlan._id },
      });
    }

    res.status(200).json({
      success: true,
      message: savedPlan ? 'AI trip plan generated and saved' : 'AI trip plan generated',
      data: {
        tripPlan: savedPlan || draftPlan,
        saved: Boolean(savedPlan),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Save a trip plan to user's account
 * @route   POST /api/trips
 * @access  Private
 */
async function saveTripPlan(req, res, next) {
  try {
    const tripPlan = await TripPlan.create({
      ...req.body,
      user: req.user._id,
      isSaved: true,
    });

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { savedTripPlans: tripPlan._id },
    });

    res.status(201).json({
      success: true,
      message: 'Trip plan saved to your profile',
      data: { tripPlan },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get logged-in user's saved & previous trip plans
 * @route   GET /api/trips/my
 * @access  Private
 */
async function getMyTripPlans(req, res, next) {
  try {
    const tripPlans = await TripPlan.find({ user: req.user._id })
      .populate('destinationRef', 'name country imageUrl rating')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: tripPlans.length,
      data: { tripPlans },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get a single trip plan by ID
 * @route   GET /api/trips/:id
 * @access  Private
 */
async function getTripPlanById(req, res, next) {
  try {
    const tripPlan = await TripPlan.findById(req.params.id).populate('destinationRef').lean();
    if (!tripPlan) {
      res.status(404);
      throw new Error('Trip plan not found');
    }

    if (String(tripPlan.user) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this trip plan');
    }

    res.json({
      success: true,
      data: { tripPlan },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update a trip plan (status, budget breakdown, or itinerary notes)
 * @route   PUT /api/trips/:id
 * @access  Private
 */
async function updateTripPlan(req, res, next) {
  try {
    const tripPlan = await TripPlan.findById(req.params.id);
    if (!tripPlan) {
      res.status(404);
      throw new Error('Trip plan not found');
    }

    if (String(tripPlan.user) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this trip plan');
    }

    const { title, status, totalBudget, budgetBreakdown } = req.body;
    if (title !== undefined) tripPlan.title = title;
    if (status !== undefined) tripPlan.status = status;
    if (totalBudget !== undefined) tripPlan.totalBudget = Number(totalBudget);
    if (budgetBreakdown) {
      tripPlan.budgetBreakdown = {
        ...tripPlan.budgetBreakdown.toObject(),
        ...budgetBreakdown,
      };
      const b = tripPlan.budgetBreakdown;
      tripPlan.estimatedTotalCost =
        (Number(b.transportation) || 0) +
        (Number(b.food) || 0) +
        (Number(b.hotel) || 0) +
        (Number(b.activity) || 0) +
        (Number(b.other) || 0);
    }

    await tripPlan.save();
    res.json({
      success: true,
      message: 'Trip plan updated',
      data: { tripPlan },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Delete a saved trip plan
 * @route   DELETE /api/trips/:id
 * @access  Private
 */
async function deleteTripPlan(req, res, next) {
  try {
    const tripPlan = await TripPlan.findById(req.params.id);
    if (!tripPlan) {
      res.status(404);
      throw new Error('Trip plan not found');
    }

    if (String(tripPlan.user) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to delete this trip plan');
    }

    await tripPlan.deleteOne();
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { savedTripPlans: tripPlan._id },
    });

    res.json({
      success: true,
      message: 'Trip plan removed',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  generateAiTripPlan,
  saveTripPlan,
  getMyTripPlans,
  getTripPlanById,
  updateTripPlan,
  deleteTripPlan,
};
