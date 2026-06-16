const LaborProfile = require('../models/LaborProfile');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

// ── ADMIN CONTROLLER ──────────────────────────────────

exports.getDashboard = async (req, res) => {
  try {
    const [totalLabors, pendingLabors, totalHirers, totalBookings, revenueAgg] = await Promise.all([
      LaborProfile.countDocuments({ approvalStatus: 'approved' }),
      LaborProfile.countDocuments({ approvalStatus: 'pending' }),
      User.countDocuments({ role: 'hirer' }),
      Booking.countDocuments({ status: { $ne: 'cancelled' } }),
      Booking.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, margin: { $sum: '$platformMargin' } } },
      ]),
    ]);
    const revenue = revenueAgg[0] || { total: 0, margin: 0 };
    res.json({
      success: true,
      data: { totalLabors, pendingLabors, totalHirers, totalBookings, totalRevenue: revenue.total, platformEarnings: revenue.margin }
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPendingLabors = async (req, res) => {
  try {
    const labors = await LaborProfile.find({ approvalStatus: 'pending' })
      .populate('user', 'fullName email phone createdAt').sort({ createdAt: -1 });
    res.json({ success: true, data: labors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllLabors = async (req, res) => {
  try {
    const labors = await LaborProfile.find()
      .populate('user', 'fullName email phone').sort({ createdAt: -1 });
    res.json({ success: true, data: labors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Fixed approval endpoint - proper save instead of findByIdAndUpdate
exports.updateLaborApproval = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    const validStatuses = ['approved', 'rejected', 'pending'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status "${status}". Must be: approved, rejected, or pending`
      });
    }

    const profile = await LaborProfile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Labor profile not found' });
    }

    profile.approvalStatus = status;
    if (remarks !== undefined && remarks !== null) {
      profile.adminRemarks = remarks;
    }

    const saved = await profile.save();
    await saved.populate('user', 'fullName email phone');

    res.json({
      success: true,
      data: saved,
      message: `Worker ${status} successfully`
    });
  } catch (err) {
    console.error('Approval error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('hirer', 'fullName email')
      .populate({ path: 'laborProfile', populate: { path: 'user', select: 'fullName' } })
      .sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── REVIEW CONTROLLER ─────────────────────────────────

exports.addReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.hirer.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not your booking' });
    if (booking.status !== 'completed')
      return res.status(400).json({ success: false, message: 'Can only review completed bookings' });
    if (booking.hasReview)
      return res.status(400).json({ success: false, message: 'Already reviewed' });

    const review = await Review.create({
      booking: bookingId,
      hirer: req.user._id,
      laborProfile: booking.laborProfile,
      rating,
      comment
    });
    booking.hasReview = true;
    await booking.save();

    const avg = await Review.aggregate([
      { $match: { laborProfile: booking.laborProfile } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (avg[0]) {
      await LaborProfile.findByIdAndUpdate(booking.laborProfile, {
        rating: +avg[0].avg.toFixed(1), totalReviews: avg[0].count,
      });
    }
    res.status(201).json({ success: true, data: review, message: 'Review submitted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getLaborReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ laborProfile: req.params.laborId })
      .populate('hirer', 'fullName').sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── REMOVE WORKER ─────────────────────────────────────
exports.removeWorker = async (req, res) => {
  try {
    const profile = await LaborProfile.findById(req.params.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Labor profile not found' });

    const userId = profile.user;

    // Delete profile, reviews, bookings linked to this labor
    await Promise.all([
      LaborProfile.findByIdAndDelete(req.params.id),
      Review.deleteMany({ laborProfile: req.params.id }),
      Booking.deleteMany({ laborProfile: req.params.id }),
      User.findByIdAndUpdate(userId, { status: 'suspended' }),
    ]);

    res.json({ success: true, message: 'Worker removed and account suspended' });
  } catch (err) {
    console.error('Remove worker error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
