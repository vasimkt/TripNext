const User = require('../models/User');
const Agency = require('../models/Agency');
const Package = require('../models/Package');
const Destination = require('../models/Destination');
const Category = require('../models/Category');
const TripPlan = require('../models/TripPlan');
const Expense = require('../models/Expense');
const ContactMessage = require('../models/ContactMessage');

/**
 * @desc    Admin analytics & website reports dashboard
 * @route   GET /api/admin/analytics
 * @access  Private (Admin)
 */
async function getAnalytics(_req, res, next) {
  try {
    const [
      totalUsers,
      totalAgencies,
      totalPackages,
      totalDestinations,
      totalCategories,
      totalTripPlans,
      expenseStats,
      categoryBreakdown,
      packagesByCategory,
      recentTrips,
      recentContacts,
    ] = await Promise.all([
      User.countDocuments(),
      Agency.countDocuments(),
      Package.countDocuments(),
      Destination.countDocuments(),
      Category.countDocuments(),
      TripPlan.countDocuments(),
      Expense.aggregate([
        {
          $group: {
            _id: null,
            totalVolume: { $sum: '$amount' },
            count: { $sum: 1 },
            avgExpense: { $avg: '$amount' },
          },
        },
      ]),
      Expense.aggregate([
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
      Package.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$pricePerPerson' } } },
        { $sort: { count: -1 } },
      ]),
      TripPlan.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const exp = expenseStats[0] || { totalVolume: 0, count: 0, avgExpense: 0 };

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalAgencies,
          totalPackages,
          totalDestinations,
          totalCategories,
          totalTripPlans,
          totalExpensesTracked: Math.round(exp.totalVolume || 0),
          expenseEntriesCount: exp.count || 0,
        },
        reports: {
          expenseByCategory: categoryBreakdown,
          packagesByCategory,
          recentTrips,
          recentContacts,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    List all users
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
async function getAllUsers(_req, res, next) {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: users.length, data: { users } });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update user role or active status
 * @route   PATCH /api/admin/users/:id
 * @access  Private (Admin)
 */
async function updateUserStatus(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (req.body.role) user.role = req.body.role;
    if (req.body.isActive !== undefined) user.isActive = Boolean(req.body.isActive);
    await user.save();

    res.json({
      success: true,
      message: 'User updated',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    List all agencies (including pending/suspended)
 * @route   GET /api/admin/agencies
 * @access  Private (Admin)
 */
async function getAllAgencies(_req, res, next) {
  try {
    const agencies = await Agency.find()
      .populate('ownerUser', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, count: agencies.length, data: { agencies } });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Verify or change agency status
 * @route   PATCH /api/admin/agencies/:id
 * @access  Private (Admin)
 */
async function updateAgencyStatus(req, res, next) {
  try {
    const agency = await Agency.findById(req.params.id);
    if (!agency) {
      res.status(404);
      throw new Error('Agency not found');
    }
    if (req.body.status) agency.status = req.body.status;
    if (req.body.isVerified !== undefined) agency.isVerified = Boolean(req.body.isVerified);
    await agency.save();

    res.json({
      success: true,
      message: 'Agency status updated',
      data: { agency },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    View all user trip plans across the portal
 * @route   GET /api/admin/trips
 * @access  Private (Admin)
 */
async function getAllTripPlans(_req, res, next) {
  try {
    const tripPlans = await TripPlan.find()
      .populate('user', 'name email city')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, count: tripPlans.length, data: { tripPlans } });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Monitor all user expenses across the portal
 * @route   GET /api/admin/expenses
 * @access  Private (Admin)
 */
async function getAllExpenses(_req, res, next) {
  try {
    const expenses = await Expense.find()
      .populate('user', 'name email')
      .populate('tripPlan', 'title destination totalBudget')
      .sort({ date: -1 })
      .lean();
    res.json({ success: true, count: expenses.length, data: { expenses } });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Create destination (Admin)
 * @route   POST /api/admin/destinations
 * @access  Private (Admin)
 */
async function createDestination(req, res, next) {
  try {
    const destination = await Destination.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Destination added successfully',
      data: { destination },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update destination or recommendation flags (Admin)
 * @route   PUT /api/admin/destinations/:id
 * @access  Private (Admin)
 */
async function updateDestination(req, res, next) {
  try {
    const destination = await Destination.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!destination) {
      res.status(404);
      throw new Error('Destination not found');
    }
    res.json({
      success: true,
      message: 'Destination updated',
      data: { destination },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Delete destination (Admin)
 * @route   DELETE /api/admin/destinations/:id
 * @access  Private (Admin)
 */
async function deleteDestination(req, res, next) {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      res.status(404);
      throw new Error('Destination not found');
    }
    await destination.deleteOne();
    res.json({
      success: true,
      message: 'Destination deleted',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Create destination category (Admin)
 * @route   POST /api/admin/categories
 * @access  Private (Admin)
 */
async function createCategory(req, res, next) {
  try {
    const { name, icon = 'Compass', description = '' } = req.body;
    if (!name) {
      res.status(400);
      throw new Error('Category name is required');
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const category = await Category.create({ name, slug, icon, description });
    res.status(201).json({
      success: true,
      message: 'Category added',
      data: { category },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update destination category (Admin)
 * @route   PUT /api/admin/categories/:id
 * @access  Private (Admin)
 */
async function updateCategory(req, res, next) {
  try {
    const updates = { ...req.body };
    if (updates.name) {
      updates.slug = updates.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    const category = await Category.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }
    res.json({
      success: true,
      message: 'Category updated',
      data: { category },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Delete destination category (Admin)
 * @route   DELETE /api/admin/categories/:id
 * @access  Private (Admin)
 */
async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }
    await category.deleteOne();
    res.json({
      success: true,
      message: 'Category deleted',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Submit Contact Us inquiry (Public)
 * @route   POST /api/contact
 * @access  Public
 */
async function submitContactMessage(req, res, next) {
  try {
    const { name, email, subject, inquiryType, message } = req.body;
    if (!name || !email || !subject || !message) {
      res.status(400);
      throw new Error('Name, email, subject, and message are required');
    }
    const saved = await ContactMessage.create({ name, email, subject, inquiryType, message });
    res.status(201).json({
      success: true,
      message: 'Thank you for contacting TripNext! Our travel concierge will respond shortly.',
      data: { contact: saved },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAnalytics,
  getAllUsers,
  updateUserStatus,
  getAllAgencies,
  updateAgencyStatus,
  getAllTripPlans,
  getAllExpenses,
  createDestination,
  updateDestination,
  deleteDestination,
  createCategory,
  updateCategory,
  deleteCategory,
  submitContactMessage,
};
