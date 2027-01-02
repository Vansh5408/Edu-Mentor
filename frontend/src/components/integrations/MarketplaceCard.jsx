import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Star } from 'lucide-react';

const MarketplaceCard = ({ plugin }) => {
  return (
    <Link 
      to={`/admin/integrations/marketplace/${plugin._id}`}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow p-6 flex flex-col group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-sm group-hover:scale-105 transition-transform">
          {(plugin?.name || '?').charAt(0).toUpperCase()}
        </div>
        {plugin?.developer?.name === 'EduMentor Official' && (
          <span title="Verified Integration">
            <ShieldCheck className="w-5 h-5 text-green-500" />
          </span>
        )}
      </div>
      
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 group-hover:text-blue-600 transition-colors">
        {plugin?.name || 'Unnamed Integration'}
      </h3>
      
      <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">
        {plugin?.description || 'No description provided.'}
      </p>
      
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 text-sm">
        <span className="text-gray-500">{plugin?.categories?.[0] || 'Uncategorized'}</span>
        {plugin?.rating != null && Number.isFinite(Number(plugin.rating)) && (
          <span className="flex items-center text-gray-700 dark:text-gray-300">
            <Star className="w-4 h-4 text-yellow-400 mr-1 fill-current" />
            {Number(plugin.rating).toFixed(1)}
          </span>
        )}
      </div>
    </Link>
  );
};

export default MarketplaceCard;
