import React, { useEffect } from 'react';
import { FiBookOpen } from 'react-icons/fi';
import { useCMS } from '../../context/CMSContext';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import SectionHeading from '../../components/home/SectionHeading';

const BlogPage = () => {
  const { blogPosts, fetchBlogPosts, loading, error } = useCMS() || {};
  const safeBlogPosts = Array.isArray(blogPosts) ? blogPosts : [];

  useEffect(() => {
    if (fetchBlogPosts) fetchBlogPosts();
  }, [fetchBlogPosts]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Resources"
            title="EduMentor Blog"
            subtitle="Study strategies, board exam prep checklists, and subject guides."
          />

          {loading ? (
            <div className="text-center py-16 text-slate-500">Loading articles...</div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-10 text-center max-w-lg mx-auto text-red-700 text-sm">
              {error}
            </div>
          ) : safeBlogPosts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <FiBookOpen className="mx-auto text-4xl text-slate-300 mb-3" />
              <h3 className="text-lg font-bold text-slate-900 mb-1">No articles published yet</h3>
              <p className="text-sm text-slate-500">New study guides and tips are coming soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {safeBlogPosts.map((post) => (
                <article
                  key={post._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
                >
                  {post.featuredImage && (
                    <img
                      src={post.featuredImage}
                      alt={post.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6 flex flex-col flex-grow">
                    <span className="text-xs text-indigo-600 font-bold uppercase tracking-wider">
                      {post.category?.name || 'Study Tips'}
                    </span>
                    <h2 className="text-xl font-bold mt-2 mb-3 text-slate-900">{post.title}</h2>
                    <p className="text-slate-600 text-sm mb-4 flex-grow">{post.excerpt}</p>
                    <div className="flex items-center text-xs text-slate-500 pt-3 border-t border-slate-100">
                      <span>
                        By {post.author?.user?.firstName || 'EduMentor'}{' '}
                        {post.author?.user?.lastName || ''}
                      </span>
                      {post.publishedAt && (
                        <>
                          <span className="mx-2">&bull;</span>
                          <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
                        </>
                      )}
                      {post.readingTime && (
                        <>
                          <span className="mx-2">&bull;</span>
                          <span>{post.readingTime} min read</span>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPage;
