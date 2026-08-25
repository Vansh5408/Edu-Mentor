import React, { useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';

const BlogPage = () => {
  const { blogPosts, fetchBlogPosts, loading, error } = useCMS();

  useEffect(() => {
    fetchBlogPosts();
  }, [fetchBlogPosts]);

  if (loading) return <div>Loading blog...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-center text-gray-900">EduMentor Blog</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {blogPosts.map((post) => (
          <div key={post._id} className="bg-white rounded-lg shadow-md overflow-hidden">
            {post.featuredImage && (
              <img src={post.featuredImage} alt={post.title} className="w-full h-48 object-cover" />
            )}
            <div className="p-6">
              <span className="text-sm text-blue-600 font-semibold">{post.category?.name || 'Uncategorized'}</span>
              <h2 className="text-2xl font-bold mt-2 mb-4 hover:text-blue-500 cursor-pointer">
                  <a href={`/blog/${post.slug}`}>{post.title}</a>
              </h2>
              <p className="text-gray-600 mb-4">{post.excerpt}</p>
              <div className="flex items-center text-sm text-gray-500">
                <span>By {post.author?.user?.firstName} {post.author?.user?.lastName}</span>
                <span className="mx-2">•</span>
                <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
                <span className="mx-2">•</span>
                <span>{post.readingTime} min read</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BlogPage;
