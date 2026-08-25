import React from 'react';
import { useCMS } from '../../../../context/CMSContext';

const CMSDashboard = () => {
  const { pages, blogPosts, loading } = useCMS();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">CMS Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-700">Total Pages</h2>
          <p className="text-4xl font-bold text-blue-600 mt-2">{pages.length || 0}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-700">Blog Posts</h2>
          <p className="text-4xl font-bold text-green-600 mt-2">{blogPosts.length || 0}</p>
        </div>
        {}
      </div>
      
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
              <ul className="space-y-2 text-blue-600">
                  <li><a href="/admin/cms/pages/new">Create New Page</a></li>
                  <li><a href="/admin/cms/blog/new">Write Blog Post</a></li>
                  <li><a href="/admin/cms/announcements/new">Post Announcement</a></li>
              </ul>
          </div>
      </div>
    </div>
  );
};

export default CMSDashboard;
