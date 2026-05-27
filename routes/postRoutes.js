const express = require('express');

const {
  getPostsByUser,
  searchPosts,
  getPosts,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/postController');

const router = express.Router();

const protect = require('../middleware/authMiddleware');

router.get('/user/:userId', getPostsByUser);
router.get('/search', searchPosts);
router.get('/', getPosts);

// Protected CRUD
router.post('/', protect, createPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
