// routes/reviewRoutes.js
const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');

// Create a review (used by your Review.jsx)
router.post('/', reviewController.addReview);

// Get reviews for an artwork (optional)
router.get('/artworks/:id/reviews', reviewController.getReviews);

module.exports = router;
