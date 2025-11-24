import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

const initialState = {
  posts: [],
  currentPost: null,
  savedPosts: [],
  isLoading: false,
  error: null,
  hasMore: true,
  page: 1,
};

// Get feed posts
export const getFeedPosts = createAsyncThunk(
  'posts/getFeedPosts',
  async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/posts/feed?page=${page}&limit=${limit}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch feed');
    }
  }
);

// Get explore posts
export const getExplorePosts = createAsyncThunk(
  'posts/getExplorePosts',
  async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/posts/explore?page=${page}&limit=${limit}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch posts');
    }
  }
);

// Get single post
export const getPost = createAsyncThunk(
  'posts/getPost',
  async (postId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/posts/${postId}`);
      return response.data.data.post;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch post');
    }
  }
);

// Create post
export const createPost = createAsyncThunk(
  'posts/createPost',
  async (postData, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      if (postData.text) formData.append('text', postData.text);
      if (postData.image) formData.append('image', postData.image);
      if (postData.tags) formData.append('tags', JSON.stringify(postData.tags));

      const response = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      return response.data.data.post;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create post');
    }
  }
);

// Delete post
export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (postId, { rejectWithValue }) => {
    try {
      await api.delete(`/posts/${postId}`);
      return postId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete post');
    }
  }
);

// Like/unlike post
export const toggleLike = createAsyncThunk(
  'posts/toggleLike',
  async (postId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/posts/${postId}/like`);
      return { postId, ...response.data.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to like post');
    }
  }
);

// Save/unsave post
export const toggleSavePost = createAsyncThunk(
  'posts/toggleSavePost',
  async (postId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/posts/${postId}/save`);
      return { postId, ...response.data.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save post');
    }
  }
);

// Get saved posts
export const getSavedPosts = createAsyncThunk(
  'posts/getSavedPosts',
  async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/posts/saved?page=${page}&limit=${limit}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch saved posts');
    }
  }
);

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    clearPosts: (state) => {
      state.posts = [];
      state.page = 1;
      state.hasMore = true;
    },
    clearError: (state) => {
      state.error = null;
    },
    updatePostInList: (state, action) => {
      const index = state.posts.findIndex(post => post._id === action.payload._id);
      if (index !== -1) {
        state.posts[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Get feed posts
      .addCase(getFeedPosts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getFeedPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.pagination.page === 1) {
          state.posts = action.payload.posts;
        } else {
          state.posts = [...state.posts, ...action.payload.posts];
        }
        state.hasMore = action.payload.pagination.hasMore;
        state.page = action.payload.pagination.page;
      })
      .addCase(getFeedPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get explore posts
      .addCase(getExplorePosts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getExplorePosts.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.pagination.page === 1) {
          state.posts = action.payload.posts;
        } else {
          state.posts = [...state.posts, ...action.payload.posts];
        }
        state.hasMore = action.payload.pagination.hasMore;
        state.page = action.payload.pagination.page;
      })
      .addCase(getExplorePosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get single post
      .addCase(getPost.fulfilled, (state, action) => {
        state.currentPost = action.payload;
      })
      // Create post
      .addCase(createPost.fulfilled, (state, action) => {
        state.posts.unshift(action.payload);
      })
      // Delete post
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter(post => post._id !== action.payload);
      })
      // Toggle like
      .addCase(toggleLike.fulfilled, (state, action) => {
        const post = state.posts.find(p => p._id === action.payload.postId);
        if (post) {
          post.likesCount = action.payload.likesCount;
          post.isLiked = action.payload.liked;
        }
        if (state.currentPost?._id === action.payload.postId) {
          state.currentPost.likesCount = action.payload.likesCount;
          state.currentPost.isLiked = action.payload.liked;
        }
      })
      // Get saved posts
      .addCase(getSavedPosts.fulfilled, (state, action) => {
        state.savedPosts = action.payload.posts;
      });
  },
});

export const { clearPosts, clearError, updatePostInList } = postsSlice.actions;
export default postsSlice.reducer;
