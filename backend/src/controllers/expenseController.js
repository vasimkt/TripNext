const Expense = require('../models/Expense');
const TripPlan = require('../models/TripPlan');

const CATEGORIES = ['Transportation', 'Food', 'Hotel', 'Activity', 'Other'];
const CATEGORY_KEYS = {
  Transportation: 'transportation',
  Food: 'food',
  Hotel: 'hotel',
  Activity: 'activity',
  Other: 'other',
};

/**
 * @desc    Get user's expenses, date-wise history, budget vs actual summary, and warnings
 * @route   GET /api/expenses
 * @access  Private
 */
async function getExpensesAndSummary(req, res, next) {
  try {
    const { tripPlanId, category, startDate, endDate, plannedBudget } = req.query;

    const filter = { user: req.user._id };
    if (tripPlanId) filter.tripPlan = tripPlanId;
    if (category && category !== 'All') filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();

    // Calculate actual spending across all matching (or trip-specific) expenses
    const summaryFilter = { user: req.user._id };
    if (tripPlanId) summaryFilter.tripPlan = tripPlanId;
    const allForSummary = await Expense.find(summaryFilter).sort({ date: 1 }).lean();

    let linkedTrip = null;
    if (tripPlanId) {
      linkedTrip = await TripPlan.findOne({ _id: tripPlanId, user: req.user._id }).lean();
    } else {
      linkedTrip = await TripPlan.findOne({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    }

    const totalBudget = plannedBudget
      ? Number(plannedBudget)
      : linkedTrip?.totalBudget || 2000;

    const plannedBreakdown = linkedTrip?.budgetBreakdown || {
      transportation: Math.round(totalBudget * 0.28),
      hotel: Math.round(totalBudget * 0.34),
      food: Math.round(totalBudget * 0.18),
      activity: Math.round(totalBudget * 0.13),
      other: Math.round(totalBudget * 0.07),
    };

    const actualByCategory = {
      Transportation: 0,
      Food: 0,
      Hotel: 0,
      Activity: 0,
      Other: 0,
    };

    const dailyMap = new Map();

    for (const item of allForSummary) {
      if (actualByCategory[item.category] !== undefined) {
        actualByCategory[item.category] += item.amount;
      }
      const dateKey = new Date(item.date).toISOString().split('T')[0];
      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, { date: dateKey, total: 0, count: 0, items: [] });
      }
      const dayEntry = dailyMap.get(dateKey);
      dayEntry.total += item.amount;
      dayEntry.count += 1;
      dayEntry.items.push(item);
    }

    const totalSpent = Object.values(actualByCategory).reduce((sum, v) => sum + v, 0);
    const remainingBalance = totalBudget - totalSpent;
    const percentUsed = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

    // Generate budget warning notifications
    const warnings = [];
    if (totalBudget > 0 && totalSpent > totalBudget) {
      warnings.push({
        level: 'danger',
        scope: 'Overall Budget',
        message: `Total spending ($${totalSpent.toLocaleString()}) exceeded your $${totalBudget.toLocaleString()} trip budget by $${Math.abs(remainingBalance).toLocaleString()}!`,
      });
    } else if (totalBudget > 0 && percentUsed >= 80) {
      warnings.push({
        level: 'warning',
        scope: 'Overall Budget',
        message: `Heads up: You have used ${percentUsed}% of your $${totalBudget.toLocaleString()} budget ($${remainingBalance.toLocaleString()} remaining).`,
      });
    }

    for (const cat of CATEGORIES) {
      const planned = plannedBreakdown[CATEGORY_KEYS[cat]] || 0;
      const actual = actualByCategory[cat] || 0;
      if (planned > 0 && actual > planned) {
        warnings.push({
          level: 'danger',
          scope: cat,
          message: `${cat} spending ($${actual.toLocaleString()}) exceeded its planned allocation ($${planned.toLocaleString()}).`,
        });
      } else if (planned > 0 && actual >= planned * 0.85) {
        warnings.push({
          level: 'warning',
          scope: cat,
          message: `${cat} spending is at ${Math.round((actual / planned) * 100)}% of its planned $${planned.toLocaleString()} limit.`,
        });
      }
    }

    const categoryComparison = CATEGORIES.map((cat) => {
      const planned = plannedBreakdown[CATEGORY_KEYS[cat]] || 0;
      const actual = actualByCategory[cat] || 0;
      return {
        category: cat,
        planned,
        actual,
        remaining: planned - actual,
        percentUsed: planned > 0 ? Math.round((actual / planned) * 100) : 0,
      };
    });

    const dailyHistory = Array.from(dailyMap.values()).sort((a, b) => b.date.localeCompare(a.date));

    res.json({
      success: true,
      count: expenses.length,
      data: {
        expenses,
        summary: {
          linkedTripId: linkedTrip?._id || null,
          linkedTripTitle: linkedTrip?.title || 'General Trip Budget',
          totalBudget,
          totalSpent,
          remainingBalance,
          percentUsed,
          categoryComparison,
          dailyHistory,
          warnings,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Add a new daily travel expense
 * @route   POST /api/expenses
 * @access  Private
 */
async function createExpense(req, res, next) {
  try {
    const { title, category, amount, date, tripPlan, tripName, paymentMethod, notes } = req.body;
    if (!title || !category || amount === undefined) {
      res.status(400);
      throw new Error('Expense title, category, and amount are required');
    }

    const expense = await Expense.create({
      user: req.user._id,
      tripPlan: tripPlan || undefined,
      tripName: tripName || 'Active Trip Budget',
      title,
      category,
      amount: Number(amount),
      date: date || new Date(),
      paymentMethod: paymentMethod || 'Card',
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      message: 'Expense added successfully',
      data: { expense },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update an existing expense
 * @route   PUT /api/expenses/:id
 * @access  Private
 */
async function updateExpense(req, res, next) {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      res.status(404);
      throw new Error('Expense record not found');
    }

    if (String(expense.user) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to edit this expense');
    }

    const allowed = ['title', 'category', 'amount', 'date', 'paymentMethod', 'notes', 'tripPlan', 'tripName'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        expense[key] = key === 'amount' ? Number(req.body[key]) : req.body[key];
      }
    }

    await expense.save();
    res.json({
      success: true,
      message: 'Expense updated successfully',
      data: { expense },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Delete an expense record
 * @route   DELETE /api/expenses/:id
 * @access  Private
 */
async function deleteExpense(req, res, next) {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      res.status(404);
      throw new Error('Expense record not found');
    }

    if (String(expense.user) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to delete this expense');
    }

    await expense.deleteOne();
    res.json({
      success: true,
      message: 'Expense deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getExpensesAndSummary,
  createExpense,
  updateExpense,
  deleteExpense,
};
