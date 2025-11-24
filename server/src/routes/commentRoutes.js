import express from 'express';
import {
  createComment,
  getComments,
  deleteComment,
  toggleCommentLike
} from '../controllers/commentController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../utils/validation.js';
import { createCommentSchema } from '../utils/validation.js';

const router = express.Router();

// Create comment on post
router.post('/posts/:postId/comments', protect, validate(createCommentSchema), createComment);

// Get comments for post
router.get('/posts/:postId/comments', getComments);

// Delete comment
router.delete('/comments/:id', protect, deleteComment);

// Like/unlike comment
router.post('/comments/:id/like', protect, toggleCommentLike);

export default router;
