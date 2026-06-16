// routes/reviews.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { addReview, getLaborReviews } = require('../controllers/adminController');

router.post('/', protect, authorize('hirer'), addReview);
router.get('/labor/:laborId', getLaborReviews);

module.exports = router;
