const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @route POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { fullName, email, password, phone, role, preferredLanguage } = req.body;

    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: 'Email already registered' });
    if (await User.findOne({ phone }))
      return res.status(400).json({ success: false, message: 'Phone already registered' });

    // Prevent direct admin registration
    const safeRole = ['labor', 'hirer'].includes(role) ? role : 'hirer';

    const user = await User.create({ fullName, email, password, phone, role: safeRole, preferredLanguage });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registered successfully',
      data: { token, user },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    if (user.status === 'suspended')
      return res.status(403).json({ success: false, message: 'Account suspended. Contact support.' });

    const token = generateToken(user._id);
    res.json({
      success: true,
      message: 'Login successful',
      data: { token, user: user.toJSON() },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, data: req.user });
};
