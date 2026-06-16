// routes/bookings.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { createBooking, getHirerBookings, getLaborBookings, updateBookingStatus } = require('../controllers/bookingController');

router.post('/', protect, authorize('hirer'), createBooking);
router.get('/my', protect, authorize('hirer'), getHirerBookings);
router.get('/assigned', protect, authorize('labor'), getLaborBookings);
router.patch('/:id/status', protect, updateBookingStatus);

module.exports = router;
