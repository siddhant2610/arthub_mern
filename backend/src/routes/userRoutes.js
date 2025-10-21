// src/routes/userRoutes.js
const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// multer for handling profile/portfolio uploads
const multer = require('multer');
const path = require('path');

// configure storage similar to your artwork uploads (uploads folder at project root)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // save to backend/uploads
    cb(null, path.join(__dirname, '..', '..', 'uploads')); // adjust if your app.js uses different paths
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  }
});
const upload = multer({ storage });

// GET /api/v1/users/me
router.get('/me', auth, userController.getMe);

// PUT /api/v1/users/me (update profile)
// accept optional profilePicture and portfolio files
router.put('/me', auth, upload.fields([
  { name: 'profilePicture', maxCount: 1 },
  { name: 'portfolio', maxCount: 1 }
]), userController.updateMe);

module.exports = router;
