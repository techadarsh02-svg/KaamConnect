const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName:  { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true },
  password:  { type: String, required: true, minlength: 6 },
  phone:     { type: String, required: true, unique: true },
  role:      { type: String, enum: ['labor', 'hirer', 'admin'], default: 'hirer' },
  status:    { type: String, enum: ['active', 'suspended', 'pending'], default: 'active' },
  avatar:    { type: String, default: '' },
  preferredLanguage: { type: String, enum: ['hindi', 'english', 'marathi'], default: 'english' },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
