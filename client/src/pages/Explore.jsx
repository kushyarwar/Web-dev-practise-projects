import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getExplorePosts, clearPosts } from '../features/posts/postsSlice';
import PostCard from '../components/PostCard';
import InfiniteScroll from 'react-infinite-scroll-component';
import { FiLoader, FiTrendingUp } from 'react-icons/fi';

const Explore = () => {
  const dispatch = useDispatch();
  const { posts, isLoading, hasMore, page } = useSelector((state) => state.posts);

  useEffect(() => {
    dispatch(clearPosts());
    dispatch(getExplorePosts({ page: 1 }));
  }, [dispatch]);

  const loadMore = () => {
    if (hasMore && !isLoading) {
      dispatch(getExplorePosts({ page: page + 1 }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-2 mb-2">
          <FiTrendingUp className="w-6 h-6 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Explore</h1>
        </div>
        <p className="text-gray-600">Discover trending posts from the developer community</p>
      </div>

      {/* Posts */}
      {isLoading && posts.length === 0 ? (
        <div className="flex justify-center items-center py-12">
          <FiLoader className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      ) : posts.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-gray-600">No posts to explore yet</p>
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
              You've explored all posts
            </p>
          }
        >
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </InfiniteScroll>
      )}
    </div>
  );
};

export default Explore;
