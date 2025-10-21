//artistRoutes.js in routes

const express = require('express');

const router = express.Router();

const artistController = require('../controllers/artistController');

const auth = require('../middleware/auth');


 

// GET /api/v1/artist/dashboard

router.get('/dashboard', auth, artistController.getDashboard);


 

module.exports = router;

