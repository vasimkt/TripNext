const Agency = require('../models/Agency');
const Package = require('../models/Package');
const User = require('../models/User');

/**
 * @desc    Get all approved travel agencies with package counts
 * @route   GET /api/agencies
 * @access  Public
 */
async function getAgencies(_req, res, next) {
  try {
    const agencies = await Agency.find({ status: 'approved' }).sort({ rating: -1 }).lean();
    const pkgCounts = await Package.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$agency', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(pkgCounts.map((item) => [String(item._id), item.count]));

    const enriched = agencies.map((a) => ({
      ...a,
      packageCount: countMap.get(String(a._id)) || 0,
    }));

    res.json({
      success: true,
      count: enriched.length,
      data: { agencies: enriched },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get logged-in agency owner's agency & packages
 * @route   GET /api/agencies/my
 * @access  Private (Agency / Admin)
 */
async function getMyAgency(req, res, next) {
  try {
    const agency = await Agency.findOne({ ownerUser: req.user._id }).lean();
    if (!agency) {
      return res.json({
        success: true,
        data: { agency: null, packages: [] },
      });
    }

    const packages = await Package.find({ agency: agency._id }).sort({ createdAt: -1 }).lean();
    return res.json({
      success: true,
      data: { agency, packages },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @desc    Create or register an agency profile for current user
 * @route   POST /api/agencies
 * @access  Private
 */
async function createAgency(req, res, next) {
  try {
    const existing = await Agency.findOne({ ownerUser: req.user._id });
    if (existing) {
      res.status(409);
      throw new Error('You already have a registered agency profile');
    }

    const { name, tagline, description, contactEmail, contactPhone, website, headquarters, operatingRegions, specialties } =
      req.body;

    if (!name || !description || !headquarters) {
      res.status(400);
      throw new Error('Agency name, description, and headquarters are required');
    }

    const agency = await Agency.create({
      ownerUser: req.user._id,
      name,
      tagline,
      description,
      contactEmail: contactEmail || req.user.email,
      contactPhone: contactPhone || req.user.phone,
      website,
      headquarters,
      operatingRegions: operatingRegions || [],
      specialties: specialties || [],
      status: 'approved',
      isVerified: true,
    });

    if (req.user.role === 'user') {
      await User.findByIdAndUpdate(req.user._id, { role: 'agency' });
    }

    res.status(201).json({
      success: true,
      message: 'Travel agency profile created',
      data: { agency },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update agency profile
 * @route   PUT /api/agencies/:id
 * @access  Private (Owner or Admin)
 */
async function updateAgency(req, res, next) {
  try {
    const agency = await Agency.findById(req.params.id);
    if (!agency) {
      res.status(404);
      throw new Error('Agency not found');
    }

    if (String(agency.ownerUser) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to edit this agency');
    }

    const allowed = [
      'name',
      'tagline',
      'description',
      'contactEmail',
      'contactPhone',
      'website',
      'headquarters',
      'operatingRegions',
      'specialties',
    ];
    for (const field of allowed) {
      if (req.body[field] !== undefined) agency[field] = req.body[field];
    }

    await agency.save();
    res.json({
      success: true,
      message: 'Agency updated successfully',
      data: { agency },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getAgencies, getMyAgency, createAgency, updateAgency };
