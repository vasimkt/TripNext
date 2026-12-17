const Package = require('../models/Package');
const Agency = require('../models/Agency');
const Destination = require('../models/Destination');
const { scoreAndMatchPackages } = require('../services/packageMatcherService');

/**
 * @desc    List all active tour packages with optional simple filters
 * @route   GET /api/packages
 * @access  Public
 */
async function getPackages(req, res, next) {
  try {
    const { category, destination, maxPrice, travelType, agencyId, sort = 'popular' } = req.query;

    const filter = { isActive: true };
    if (category && category !== 'All') filter.category = { $regex: `^${category}$`, $options: 'i' };
    if (agencyId) filter.agency = agencyId;
    if (maxPrice) filter.pricePerPerson = { $lte: Number(maxPrice) };
    if (travelType) filter.travelTypes = { $in: [travelType] };
    if (destination) {
      filter.$or = [
        { destinationName: { $regex: destination, $options: 'i' } },
        { country: { $regex: destination, $options: 'i' } },
        { title: { $regex: destination, $options: 'i' } },
      ];
    }

    let sortObj = { isFeatured: -1, rating: -1 };
    if (sort === 'price_asc') sortObj = { pricePerPerson: 1 };
    else if (sort === 'price_desc') sortObj = { pricePerPerson: -1 };
    else if (sort === 'rating') sortObj = { rating: -1 };

    const packages = await Package.find(filter)
      .populate('agency', 'name tagline rating reviewsCount isVerified headquarters specialties')
      .sort(sortObj)
      .lean();

    res.json({
      success: true,
      count: packages.length,
      data: { packages },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Smart Situation-Based Matching for agency tour packages
 * @route   POST /api/packages/match
 * @access  Public
 */
async function matchPackages(req, res, next) {
  try {
    const criteria = req.method === 'GET' ? req.query : req.body;
    const allPackages = await Package.find({ isActive: true })
      .populate('agency', 'name tagline rating reviewsCount isVerified headquarters specialties')
      .lean();

    const matchedPackages = scoreAndMatchPackages(allPackages, criteria);

    res.json({
      success: true,
      count: matchedPackages.length,
      data: {
        criteria,
        packages: matchedPackages,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Side-by-side comparison of 2-4 selected tour packages
 * @route   POST /api/packages/compare (also supports GET ?ids=id1,id2)
 * @access  Public
 */
async function comparePackages(req, res, next) {
  try {
    const rawIds = req.body?.packageIds || (req.query.ids ? req.query.ids.split(',') : []);
    const packageIds = rawIds.map((id) => String(id).trim()).filter(Boolean).slice(0, 4);

    if (packageIds.length < 2) {
      res.status(400);
      throw new Error('Select at least 2 packages to compare side-by-side');
    }

    const packages = await Package.find({ _id: { $in: packageIds } })
      .populate('agency', 'name rating reviewsCount isVerified headquarters contactEmail')
      .lean();

    res.json({
      success: true,
      count: packages.length,
      data: {
        packages,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get single package details
 * @route   GET /api/packages/:id
 * @access  Public
 */
async function getPackageById(req, res, next) {
  try {
    const pkg = await Package.findById(req.params.id)
      .populate('agency', 'name tagline description rating reviewsCount isVerified headquarters contactEmail contactPhone')
      .populate('destination', 'name country bestTimeToVisit weatherInfo popularPlaces hiddenSpots')
      .lean();

    if (!pkg) {
      res.status(404);
      throw new Error('Tour package not found');
    }

    res.json({
      success: true,
      data: { package: pkg },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Create a new agency tour package
 * @route   POST /api/packages
 * @access  Private (Agency or Admin)
 */
async function createPackage(req, res, next) {
  try {
    let agencyId = req.body.agency;
    if (req.user.role === 'agency') {
      const agency = await Agency.findOne({ ownerUser: req.user._id });
      if (!agency) {
        res.status(400);
        throw new Error('Please create your agency profile before listing packages');
      }
      agencyId = agency._id;
    }

    if (!agencyId) {
      const firstAgency = await Agency.findOne();
      agencyId = firstAgency?._id;
    }

    const destMatch = await Destination.findOne({
      name: { $regex: `^${req.body.destinationName || ''}$`, $options: 'i' },
    });

    const pkg = await Package.create({
      ...req.body,
      agency: agencyId,
      destination: destMatch?._id || req.body.destination,
      imageUrl: req.body.imageUrl || destMatch?.imageUrl || '/images/dest-paris.png',
    });

    const populated = await Package.findById(pkg._id).populate(
      'agency',
      'name rating isVerified headquarters'
    );

    res.status(201).json({
      success: true,
      message: 'Tour package listed successfully',
      data: { package: populated },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Update a tour package
 * @route   PUT /api/packages/:id
 * @access  Private (Agency owner or Admin)
 */
async function updatePackage(req, res, next) {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      res.status(404);
      throw new Error('Package not found');
    }

    if (req.user.role !== 'admin') {
      const agency = await Agency.findOne({ ownerUser: req.user._id });
      if (!agency || String(pkg.agency) !== String(agency._id)) {
        res.status(403);
        throw new Error('Not authorized to edit this package');
      }
    }

    Object.assign(pkg, req.body);
    await pkg.save();

    const updated = await Package.findById(pkg._id).populate(
      'agency',
      'name rating isVerified headquarters'
    );

    res.json({
      success: true,
      message: 'Package updated successfully',
      data: { package: updated },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Delete a tour package
 * @route   DELETE /api/packages/:id
 * @access  Private (Agency owner or Admin)
 */
async function deletePackage(req, res, next) {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      res.status(404);
      throw new Error('Package not found');
    }

    if (req.user.role !== 'admin') {
      const agency = await Agency.findOne({ ownerUser: req.user._id });
      if (!agency || String(pkg.agency) !== String(agency._id)) {
        res.status(403);
        throw new Error('Not authorized to delete this package');
      }
    }

    await pkg.deleteOne();
    res.json({
      success: true,
      message: 'Package deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPackages,
  matchPackages,
  comparePackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
};
