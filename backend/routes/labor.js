const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  upsertProfile,
  getMyProfile,
  searchLabors,
  getLaborById,
  getLaborByUserId,
  toggleAvailability,
} = require('../controllers/laborController');

// Public routes
router.get('/search', searchLabors);

// Labor-only authenticated routes  (must come BEFORE /:id to avoid route conflict)
router.get('/profile/me', protect, authorize('labor'), getMyProfile);
router.patch('/availability', protect, authorize('labor'), toggleAvailability);
router.post(
  '/profile',
  protect,
  authorize('labor'),
  upload.fields([
    { name: 'aadhaar', maxCount: 1 },
    { name: 'pan',     maxCount: 1 },
    { name: 'photo',   maxCount: 1 },
  ]),
  upsertProfile
);

// Public — get by user ID (for linking from bookings/names)
router.get('/user/:userId', getLaborByUserId);

// Public — get by labor profile ID
router.get('/:id', getLaborById);

module.exports = router;
