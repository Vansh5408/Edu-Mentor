import React from 'react';

const SEOEditor = ({ seoData, setSeoData }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setSeoData({ ...seoData, [name]: value });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
      <h3 className="text-xl font-bold text-gray-800 mb-4">SEO Settings</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">SEO Title</label>
          <input 
            type="text" 
            name="title" 
            value={seoData?.title || ''} 
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-md focus:ring-blue-500"
            placeholder="Max 60 characters recommended"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
          <textarea 
            name="description" 
            value={seoData?.description || ''} 
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-md focus:ring-blue-500"
            rows="3"
            placeholder="Max 160 characters recommended"
          ></textarea>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Canonical URL</label>
          <input 
            type="text" 
            name="canonicalUrl" 
            value={seoData?.canonicalUrl || ''} 
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-md focus:ring-blue-500"
            placeholder="https://example.com/page"
          />
        </div>
      </div>
    </div>
  );
};

export default SEOEditor;
