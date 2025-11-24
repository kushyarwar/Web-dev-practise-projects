import express from 'express';
import {
  getUserProfile,
  updateProfile,
  uploadAvatar,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  searchUsers,
  getSuggestedUsers
} from '../controllers/userController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { uploadSingle, handleMulterError } from '../middleware/upload.js';
import { validate } from '../utils/validation.js';
import { updateProfileSchema } from '../utils/validation.js';

const router = express.Router();

// Search users (public)
router.get('/search', searchUsers);

// Get suggested users (protected)
router.get('/suggestions', protect, getSuggestedUsers);

// Update profile (protected)
router.put('/me', protect, validate(updateProfileSchema), updateProfile);

// Upload avatar (protected)
router.post('/me/avatar', protect, uploadSingle, handleMulterError, uploadAvatar);

// Follow/unfollow (protected)
router.post('/:id/follow', protect, followUser);
router.post('/:id/unfollow', protect, unfollowUser);

// Get followers/following (public)
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);

// Get user profile by username (public with optional auth)
router.get('/:username', optionalAuth, getUserProfile);

export default router;
