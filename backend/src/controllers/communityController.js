// controllers/communityController.js
const CommunityPost = require('../models/communityPost'); // <-- fixed filename (case-sensitive)

/**
 * GET /posts
 * returns list of posts (latest first)
 */
exports.getPosts = async (req, res) => {
  try {
    const posts = await CommunityPost.find({})
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return res.status(200).json(posts);
  } catch (err) {
    console.error('getPosts error:', err);
    return res.status(500).json({ message: 'Failed to fetch posts', error: err.message });
  }
};

/**
 * POST /posts
 * body: { author, role, content, authorId?, attachments? }
 * Creates a new post. Author name and content are required.
 */
exports.createPost = async (req, res) => {
  try {
    const { author, role, content, authorId, attachments } = req.body;
    if (!author || !content) {
      return res.status(400).json({ message: 'author and content are required' });
    }

    const payload = {
      authorName: author,
      role: role || 'User',
      content: content,
    };

    if (authorId) payload.authorId = authorId;
    if (attachments && Array.isArray(attachments) && attachments.length) payload.attachments = attachments;

    const newPost = await CommunityPost.create(payload);
    return res.status(201).json(newPost);
  } catch (err) {
    console.error('createPost error:', err);
    return res.status(500).json({ message: 'Failed to create post', error: err.message });
  }
};

// other functions unchanged...
exports.getPost = async (req, res) => {
  try {
    const p = await CommunityPost.findById(req.params.id).lean().exec();
    if (!p) return res.status(404).json({ message: 'Post not found' });
    return res.status(200).json(p);
  } catch (err) {
    console.error('getPost error:', err);
    return res.status(500).json({ message: 'Failed to fetch post', error: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { author, role, content, authorId } = req.body;
    if (!author || !content) return res.status(400).json({ message: 'author and content required' });

    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({
      authorId: authorId || undefined,
      authorName: author,
      role: role || 'User',
      content,
    });

    await post.save();
    return res.status(201).json(post);
  } catch (err) {
    console.error('addComment error:', err);
    return res.status(500).json({ message: 'Failed to add comment', error: err.message });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const { userId, userName } = req.body;
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    let existingIndex = -1;
    if (userId) {
      existingIndex = post.likes.findIndex((l) => l.userId && l.userId.toString() === userId.toString());
    } else if (userName) {
      existingIndex = post.likes.findIndex((l) => l.userName === userName);
    }

    if (existingIndex >= 0) {
      post.likes.splice(existingIndex, 1);
    } else {
      post.likes.push({ userId: userId || undefined, userName: userName || undefined });
    }

    await post.save();
    return res.status(200).json(post);
  } catch (err) {
    console.error('toggleLike error:', err);
    return res.status(500).json({ message: 'Failed to toggle like', error: err.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const { authorId, authorName } = req.body || {};

    if (post.authorId && authorId) {
      if (post.authorId.toString() !== authorId.toString()) {
        return res.status(403).json({ message: 'Forbidden: you are not the owner' });
      }
    } else if (authorName) {
      if (post.authorName !== authorName) return res.status(403).json({ message: 'Forbidden: you are not the owner' });
    } else {
      return res.status(400).json({ message: 'Author identity required to delete' });
    }

    await post.remove();
    return res.status(200).json({ message: 'Post deleted' });
  } catch (err) {
    console.error('deletePost error:', err);
    return res.status(500).json({ message: 'Failed to delete post', error: err.message });
  }
};
