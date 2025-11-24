import express from 'express';
import {
  createPost,
  getPost,
  getFeed,
  getExplorePosts,
  toggleLike,
  deletePost,
  toggleSavePost,
  getSavedPosts
} from '../controllers/postController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { uploadSingle, handleMulterError } from '../middleware/upload.js';
import { validate } from '../utils/validation.js';
import { createPostSchema } from '../utils/validation.js';

const router = express.Router();

// Get feed (protected)
router.get('/feed', protect, getFeed);

// Get explore/trending posts (public with optional auth)
router.get('/explore', optionalAuth, getExplorePosts);

// Get saved posts (protected)
router.get('/saved', protect, getSavedPosts);

// Create post (protected)
router.post('/', protect, uploadSingle, handleMulterError, validate(createPostSchema), createPost);

// Get single post (public with optional auth)
router.get('/:id', optionalAuth, getPost);

// Delete post (protected)
router.delete('/:id', protect, deletePost);

// Like/unlike post (protected)
router.post('/:id/like', protect, toggleLike);

// Save/unsave post (protected)
router.post('/:id/save', protect, toggleSavePost);

export default router;
