import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleLike, deletePost } from '../features/posts/postsSlice';
import { FiHeart, FiMessageCircle, FiBookmark, FiTrash2, FiMoreHorizontal } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';
import toast from 'react-hot-toast';

const PostCard = ({ post }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = user?._id === post.author._id;

  const handleLike = () => {
    dispatch(toggleLike(post._id));
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      setIsDeleting(true);
      try {
        await dispatch(deletePost(post._id)).unwrap();
        toast.success('Post deleted successfully');
      } catch (error) {
        toast.error('Failed to delete post');
      }
      setIsDeleting(false);
      setShowMenu(false);
    }
  };

  if (isDeleting) {
    return null;
  }

  return (
    <div className="card p-4 mb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <Link to={`/profile/${post.author.username}`} className="flex items-center space-x-3">
          <img
            src={post.author.avatarUrl || `https://ui-avatars.com/api/?name=${post.author.name}&background=0ea5e9&color=fff`}
            alt={post.author.name}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <h3 className="font-semibold text-gray-900 hover:underline">
              {post.author.name}
            </h3>
            <p className="text-sm text-gray-500">
              @{post.author.username} · {formatDistanceToNow(new Date(post.createdAt))} ago
            </p>
          </div>
        </Link>

        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <FiMoreHorizontal className="w-5 h-5 text-gray-600" />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-32 z-10">
                <button
                  onClick={handleDelete}
                  className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 w-full text-left"
                >
                  <FiTrash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {post.text && (
        <p className="text-gray-800 mb-3 whitespace-pre-wrap">{post.text}</p>
      )}

      {/* Image */}
      {post.image?.url && (
        <img
          src={post.image.url}
          alt="Post"
          className="w-full rounded-lg mb-3 max-h-96 object-cover"
        />
      )}

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {post.tags.map((tag, index) => (
            <span
              key={index}
              className="badge bg-primary-100 text-primary-700"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center space-x-4">
          {/* Like */}
          <button
            onClick={handleLike}
            className={`flex items-center space-x-1 group ${
              post.isLiked ? 'text-red-500' : 'text-gray-600'
            }`}
          >
            <FiHeart
              className={`w-5 h-5 transition-all ${
                post.isLiked ? 'fill-current like-animation' : 'group-hover:text-red-500'
              }`}
            />
            <span className="text-sm font-medium">{post.likesCount || 0}</span>
          </button>

          {/* Comments */}
          <Link
            to={`/post/${post._id}`}
            className="flex items-center space-x-1 text-gray-600 hover:text-primary-600 group"
          >
            <FiMessageCircle className="w-5 h-5" />
            <span className="text-sm font-medium">{post.commentsCount || 0}</span>
          </Link>
        </div>

        {/* Save */}
        <button className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors">
          <FiBookmark className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default PostCard;
