const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  hirer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  laborProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'LaborProfile', required: true },

  bookingType: { type: String, enum: ['hourly', 'daily'], required: true },
  startDate:   { type: Date, required: true },
  endDate:     { type: Date },

  // Hourly specifics
  startHour:  { type: Number },
  endHour:    { type: Number },
  totalHours: { type: Number },

  // Daily specifics
  totalDays: { type: Number },

  // Work location
  workAddress:     { type: String },
  workCity:        { type: String },
  workDescription: { type: String },

  // Pricing
  laborRate:      { type: Number }, // base rate labor set
  platformMargin: { type: Number }, // platform's cut
  totalAmount:    { type: Number }, // hirer pays this

  // Status
  status: {
    type: String,
    enum: ['pending','confirmed','in_progress','completed','cancelled'],
    default: 'pending',
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid','paid','refunded'],
    default: 'unpaid',
  },
  razorpayOrderId:   { type: String },
  razorpayPaymentId: { type: String },

  hasReview: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
