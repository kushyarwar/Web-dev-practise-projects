import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getUserProfile, followUser, unfollowUser } from '../features/users/usersSlice';
import PostCard from '../components/PostCard';
import { FiCalendar, FiMapPin, FiLink } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Profile = () => {
  const { username } = useParams();
  const dispatch = useDispatch();
  const { currentProfile, isLoading } = useSelector((state) => state.users);
  const { user: currentUser } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('posts');

  useEffect(() => {
    dispatch(getUserProfile(username));
  }, [username, dispatch]);

  const handleFollow = async () => {
    try {
      if (currentProfile?.user?.isFollowing) {
        await dispatch(unfollowUser(currentProfile.user._id)).unwrap();
        toast.success('Unfollowed successfully');
      } else {
        await dispatch(followUser(currentProfile.user._id)).unwrap();
        toast.success('Following successfully');
      }
      // Refresh profile
      dispatch(getUserProfile(username));
    } catch (error) {
      toast.error(error || 'Action failed');
    }
  };

  if (isLoading || !currentProfile) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const { user, posts } = currentProfile;
  const isOwnProfile = currentUser?._id === user._id;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Profile Header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <img
            src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name}&background=0ea5e9&color=fff&size=128`}
            alt={user.name}
            className="w-24 h-24 rounded-full object-cover"
          />

          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                <p className="text-gray-600">@{user.username}</p>
              </div>

              {!isOwnProfile && (
                <button
                  onClick={handleFollow}
                  className={`mt-2 sm:mt-0 btn ${
                    user.isFollowing ? 'btn-secondary' : 'btn-primary'
                  }`}
                >
                  {user.isFollowing ? 'Unfollow' : 'Follow'}
                </button>
              )}
            </div>

            {user.bio && (
              <p className="text-gray-700 mb-3">{user.bio}</p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <FiCalendar className="w-4 h-4" />
                <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex gap-4 mt-3 text-sm">
              <div>
                <span className="font-bold text-gray-900">{user.postsCount || 0}</span>
                <span className="text-gray-600 ml-1">Posts</span>
              </div>
              <div>
                <span className="font-bold text-gray-900">{user.followersCount || 0}</span>
                <span className="text-gray-600 ml-1">Followers</span>
              </div>
              <div>
                <span className="font-bold text-gray-900">{user.followingCount || 0}</span>
                <span className="text-gray-600 ml-1">Following</span>
              </div>
            </div>

            {user.skills && user.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {user.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="badge bg-primary-100 text-primary-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('posts')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'posts'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
            }`}
          >
            Posts
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'about'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
            }`}
          >
            About
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'posts' ? (
        posts && posts.length > 0 ? (
          posts.map((post) => <PostCard key={post._id} post={post} />)
        ) : (
          <div className="card p-8 text-center">
            <p className="text-gray-600">No posts yet</p>
          </div>
        )
      ) : (
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">About</h2>
          <div className="space-y-3 text-gray-700">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Username:</strong> @{user.username}</p>
            <p><strong>Email:</strong> {user.email}</p>
            {user.bio && <p><strong>Bio:</strong> {user.bio}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
