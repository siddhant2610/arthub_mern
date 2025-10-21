//index.js in routes

// src/routes/index.js

const express = require('express');

const router = express.Router();

const authRoutes =  require('./authRoutes');

const userRoutes = require('./userRoutes');

const artworkRoutes = require('./artworkRoutes');

const orderRoutes = require('./orderRoutes');

const getDashboard  = require('./artistRoutes');


 

router.use('/auth',authRoutes);

router.use('/users', userRoutes);

router.use('/artworks', artworkRoutes);

router.use('/orders',orderRoutes);

router.use('/artist', getDashboard)


 

module.exports = router;