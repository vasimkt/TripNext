const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'agency', 'admin'],
      default: 'user',
    },
    phone: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, maxlength: 400, default: '' },
    avatar: { type: String, default: '' },
    preferences: {
      defaultTravelType: {
        type: String,
        enum: [
          'family-friendly',
          'solo',
          'senior-friendly',
          'honeymoon',
          'adventure',
          'budget',
          'luxury',
        ],
        default: 'family-friendly',
      },
      budgetTier: {
        type: String,
        enum: ['budget', 'moderate', 'luxury'],
        default: 'moderate',
      },
      interests: [{ type: String }],
      accessibilityNeeds: [{ type: String }],
    },
    savedTripPlans: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TripPlan',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
