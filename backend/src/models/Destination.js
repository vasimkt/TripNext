const mongoose = require('mongoose');

const placeItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, default: 'Landmark' },
  },
  { _id: false }
);

const hiddenSpotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    whyGo: { type: String, default: 'Off-the-beaten-path local gem' },
  },
  { _id: false }
);

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination city/place name is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    continent: {
      type: String,
      trim: true,
      default: 'Europe',
    },
    category: {
      type: String,
      required: [true, 'Destination category is required'],
      trim: true,
    },
    rating: {
      type: Number,
      default: 4.7,
      min: 0,
      max: 5,
    },
    popularityScore: {
      type: Number,
      default: 90,
    },
    averageDailyBudget: {
      type: Number,
      default: 150,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    imageUrl: {
      type: String,
      required: [true, 'Destination image URL is required'],
    },
    summary: {
      type: String,
      required: [true, 'Destination summary is required'],
    },
    description: {
      type: String,
      default: '',
    },
    bestTimeToVisit: {
      type: String,
      default: 'April to October',
    },
    peakMonths: {
      type: [String],
      default: [],
    },
    weatherInfo: {
      climate: { type: String, default: 'Temperate' },
      avgTempSummer: { type: String, default: '24°C - 30°C' },
      avgTempWinter: { type: String, default: '6°C - 14°C' },
      packingTip: { type: String, default: 'Pack comfortable walking shoes and layered clothing.' },
    },
    popularPlaces: {
      type: [placeItemSchema],
      default: [],
    },
    hiddenSpots: {
      type: [hiddenSpotSchema],
      default: [],
    },
    travelTypes: {
      type: [String],
      default: ['family-friendly', 'solo', 'honeymoon'],
    },
    interests: {
      type: [String],
      default: ['Culture', 'Food', 'Sightseeing'],
    },
    coordinates: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    isPopular: {
      type: Boolean,
      default: true,
    },
    isRecommended: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Destination', destinationSchema);
