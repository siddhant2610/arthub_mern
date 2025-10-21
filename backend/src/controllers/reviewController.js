// controllers/reviewController.js
const Artwork = require('../models/artwork'); // adjust path if your models folder differs
const mongoose = require('mongoose');

/**
 * POST /reviews
 * body: { productId, rating, title, comment, name, userId? }
 * Adds a review to the artwork document and recalculates averageRating & ratingsCount.
 */
exports.addReview = async (req, res) => {
  try {
    const { productId, rating, title, comment, name, userId } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid or missing productId' });
    }
    if (!rating || Number.isNaN(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({ message: 'Rating must be a number between 1 and 5' });
    }
    if (!comment || comment.trim().length < 3) {
      return res.status(400).json({ message: 'Comment is required (min length 3)' });
    }

    const art = await Artwork.findById(productId).exec();
    if (!art) return res.status(404).json({ message: 'Artwork not found' });

    // Build review object
    const review = {
      userId: userId && mongoose.Types.ObjectId.isValid(userId) ? userId : undefined,
      name: (name && name.trim()) ? name.trim() : 'Anonymous',
      rating: Number(rating),
      title: title ? String(title).trim() : '',
      comment: comment ? String(comment).trim() : '',
      createdAt: new Date(),
    };

    // Append review
    art.reviews.push(review);

    // Update ratings summary
    const newCount = (art.ratingsCount || 0) + 1;
    const previousTotal = (art.averageRating || 0) * (art.ratingsCount || 0);
    const newAvg = (previousTotal + review.rating) / newCount;

    art.ratingsCount = newCount;
    art.averageRating = Math.round(newAvg * 10) / 10; // round to 1 decimal for storage

    await art.save();

    // Return updated review list and new average rating
    return res.status(201).json({
      message: 'Review added',
      review,
      averageRating: art.averageRating,
      ratingsCount: art.ratingsCount,
      reviews: art.reviews.slice(-20).reverse() // optional: return latest 20 reviews, newest first
    });
  } catch (err) {
    console.error('addReview error:', err);
    return res.status(500).json({ message: 'Failed to add review', error: err.message });
  }
};

/**
 * GET /artworks/:id/reviews
 * Return all reviews for an artwork (newest first).
 */
exports.getReviews = async (req, res) => {
  try {
    const productId = req.params.id;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }
    const art = await Artwork.findById(productId).lean().exec();
    if (!art) return res.status(404).json({ message: 'Artwork not found' });

    const reviews = Array.isArray(art.reviews) ? art.reviews.slice().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];

    return res.status(200).json({
      averageRating: art.averageRating || 0,
      ratingsCount: art.ratingsCount || 0,
      reviews
    });
  } catch (err) {
    console.error('getReviews error:', err);
    return res.status(500).json({ message: 'Failed to get reviews', error: err.message });
  }
};
