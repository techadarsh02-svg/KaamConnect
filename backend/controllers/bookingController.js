const Booking = require('../models/Booking');
const LaborProfile = require('../models/LaborProfile');
const Review = require('../models/Review');

const MARGIN = parseFloat(process.env.PLATFORM_MARGIN || 0.15);

// @route POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { laborProfileId, bookingType, startDate, endDate,
            startHour, endHour, workAddress, workCity, workDescription } = req.body;

    const labor = await LaborProfile.findById(laborProfileId);
    if (!labor) return res.status(404).json({ success: false, message: 'Labor not found' });
    if (labor.approvalStatus !== 'approved') return res.status(400).json({ success: false, message: 'Labor not approved yet' });
    if (!labor.isAvailable) return res.status(400).json({ success: false, message: 'Labor is not available' });

    let laborRate, totalUnits, totalHours, totalDays;
    if (bookingType === 'hourly') {
      totalHours = endHour - startHour;
      if (totalHours <= 0) return res.status(400).json({ success: false, message: 'End hour must be after start hour' });
      laborRate = labor.hourlyRate * totalHours;
      totalUnits = totalHours;
    } else {
      const ms = new Date(endDate) - new Date(startDate);
      totalDays = Math.floor(ms / 86400000) + 1;
      if (totalDays <= 0) return res.status(400).json({ success: false, message: 'Invalid date range' });
      laborRate = labor.dailyRate * totalDays;
      totalUnits = totalDays;
    }

    const platformMargin = +(laborRate * MARGIN).toFixed(2);
    const totalAmount = +(laborRate + platformMargin).toFixed(2);

    const booking = await Booking.create({
      hirer: req.user._id,
      laborProfile: laborProfileId,
      bookingType, startDate, endDate,
      startHour, endHour,
      totalHours: bookingType === 'hourly' ? totalHours : undefined,
      totalDays: bookingType === 'daily' ? totalDays : undefined,
      workAddress, workCity, workDescription,
      laborRate, platformMargin, totalAmount,
    });

    await booking.populate([
      { path: 'hirer', select: 'fullName email phone' },
      { path: 'laborProfile', populate: { path: 'user', select: 'fullName phone' } },
    ]);

    res.status(201).json({ success: true, message: 'Booking created', data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/bookings/my
exports.getHirerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ hirer: req.user._id })
      .populate({ path: 'laborProfile', populate: { path: 'user', select: 'fullName phone' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/bookings/assigned
exports.getLaborBookings = async (req, res) => {
  try {
    const profile = await LaborProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    const bookings = await Booking.find({ laborProfile: profile._id })
      .populate('hirer', 'fullName email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PATCH /api/bookings/:id/status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, paymentStatus, razorpayPaymentId } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (status)          booking.status = status;
    if (paymentStatus)   booking.paymentStatus = paymentStatus;
    if (razorpayPaymentId) booking.razorpayPaymentId = razorpayPaymentId;

    // When confirmed after payment, mark as paid
    if (status === 'confirmed') booking.paymentStatus = 'paid';

    if (status === 'completed') {
      await LaborProfile.findByIdAndUpdate(booking.laborProfile, { $inc: { totalBookings: 1 } });
    }
    await booking.save();
    res.json({ success: true, data: booking, message: 'Updated successfully' });
  } catch (err) {
    console.error('updateStatus error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
