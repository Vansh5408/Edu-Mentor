import React from 'react';
import { Link } from 'react-router-dom';
import { useCMS } from '../../../../context/CMSContext';

const CMSDashboard = () => {
  const { pages, blogPosts, loading } = useCMS();

  if (loading) return <div className="p-6">Loading CMS Dashboard...</div>;

  const pageCount = Array.isArray(pages) ? pages.length : 0;
  const blogCount = Array.isArray(blogPosts) ? blogPosts.length : 0;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">CMS Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-700">Total Pages</h2>
          <p className="text-4xl font-bold text-blue-600 mt-2">{pageCount}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-700">Blog Posts</h2>
          <p className="text-4xl font-bold text-green-600 mt-2">{blogCount}</p>
        </div>
        {}
      </div>
      
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
              <ul className="space-y-2 text-blue-600">
                  <li><Link to="/admin/cms/pages/new" className="hover:underline">Create New Page</Link></li>
                  <li><Link to="/admin/cms/blog/new" className="hover:underline">Write Blog Post</Link></li>
                  <li><Link to="/admin/cms/announcements/new" className="hover:underline">Post Announcement</Link></li>
              </ul>
          </div>
      </div>
    </div>
  );
};

export default CMSDashboard;
