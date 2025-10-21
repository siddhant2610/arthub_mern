// controllers/artworkController.js
const Artwork = require('../models/Artwork');
const mongoose = require('mongoose');

/**
 * Normalize: accept files from multer regardless of 'req.file', 'req.files' array or 'req.files' object.
 */
function collectUploadedFiles(req) {
  if (!req) return [];
  if (Array.isArray(req.files)) return req.files;
  if (req.file) return [req.file];
  if (req.files && typeof req.files === 'object') {
    return Object.values(req.files).flat().filter(Boolean);
  }
  return [];
}

/**
 * Helper to normalize possible user id shapes from auth middleware / token payload.
 */
function getRequesterIdFromReq(req) {
  if (!req || !req.user) return null;
  const u = req.user;
  return (
    (u._id && u._id.toString && u._id.toString()) ||
    (u.id && u.id.toString && u.id.toString()) ||
    (u.userId && u.userId.toString && u.userId.toString()) ||
    (u._doc && u._doc._id && u._doc._id.toString && u._doc._id.toString()) ||
    null
  );
}

/**
 * Create artwork (multipart/form-data support assumed in route)
 */
exports.createArtwork = async (req, res) => {
  try {
    const { title, description, price, medium, style, currency, stock } = req.body;

    if (!title || !description || !price) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const uploadedFiles = collectUploadedFiles(req);
    const imagesFromFiles = uploadedFiles.map((f) => `/uploads/${f.filename}`);

    // If client provided image(s) as body field, tolerate string/JSON/array
    let suppliedImages = [];
    if ((!imagesFromFiles || imagesFromFiles.length === 0) && req.body.image) {
      if (Array.isArray(req.body.image)) {
        suppliedImages = req.body.image;
      } else if (typeof req.body.image === 'string') {
        try {
          const parsed = JSON.parse(req.body.image);
          if (Array.isArray(parsed)) suppliedImages = parsed;
          else if (req.body.image.trim()) suppliedImages = req.body.image.split(',').map(s => s.trim()).filter(Boolean);
        } catch (e) {
          suppliedImages = req.body.image.split(',').map(s => s.trim()).filter(Boolean);
        }
      }
    }

    const finalImages = imagesFromFiles.length ? imagesFromFiles : suppliedImages;

    // Decide artist id & name from authenticated req.user if present, otherwise accept body (legacy)
    const artistId = req.user && (req.user._id || req.user.id || req.user.userId) ? (req.user._id || req.user.id || req.user.userId) : req.body.artist;
    const artistName = req.user && (req.user.name || req.user.username) ? (req.user.name || req.user.username) : req.body.artistName;

    const artworkPayload = {
      title,
      description,
      price,
      currency,
      medium,
      style,
      image: finalImages,
      images: finalImages,
      artist: artistId,
      artistName: artistName,
      stock: stock || 1,
    };

    const artwork = await Artwork.create(artworkPayload);
    return res.status(201).json({ success: true, artwork, message: 'Artwork uploaded successfully' });
  } catch (err) {
    console.error('createArtwork error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /artworks
 * Supports:
 *  - ?artistId=<id> to return only artworks for that artist
 *  - ?medium=... & ?minPrice & ?maxPrice & pagination
 */
exports.listArtworks = async (req, res) => {
  try {
    const { q, medium, minPrice, maxPrice, page = 1, limit = 20, artistId } = req.query;

    const filter = {};

    if (q) filter.$text = { $search: q };

    if (medium) filter.medium = medium;

    if (minPrice || maxPrice) filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);

    if (artistId) {
      // if artistId looks like an ObjectId string, use it
      filter.artist = artistId;
    }

    const skip = (page - 1) * limit;

    const results = await Artwork.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 });

    const total = await Artwork.countDocuments(filter);

    return res.json({ success: true, total, page: Number(page), limit: Number(limit), results });
  } catch (err) {
    console.error('listArtworks error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /artworks/:id
 * Backwards-compatible behaviour:
 *  - If param matches artist id (i.e. artworks exist for that artist) -> return all artworks for that artist (array)
 *  - Else, treat param as artwork id and return single artwork (array with one item)
 */
exports.getArtwork = async (req, res) => {
  try {
    const paramId = req.params.id;

    // First try to find artworks with artist == paramId
    const byArtist = await Artwork.find({ artist: paramId }).sort({ createdAt: -1 }).exec();
    if (Array.isArray(byArtist) && byArtist.length > 0) {
      return res.json({ success: true, art: byArtist });
    }

    // If none found, try to find a single artwork by _id
    if (mongoose.Types.ObjectId.isValid(paramId)) {
      const art = await Artwork.findById(paramId).exec();
      if (!art) return res.status(404).json({ success: false, message: 'Artwork not found' });
      return res.json({ success: true, art: [art] });
    }

    return res.status(404).json({ success: false, message: 'Artwork not found' });
  } catch (err) {
    console.error('getArtwork error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * PUT /artworks/:id
 * Update artwork — only owner (artist) or admin may update.
 */
exports.updateArtwork = async (req, res) => {
  try {
    const artworkId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(artworkId)) {
      return res.status(400).json({ success: false, message: 'Invalid artwork id' });
    }

    const art = await Artwork.findById(artworkId).exec();
    if (!art) return res.status(404).json({ success: false, message: 'Artwork not found' });

    // Require authentication
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required' });

    const requesterId = getRequesterIdFromReq(req);
    const ownerId = art.artist || art.artistId;
    const ownerIdStr = ownerId ? ownerId.toString() : null;

    // allow admin
    if (!(requesterId && ownerIdStr && requesterId === ownerIdStr) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: you are not the owner of this artwork' });
    }

    const updates = { ...req.body };

    // handle uploaded files
    const uploadedFiles = collectUploadedFiles(req);
    if (uploadedFiles && uploadedFiles.length > 0) {
      const images = uploadedFiles.map((f) => `/uploads/${f.filename}`);
      updates.image = images;
      updates.images = images;
    }

    // apply update using findByIdAndUpdate to get a document back
    const updated = await Artwork.findByIdAndUpdate(artworkId, updates, { new: true }).exec();

    return res.json({ success: true, artwork: updated });
  } catch (err) {
    console.error('updateArtwork error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * DELETE /artworks/:id
 * Delete artwork — only owner (artist) or admin may delete.
 * Uses findByIdAndDelete to avoid calling .remove() on unexpected types.
 */
exports.deleteArtwork = async (req, res) => {
  try {
    const artworkId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(artworkId)) {
      return res.status(400).json({ success: false, message: 'Invalid artwork id' });
    }

    const art = await Artwork.findById(artworkId).exec();
    if (!art) return res.status(404).json({ success: false, message: 'Artwork not found' });

    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required' });

    const requesterId = getRequesterIdFromReq(req);
    const ownerId = art.artist || art.artistId;
    const ownerIdStr = ownerId ? ownerId.toString() : null;

    if (!(requesterId && ownerIdStr && requesterId === ownerIdStr) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: you are not the owner of this artwork' });
    }

    await Artwork.findByIdAndDelete(artworkId).exec();
    return res.json({ success: true, message: 'Artwork deleted' });
  } catch (err) {
    console.error('deleteArtwork error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
