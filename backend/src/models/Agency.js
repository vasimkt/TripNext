const mongoose = require('mongoose');

const agencySchema = new mongoose.Schema(
  {
    ownerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Agency name is required'],
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
      default: 'Curated Experiences Around the Globe',
    },
    description: {
      type: String,
      required: [true, 'Agency description is required'],
    },
    contactEmail: {
      type: String,
      required: [true, 'Agency contact email is required'],
      lowercase: true,
      trim: true,
    },
    contactPhone: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    headquarters: {
      type: String,
      required: [true, 'Headquarters city/country is required'],
      trim: true,
    },
    operatingRegions: [{ type: String }],
    specialties: [{ type: String }],
    rating: {
      type: Number,
      default: 4.7,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 15,
    },
    yearsInBusiness: {
      type: Number,
      default: 5,
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'suspended'],
      default: 'approved',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Agency', agencySchema);
