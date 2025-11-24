import Post from '../models/Post.js';
import User from '../models/User.js';
import Follow from '../models/Follow.js';
import SavedPost from '../models/SavedPost.js';
import Notification from '../models/Notification.js';
import { uploadImage, deleteImage } from '../config/cloudinary.js';

// @desc    Create new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res, next) => {
  try {
    const { text, tags } = req.body;

    // Validate that either text or image is provided
    if (!text && !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Post must contain text or image'
      });
    }

    const postData = {
      author: req.user._id,
      text: text || '',
      tags: tags || []
    };

    // Upload image if provided
    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;
      const result = await uploadImage(dataURI, 'devconnect/posts');

      postData.image = {
        url: result.url,
        publicId: result.publicId
      };
    }

    const post = await Post.create(postData);

    // Update user's posts count
    await User.findByIdAndUpdate(req.user._id, { $inc: { postsCount: 1 } });

    // Populate author details
    await post.populate('author', 'name username avatarUrl');

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: { post }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
export const getPost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id)
      .populate('author', 'name username avatarUrl');

    if (!post || !post.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user liked this post
    if (req.user) {
      post._isLiked = post.likes.includes(req.user._id);
    }

    res.status(200).json({
      success: true,
      data: { post }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get feed (posts from followed users + own)
// @route   GET /api/posts/feed
// @access  Private
export const getFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get users that current user follows
    const following = await Follow.find({ follower: req.user._id }).select('following');
    const followingIds = following.map(f => f.following);

    // Include current user's posts
    const userIds = [...followingIds, req.user._id];

    const posts = await Post.find({
      author: { $in: userIds },
      isActive: true
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'name username avatarUrl');

    // Mark if user liked each post
    posts.forEach(post => {
      post._isLiked = post.likes.includes(req.user._id);
    });

    const total = await Post.countDocuments({
      author: { $in: userIds },
      isActive: true
    });

    res.status(200).json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasMore: page * limit < total
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get explore/trending posts
// @route   GET /api/posts/explore
// @access  Public
export const getExplorePosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get posts sorted by engagement (likes + comments)
    const posts = await Post.aggregate([
      { $match: { isActive: true } },
      {
        $addFields: {
          engagement: { $add: ['$likesCount', '$commentsCount'] }
        }
      },
      { $sort: { engagement: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]);

    // Populate author details
    await Post.populate(posts, {
      path: 'author',
      select: 'name username avatarUrl'
    });

    // Mark if user liked each post
    if (req.user) {
      posts.forEach(post => {
        post._isLiked = post.likes && post.likes.includes(req.user._id);
      });
    }

    const total = await Post.countDocuments({ isActive: true });

    res.status(200).json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasMore: page * limit < total
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Like/unlike post
// @route   POST /api/posts/:id/like
// @access  Private
export const toggleLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const likeIndex = post.likes.indexOf(userId);

    if (likeIndex > -1) {
      // Unlike
      post.likes.splice(likeIndex, 1);
      post.likesCount = Math.max(0, post.likesCount - 1);
      await post.save();

      res.status(200).json({
        success: true,
        message: 'Post unliked',
        data: { liked: false, likesCount: post.likesCount }
      });
    } else {
      // Like
      post.likes.push(userId);
      post.likesCount += 1;
      await post.save();

      // Create notification if liking someone else's post
      if (post.author.toString() !== userId.toString()) {
        await Notification.create({
          recipient: post.author,
          actor: userId,
          type: 'like',
          entityId: post._id,
          entityType: 'Post'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Post liked',
        data: { liked: true, likesCount: post.likesCount }
      });
    }

  } catch (error) {
    next(error);
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user owns the post or is admin
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }

    // Delete image from Cloudinary if exists
    if (post.image && post.image.publicId) {
      await deleteImage(post.image.publicId);
    }

    // Soft delete (set isActive to false)
    post.isActive = false;
    await post.save();

    // Update user's posts count
    await User.findByIdAndUpdate(post.author, { $inc: { postsCount: -1 } });

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully'
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Save/bookmark post
// @route   POST /api/posts/:id/save
// @access  Private
export const toggleSavePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if post is already saved
    const existingSave = await SavedPost.findOne({ user: userId, post: id });

    if (existingSave) {
      // Unsave
      await SavedPost.findByIdAndDelete(existingSave._id);

      res.status(200).json({
        success: true,
        message: 'Post unsaved',
        data: { saved: false }
      });
    } else {
      // Save
      await SavedPost.create({ user: userId, post: id });

      res.status(200).json({
        success: true,
        message: 'Post saved',
        data: { saved: true }
      });
    }

  } catch (error) {
    next(error);
  }
};

// @desc    Get saved posts
// @route   GET /api/posts/saved
// @access  Private
export const getSavedPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const savedPosts = await SavedPost.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'post',
        populate: { path: 'author', select: 'name username avatarUrl' }
      });

    // Filter out deleted posts
    const posts = savedPosts
      .filter(sp => sp.post && sp.post.isActive)
      .map(sp => sp.post);

    const total = await SavedPost.countDocuments({ user: req.user._id });

    res.status(200).json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasMore: page * limit < total
        }
      }
    });

  } catch (error) {
    next(error);
  }
};
