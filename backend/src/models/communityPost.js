// models/CommunityPost.js
const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  authorName: { type: String, required: true },
  role: { type: String, enum: ['Artist', 'Buyer']},
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const LikeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  userName: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
});

const CommunityPostSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    authorName: { type: String, required: true },
    role: { type: String, enum: ['Artist', 'Buyer', 'User'], default: 'User' },
    content: { type: String, required: true, trim: true },
    attachments: [{ type: String }], // URLs or paths (optional)
    comments: [CommentSchema],
    likes: [LikeSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('CommunityPost', CommunityPostSchema);
