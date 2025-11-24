import mongoose from 'mongoose';

const SavedPostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index to ensure a user can't save the same post twice
SavedPostSchema.index({ user: 1, post: 1 }, { unique: true });

// Index for queries
SavedPostSchema.index({ user: 1, createdAt: -1 });

const SavedPost = mongoose.model('SavedPost', SavedPostSchema);

export default SavedPost;
