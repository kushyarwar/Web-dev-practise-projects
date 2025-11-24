import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getFeedPosts, clearPosts } from '../features/posts/postsSlice';
import { getSuggestedUsers } from '../features/users/usersSlice';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import InfiniteScroll from 'react-infinite-scroll-component';
import { FiLoader } from 'react-icons/fi';

const Home = () => {
  const dispatch = useDispatch();
  const { posts, isLoading, hasMore, page } = useSelector((state) => state.posts);
  const { suggestions } = useSelector((state) => state.users);

  useEffect(() => {
    dispatch(clearPosts());
    dispatch(getFeedPosts({ page: 1 }));
    dispatch(getSuggestedUsers());
  }, [dispatch]);

  const loadMore = () => {
    if (hasMore && !isLoading) {
      dispatch(getFeedPosts({ page: page + 1 }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Feed */}
        <div className="lg:col-span-2">
          <CreatePost />

          {isLoading && posts.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <FiLoader className="w-8 h-8 animate-spin text-primary-600" />
            </div>
          ) : posts.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-gray-600 mb-4">No posts in your feed yet</p>
              <p className="text-sm text-gray-500">Follow some users to see their posts here!</p>
            </div>
          ) : (
            <InfiniteScroll
              dataLength={posts.length}
              next={loadMore}
              hasMore={hasMore}
              loader={
                <div className="flex justify-center py-4">
                  <FiLoader className="w-6 h-6 animate-spin text-primary-600" />
                </div>
              }
              endMessage={
                <p className="text-center text-gray-500 py-4 text-sm">
                  You've seen all posts
                </p>
              }
            >
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </InfiniteScroll>
          )}
        </div>

        {/* Sidebar */}
        <div className="hidden lg:block">
          <div className="card p-4 sticky top-20">
            <h2 className="font-bold text-gray-900 mb-4">Suggested Users</h2>

            {suggestions.length === 0 ? (
              <p className="text-sm text-gray-500">No suggestions available</p>
            ) : (
              <div className="space-y-4">
                {suggestions.map((user) => (
                  <div key={user._id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <img
                        src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name}&background=0ea5e9&color=fff`}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          @{user.username}
                        </p>
                      </div>
                    </div>
                    <button className="btn btn-primary text-sm py-1 px-3 whitespace-nowrap">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
