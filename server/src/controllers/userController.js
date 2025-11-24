import User from '../models/User.js';
import Post from '../models/Post.js';
import Follow from '../models/Follow.js';
import Notification from '../models/Notification.js';
import { uploadImage, deleteImage } from '../config/cloudinary.js';

// @desc    Get user profile by username
// @route   GET /api/users/:username
// @access  Public
export const getUserProfile = async (req, res, next) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username, isActive: true });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if current user follows this user
    let isFollowing = false;
    if (req.user) {
      const follow = await Follow.findOne({
        follower: req.user._id,
        following: user._id
      });
      isFollowing = !!follow;
    }

    // Get user's recent posts
    const posts = await Post.find({ author: user._id, isActive: true })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('author', 'name username avatarUrl');

    res.status(200).json({
      success: true,
      data: {
        user: { ...user.toPublicProfile(), isFollowing },
        posts
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, skills } = req.body;

    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (skills) user.skills = skills;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: user.toPublicProfile()
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Upload/update avatar
// @route   POST /api/users/me/avatar
// @access  Private
export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    const user = await User.findById(req.user._id);

    // Delete old avatar if exists
    if (user.avatarPublicId) {
      await deleteImage(user.avatarPublicId);
    }

    // Convert buffer to base64
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    // Upload to Cloudinary
    const result = await uploadImage(dataURI, 'devconnect/avatars');

    user.avatarUrl = result.url;
    user.avatarPublicId = result.publicId;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        avatarUrl: user.avatarUrl
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Follow user
// @route   POST /api/users/:id/follow
// @access  Private
export const followUser = async (req, res, next) => {
  try {
    const { id: followingId } = req.params;
    const followerId = req.user._id;

    // Check if trying to follow self
    if (followingId === followerId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow yourself'
      });
    }

    // Check if user exists
    const userToFollow = await User.findById(followingId);
    if (!userToFollow) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already following
    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: followingId
    });

    if (existingFollow) {
      return res.status(400).json({
        success: false,
        message: 'Already following this user'
      });
    }

    // Create follow relationship
    await Follow.create({
      follower: followerId,
      following: followingId
    });

    // Update follower and following counts
    await User.findByIdAndUpdate(followerId, { $inc: { followingCount: 1 } });
    await User.findByIdAndUpdate(followingId, { $inc: { followersCount: 1 } });

    // Create notification
    await Notification.create({
      recipient: followingId,
      actor: followerId,
      type: 'follow'
    });

    res.status(200).json({
      success: true,
      message: 'User followed successfully'
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Unfollow user
// @route   POST /api/users/:id/unfollow
// @access  Private
export const unfollowUser = async (req, res, next) => {
  try {
    const { id: followingId } = req.params;
    const followerId = req.user._id;

    // Find and delete follow relationship
    const follow = await Follow.findOneAndDelete({
      follower: followerId,
      following: followingId
    });

    if (!follow) {
      return res.status(400).json({
        success: false,
        message: 'You are not following this user'
      });
    }

    // Update follower and following counts
    await User.findByIdAndUpdate(followerId, { $inc: { followingCount: -1 } });
    await User.findByIdAndUpdate(followingId, { $inc: { followersCount: -1 } });

    res.status(200).json({
      success: true,
      message: 'User unfollowed successfully'
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get user's followers
// @route   GET /api/users/:id/followers
// @access  Public
export const getFollowers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const followers = await Follow.find({ following: id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('follower', 'name username avatarUrl followersCount followingCount');

    const total = await Follow.countDocuments({ following: id });

    res.status(200).json({
      success: true,
      data: {
        followers: followers.map(f => f.follower),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get user's following
// @route   GET /api/users/:id/following
// @access  Public
export const getFollowing = async (req, res, next) => {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const following = await Follow.find({ follower: id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('following', 'name username avatarUrl followersCount followingCount');

    const total = await Follow.countDocuments({ follower: id });

    res.status(200).json({
      success: true,
      data: {
        following: following.map(f => f.following),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Search users
// @route   GET /api/users/search
// @access  Public
export const searchUsers = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const skip = (page - 1) * limit;

    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { username: { $regex: q, $options: 'i' } },
        { skills: { $regex: q, $options: 'i' } }
      ],
      isActive: true
    })
      .select('name username avatarUrl bio skills followersCount')
      .sort({ followersCount: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { username: { $regex: q, $options: 'i' } },
        { skills: { $regex: q, $options: 'i' } }
      ],
      isActive: true
    });

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get suggested users to follow
// @route   GET /api/users/suggestions
// @access  Private
export const getSuggestedUsers = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Get users that current user is not following
    const following = await Follow.find({ follower: req.user._id }).select('following');
    const followingIds = following.map(f => f.following);

    const suggestions = await User.find({
      _id: { $nin: [...followingIds, req.user._id] },
      isActive: true
    })
      .select('name username avatarUrl bio followersCount')
      .sort({ followersCount: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      data: {
        users: suggestions
      }
    });

  } catch (error) {
    next(error);
  }
};
