const User = require('../models/User');
const Agency = require('../models/Agency');
const { generateToken } = require('../middleware/authMiddleware');

/**
 * @desc    Register a new user (or travel agency account)
 * @route   POST /api/auth/register
 * @access  Public
 */
async function register(req, res, next) {
  try {
    const { name, email, password, role = 'user', phone = '', city = '', agencyDetails } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const normalizedRole = role === 'agency' ? 'agency' : 'user';
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409);
      throw new Error('An account with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: normalizedRole,
      phone,
      city,
    });

    let agency = null;
    if (normalizedRole === 'agency') {
      agency = await Agency.create({
        ownerUser: user._id,
        name: agencyDetails?.name || `${name} Travels`,
        tagline: agencyDetails?.tagline || 'Personalized Packages & Guided Journeys',
        description:
          agencyDetails?.description ||
          'Verified travel agency partner on TripNext offering situation-tailored tour packages.',
        contactEmail: email,
        contactPhone: phone,
        headquarters: agencyDetails?.headquarters || city || 'Global Hub',
        specialties: agencyDetails?.specialties || ['Family-Friendly', 'Curated Tours'],
        status: 'approved',
        isVerified: true,
      });
    }

    const token = generateToken(user._id);
    const safeUser = await User.findById(user._id).select('-password');

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: {
        token,
        user: safeUser,
        agency,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Authenticate user & get JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Email and password are required');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('This account has been deactivated. Contact TripNext support.');
    }

    const agency = user.role === 'agency' ? await Agency.findOne({ ownerUser: user._id }) : null;
    const token = generateToken(user._id);
    const safeUser = await User.findById(user._id).select('-password');

    res.json({
      success: true,
      message: 'Signed in successfully',
      data: {
        token,
        user: safeUser,
        agency,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Logout user (stateless JWT acknowledgement)
 * @route   POST /api/auth/logout
 * @access  Public
 */
function logout(_req, res) {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
}

/**
 * @desc    Get current logged-in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('-password').populate('savedTripPlans');
    const agency = user.role === 'agency' ? await Agency.findOne({ ownerUser: user._id }) : null;

    res.json({
      success: true,
      data: {
        user,
        agency,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update logged-in user profile & travel preferences
 * @route   PUT /api/auth/profile
 * @access  Private
 */
async function updateProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, phone, city, bio, preferences, password } = req.body;
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (city !== undefined) user.city = city;
    if (bio !== undefined) user.bio = bio;
    if (preferences) {
      user.preferences = {
        ...user.preferences.toObject(),
        ...preferences,
      };
    }
    if (password && password.length >= 6) {
      user.password = password;
    }

    await user.save();
    const updatedUser = await User.findById(user._id).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: updatedUser },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, logout, getMe, updateProfile };
