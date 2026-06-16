const mongoose = require('mongoose');

const laborProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

  // Address
  address:  { type: String },
  city:     { type: String },
  state:    { type: String },
  pincode:  { type: String },

  // Govt IDs
  aadhaarNumber: { type: String, unique: true, sparse: true },
  panNumber:     { type: String, unique: true, sparse: true },
  aadhaarFile:   { type: String },
  panFile:       { type: String },
  profilePhoto:  { type: String },

  // Professional
  profession: {
    type: String,
    enum: ['plumber','electrician','mason','carpenter','cleaner',
           'housekeeper','painter','welder','driver','helper','other'],
  },
  qualifications:  { type: String },
  experienceYears: { type: Number, default: 0 },
  skills:          [{ type: String }],
  bio:             { type: String },

  // Rates (set by labor)
  hourlyRate: { type: Number, min: 1 },
  dailyRate:  { type: Number, min: 1 },

  // Status
  approvalStatus: {
    type: String,
    enum: ['pending','approved','rejected'],
    default: 'pending',
  },
  adminRemarks: { type: String },
  isAvailable:  { type: Boolean, default: true },

  // Stats
  rating:       { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalBookings:{ type: Number, default: 0 },
}, { timestamps: true });

// Virtual: computed fields
laborProfileSchema.virtual('hourlyRateWithMargin').get(function () {
  const margin = parseFloat(process.env.PLATFORM_MARGIN || 0.15);
  return this.hourlyRate ? +(this.hourlyRate * (1 + margin)).toFixed(2) : null;
});
laborProfileSchema.virtual('dailyRateWithMargin').get(function () {
  const margin = parseFloat(process.env.PLATFORM_MARGIN || 0.15);
  return this.dailyRate ? +(this.dailyRate * (1 + margin)).toFixed(2) : null;
});

laborProfileSchema.set('toJSON', { virtuals: true });
laborProfileSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('LaborProfile', laborProfileSchema);
