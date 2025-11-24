import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createPost } from '../features/posts/postsSlice';
import { FiImage, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CreatePost = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }

      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!text.trim() && !image) {
      toast.error('Please add some content to your post');
      return;
    }

    setIsSubmitting(true);

    try {
      await dispatch(createPost({ text, image })).unwrap();
      toast.success('Post created successfully!');
      setText('');
      setImage(null);
      setImagePreview(null);
    } catch (error) {
      toast.error(error || 'Failed to create post');
    }

    setIsSubmitting(false);
  };

  return (
    <div className="card p-4 mb-6">
      <form onSubmit={handleSubmit}>
        <div className="flex space-x-3">
          <img
            src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${user?.name}&background=0ea5e9&color=fff`}
            alt={user?.name}
            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
          />

          <div className="flex-1">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's on your mind?"
              className="w-full resize-none border-0 focus:ring-0 focus:outline-none text-gray-900 placeholder-gray-500"
              rows="3"
              maxLength={2000}
            />

            {/* Image Preview */}
            {imagePreview && (
              <div className="relative mt-3">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="rounded-lg max-h-64 object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-1 bg-gray-900 bg-opacity-75 rounded-full text-white hover:bg-opacity-100 transition-all"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center space-x-2">
                <label
                  htmlFor="image-upload"
                  className="p-2 text-primary-600 hover:bg-primary-50 rounded-full cursor-pointer transition-colors"
                >
                  <FiImage className="w-5 h-5" />
                </label>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || (!text.trim() && !image)}
                className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
