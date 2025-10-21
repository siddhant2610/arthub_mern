// routes/communityRoutes.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/communityController');

// GET /posts
router.get('/', controller.getPosts);

// POST /posts
router.post('/', controller.createPost);

// GET /posts/:id
router.get('/:id', controller.getPost);

// POST /posts/:id/comments
router.post('/:id/comments', controller.addComment);

// POST /posts/:id/like
router.post('/:id/like', controller.toggleLike);

// DELETE /posts/:id
router.delete('/:id', controller.deletePost);

module.exports = router;
