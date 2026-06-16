const LaborProfile = require('../models/LaborProfile');
const User = require('../models/User');

const MARGIN = parseFloat(process.env.PLATFORM_MARGIN || 0.15);

// @route POST /api/labor/profile  (create or update)
exports.upsertProfile = async (req, res) => {
  try {
    const body = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
    const { address, city, state, pincode, aadhaarNumber, panNumber,
            profession, qualifications, experienceYears, skills, bio,
            hourlyRate, dailyRate } = body;

    const files = req.files || {};
    const update = {
      address, city, state, pincode,
      aadhaarNumber, panNumber,
      profession, qualifications,
      experienceYears: parseInt(experienceYears) || 0,
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()) : []),
      bio, hourlyRate: parseFloat(hourlyRate), dailyRate: parseFloat(dailyRate),
      approvalStatus: 'pending',
    };

    if (files.aadhaar?.[0]) update.aadhaarFile = files.aadhaar[0].path;
    if (files.pan?.[0])     update.panFile      = files.pan[0].path;
    if (files.photo?.[0])   update.profilePhoto = files.photo[0].path;

    const profile = await LaborProfile.findOneAndUpdate(
      { user: req.user._id },
      { ...update, user: req.user._id },
      { upsert: true, new: true, runValidators: true }
    ).populate('user', 'fullName email phone');

    res.json({ success: true, message: 'Profile saved. Pending admin approval.', data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/labor/profile/me
exports.getMyProfile = async (req, res) => {
  try {
    const profile = await LaborProfile.findOne({ user: req.user._id }).populate('user', 'fullName email phone');
    if (!profile) return res.status(404).json({ success: false, message: 'No profile yet' });
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/labor/search
exports.searchLabors = async (req, res) => {
  try {
    const { profession, city, minRate, maxRate, page = 1, limit = 12 } = req.query;
    const filter = { approvalStatus: 'approved', isAvailable: true };
    if (profession) filter.profession = profession.toLowerCase();
    if (city) filter.city = { $regex: city, $options: 'i' };
    if (minRate || maxRate) {
      filter.dailyRate = {};
      if (minRate) filter.dailyRate.$gte = parseFloat(minRate);
      if (maxRate) filter.dailyRate.$lte = parseFloat(maxRate);
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [labors, total] = await Promise.all([
      LaborProfile.find(filter)
        .populate('user', 'fullName email phone')
        .sort({ rating: -1, createdAt: -1 })
        .skip(skip).limit(parseInt(limit)),
      LaborProfile.countDocuments(filter),
    ]);
    res.json({ success: true, data: { labors, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/labor/:id
exports.getLaborById = async (req, res) => {
  try {
    const profile = await LaborProfile.findById(req.params.id).populate('user', 'fullName email phone');
    if (!profile) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PATCH /api/labor/availability
exports.toggleAvailability = async (req, res) => {
  try {
    const profile = await LaborProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'No profile' });
    profile.isAvailable = !profile.isAvailable;
    await profile.save();
    res.json({ success: true, data: profile, message: `You are now ${profile.isAvailable ? 'available' : 'unavailable'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/labor/user/:userId  — get profile by user ID (for clicking name in bookings)
exports.getLaborByUserId = async (req, res) => {
  try {
    const profile = await LaborProfile.findOne({ user: req.params.userId })
      .populate('user', 'fullName email phone');
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
