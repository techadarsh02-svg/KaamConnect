const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard,
  getPendingLabors,
  getAllLabors,
  updateLaborApproval,
  getAllBookings,
  removeWorker,
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));

router.get('/dashboard',           getDashboard);
router.get('/labors/pending',      getPendingLabors);
router.get('/labors',              getAllLabors);
router.patch('/labors/:id/approval', updateLaborApproval);
router.delete('/labors/:id',       removeWorker);
router.get('/bookings',            getAllBookings);

module.exports = router;
