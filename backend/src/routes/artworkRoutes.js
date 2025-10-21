//artworkRoutes.js

// src/routes/artworkRoutes.js

const express = require('express');

const router = express.Router();

const artworkController = require('../controllers/artworkController');
// const artworkController = require("../controllers/artworkController")

const auth = require('../middleware/auth');

const upload = require('../middleware/upload');


 

// POST /api/v1/artworks  (artist uploads artwork) - multipart (images)


 

router.post('/', auth, upload.array('images', 5), artworkController.createArtwork);


 

// GET /api/v1/artworks  (search & list)
router.get('/', artworkController.listArtworks);

// GET /api/v1/artworks/:id
router.get('/:id', artworkController.getArtwork);

// PUT /api/v1/artworks/:id
router.put('/:id', auth, upload.array('images', 5), artworkController.updateArtwork);


// DELETE /api/v1/artworks/:id
router.delete('/:id', auth, artworkController.deleteArtwork);

module.exports = router;



 