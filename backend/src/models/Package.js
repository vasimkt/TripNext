const mongoose = require('mongoose');

const itineraryHighlightSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    summary: { type: String, required: true },
  },
  { _id: false }
);

const packageSchema = new mongoose.Schema(
  {
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      required: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
    },
    title: {
      type: String,
      required: [true, 'Package title is required'],
      trim: true,
    },
    destinationName: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      default: 'Cities',
    },
    startingLocations: {
      type: [String],
      default: ['Anywhere'],
    },
    pricePerPerson: {
      type: Number,
      required: [true, 'Price per person is required'],
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    durationDays: {
      type: Number,
      required: [true, 'Duration in days is required'],
      min: 1,
    },
    durationNights: {
      type: Number,
      default: 1,
      min: 0,
    },
    groupSize: {
      min: { type: Number, default: 1 },
      max: { type: Number, default: 15 },
    },
    travelTypes: {
      type: [String],
      default: ['family-friendly'],
    },
    interests: {
      type: [String],
      default: ['Sightseeing'],
    },
    accessibilityFeatures: {
      type: [String],
      default: [],
    },
    suitableSeasons: {
      type: [String],
      default: ['All-Year'],
    },
    suitableMonths: {
      type: [String],
      default: [],
    },
    weatherSuitability: {
      type: String,
      default: 'Pleasant temperate travel conditions',
    },
    paceLevel: {
      type: String,
      enum: ['relaxed', 'moderate', 'active'],
      default: 'moderate',
    },
    inclusions: {
      type: [String],
      default: [],
    },
    exclusions: {
      type: [String],
      default: [],
    },
    itineraryHighlights: {
      type: [itineraryHighlightSchema],
      default: [],
    },
    availability: {
      status: {
        type: String,
        enum: ['Available', 'Limited Slots', 'Sold Out'],
        default: 'Available',
      },
      seatsLeft: { type: Number, default: 12 },
      nextDepartureDate: { type: Date },
    },
    rating: {
      type: Number,
      default: 4.7,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 18,
    },
    imageUrl: {
      type: String,
      default: '/images/dest-paris.jpg',
    },
    summary: {
      type: String,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema);
