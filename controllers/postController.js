const Post = require('../models/Post');

const allowedCategories = ['Study Notes', 'Projects', 'Placements', 'Coding', 'Campus Life', 'Exams'];
const allowedLevels = ['Beginner', 'Intermediate', 'Advanced'];

const normalizePostInput = ({ title, content, category, level, tags }) => {
  const normalizedTags =
    typeof tags === 'string'
      ? tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
      : Array.isArray(tags)
        ? tags.map((tag) => String(tag).trim()).filter(Boolean)
        : [];

  const safeContent = String(content || '');
  const wordCount = safeContent.trim() ? safeContent.trim().split(/\s+/).length : 0;

  return {
    title: String(title || '').trim(),
    content: safeContent.trim(),
    category: allowedCategories.includes(category) ? category : 'Study Notes',
    level: allowedLevels.includes(level) ? level : 'Beginner',
    tags: [...new Set(normalizedTags)].slice(0, 6),
    readTime: Math.max(1, Math.ceil(wordCount / 180)),
  };
};

const serializePost = (post) => {
  const doc = post.toObject ? post.toObject() : post;
  return {
    ...doc,
    likes: doc.likedBy?.length || 0,
  };
};

const getPostsByUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const posts = await Post.find({ user: userId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: posts.length,
      posts: posts.map(serializePost),
    });
  } catch (error) {
    next(error);
  }
};

const searchPosts = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const regex = new RegExp(q.trim(), 'i');

    const posts = await Post.find({
      $or: [{ title: regex }, { content: regex }],
    })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: posts.length,
      query: q,
      posts: posts.map(serializePost),
    });
  } catch (error) {
    next(error);
  }
};

const getPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 5;
    const skip = (page - 1) * limit;
    const filter = {};

    if (allowedCategories.includes(req.query.category)) {
      filter.category = req.query.category;
    }

    const totalPosts = await Post.countDocuments(filter);

    const posts = await Post.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      page,
      limit,
      totalPosts,
      totalPages: Math.ceil(totalPosts / limit),
      count: posts.length,
      posts: posts.map(serializePost),
    });
  } catch (error) {
    next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    const payload = normalizePostInput(req.body);
    if (!payload.title || !payload.content) return res.status(400).json({ message: 'Title and content are required' });

    const post = await Post.create({ ...payload, user: req.user.id });
    const populated = await post.populate('user', 'name email');
    res.status(201).json({ message: 'Post created', post: serializePost(populated) });
  } catch (err) {
    next(err);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized to update this post' });

    const payload = normalizePostInput({
      title: req.body.title ?? post.title,
      content: req.body.content ?? post.content,
      category: req.body.category ?? post.category,
      level: req.body.level ?? post.level,
      tags: req.body.tags ?? post.tags,
    });

    post.title = payload.title;
    post.content = payload.content;
    post.category = payload.category;
    post.level = payload.level;
    post.tags = payload.tags;
    post.readTime = payload.readTime;
    await post.save();
    const populated = await post.populate('user', 'name email');
    res.status(200).json({ message: 'Post updated', post: serializePost(populated) });
  } catch (err) {
    next(err);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized to delete this post' });

    await Post.findByIdAndDelete(id);
    res.status(200).json({ message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};

const toggleLikePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const alreadyLiked = post.likedBy.some((userId) => userId.toString() === req.user.id);

    if (alreadyLiked) {
      post.likedBy = post.likedBy.filter((userId) => userId.toString() !== req.user.id);
    } else {
      post.likedBy.push(req.user.id);
    }

    await post.save();
    const populated = await post.populate('user', 'name email');

    res.status(200).json({
      message: alreadyLiked ? 'Post unliked' : 'Post liked',
      post: serializePost(populated),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPostsByUser,
  searchPosts,
  getPosts,
  createPost,
  updatePost,
  deletePost,
  toggleLikePost,
};
