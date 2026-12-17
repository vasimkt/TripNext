const mongoose = require('mongoose');

const scheduleItemSchema = new mongoose.Schema(
  {
    time: String,
    activity: String,
    place: String,
    travelTime: String,
    notes: String,
    estimatedCost: { type: Number, default: 0 },
  },
  { _id: false }
);

const dayPlanSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    theme: { type: String, required: true },
    schedule: { type: [scheduleItemSchema], default: [] },
    placesToVisit: { type: [String], default: [] },
    mealsSuggestion: { type: String, default: '' },
  },
  { _id: false }
);

const tripPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Trip title is required'],
      trim: true,
    },
    startingLocation: {
      type: String,
      required: [true, 'Starting location is required'],
      trim: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    destinationRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
    },
    travelDate: {
      type: Date,
      required: [true, 'Travel date is required'],
    },
    days: {
      type: Number,
      required: [true, 'Number of days is required'],
      min: 1,
      max: 30,
    },
    travellers: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    totalBudget: {
      type: Number,
      required: [true, 'Total budget is required'],
      min: 0,
    },
    interestType: {
      type: String,
      default: 'Culture & Sightseeing',
    },
    travelType: {
      type: String,
      default: 'family-friendly',
    },
    specialConditions: {
      type: [String],
      default: [],
    },
    aiSource: {
      type: String,
      default: 'gemini-ai',
    },
    overview: {
      type: String,
      default: '',
    },
    routeSuggestions: {
      distanceText: { type: String, default: '' },
      estimatedTravelTime: { type: String, default: '' },
      recommendedMode: { type: String, default: 'Flight + Local Transit' },
      waypoints: [
        {
          name: String,
          lat: Number,
          lng: Number,
          travelMinutesFromPrev: Number,
        },
      ],
      mapsProvider: { type: String, default: 'google-maps' },
      mapsEmbedQuery: { type: String, default: '' },
    },
    dayWisePlan: {
      type: [dayPlanSchema],
      default: [],
    },
    budgetBreakdown: {
      transportation: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      hotel: { type: Number, default: 0 },
      activity: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    estimatedTotalCost: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['planned', 'ongoing', 'completed', 'saved'],
      default: 'saved',
    },
    isSaved: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TripPlan', tripPlanSchema);
