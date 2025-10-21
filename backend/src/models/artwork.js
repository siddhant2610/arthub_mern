// src/models/artwork.js
const mongoose = require("mongoose");

const ReviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true },
    comment: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const artUploadSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    medium: { type: String, required: true },
    style: { type: String, required: true },
    image: [{ type: String, required: true }], // file paths e.g. /uploads/...
    artist: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    artistName: { type: String, required: true },
    stock: { type: Number, default: 1, min: 0 },
    salesCount: { type: Number, default: 0 },
    status: { type: String, enum: ["available", "sold", "draft"], default: "available" },
    addedAt: { type: Date, default: Date.now },

    // reviews & rating summary
    reviews: { type: [ReviewSchema], default: [] },
    ratingsCount: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0.0 },
  },
  { versionKey: false, timestamps: true }
);

// text index for search
artUploadSchema.index({ title: "text", description: "text", style: "text" });

// avoid OverwriteModelError in watch/hot-reload environments
const MODEL_NAME = "Artwork";
module.exports = mongoose.models[MODEL_NAME] || mongoose.model(MODEL_NAME, artUploadSchema);
