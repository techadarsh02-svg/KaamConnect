const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  booking:      { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', unique: true },
  hirer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  laborProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'LaborProfile' },
  rating:       { type: Number, required: true, min: 1, max: 5 },
  comment:      { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
