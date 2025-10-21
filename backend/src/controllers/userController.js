// src/controllers/userController.js

const path = require('path');
const fs = require('fs');
const User = require('../models/User');

exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

exports.updateMe = async (req, res) => {
  // combine textual updates from req.body and handle file uploads from req.files
  try {
    const updates = {};

    // textual fields we accept (defensive)
    const allowed = ['name', 'email', 'password', 'bio'];
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    });

    // handle socialMedia:
    // incoming could be a string (single link) or comma-separated values, or an array
    if (req.body.socialMedia !== undefined) {
      const sm = req.body.socialMedia;
      if (Array.isArray(sm)) {
        updates.socialMedia = sm;
      } else if (typeof sm === 'string') {
        // if it's a JSON stringified array, try parse
        let parsed = null;
        try {
          parsed = JSON.parse(sm);
        } catch (e) {
          parsed = null;
        }
        if (Array.isArray(parsed)) {
          updates.socialMedia = parsed;
        } else {
          // split by comma if contains comma, otherwise single item array (trim)
          if (sm.indexOf(',') >= 0) {
            updates.socialMedia = sm.split(',').map(s => s.trim()).filter(Boolean);
          } else if (sm.trim() === '') {
            updates.socialMedia = [];
          } else {
            updates.socialMedia = [sm.trim()];
          }
        }
      }
    }

    // handle uploaded files (if multer attached them)
    // req.files may contain profilePicture and portfolio arrays
    if (req.files) {
      // profilePicture
      if (req.files.profilePicture && req.files.profilePicture.length > 0) {
        const ff = req.files.profilePicture[0];
        // store web-path: /uploads/<filename>
        updates.profilePicture = `/uploads/${ff.filename}`;
      }
      // portfolio
      if (req.files.portfolio && req.files.portfolio.length > 0) {
        const pf = req.files.portfolio[0];
        updates.portfolio = `/uploads/${pf.filename}`;
      }
    }

    // updates may be empty -> still run update to ensure timestamps etc.
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');

    return res.json({ success: true, user });
  } catch (err) {
    console.error('updateMe error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
