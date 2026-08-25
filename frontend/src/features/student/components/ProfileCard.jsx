import React from 'react';
import { FiEdit2, FiAward } from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/Button/Button';

const ProfileCard = () => {
  const { user } = useAuth();

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="h-24 bg-gradient-to-r from-blue-500 to-indigo-600 relative">
        <button className="absolute top-3 right-3 bg-white/20 hover:bg-white/30 p-2 rounded-full text-white transition-colors">
          <FiEdit2 size={16} />
        </button>
      </div>
      
      <div className="px-6 pb-6 text-center relative">
        <div className="w-20 h-20 bg-white rounded-full mx-auto -mt-10 mb-3 p-1 shadow-md">
          <div className="w-full h-full bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-3xl font-bold overflow-hidden">
            {user?.profileImage ? (
              <img src={user.profileImage} alt={user.fullName} className="w-full h-full object-cover" />
            ) : (
              (user?.fullName?.charAt(0) || 'S').toUpperCase()
            )}
          </div>
        </div>
        
        <h3 className="text-xl font-bold text-gray-900">{user?.fullName || 'Student Name'}</h3>
        <p className="text-gray-500 text-sm mb-4">Class 10 • Science Stream</p>
        
        <div className="flex justify-center items-center gap-2 bg-yellow-50 text-yellow-700 py-2 rounded-lg font-medium text-sm mb-6">
          <FiAward className="text-lg" />
          Gold Learner Badge
        </div>
        
        <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-6">
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wider font-bold mb-1">Total XP</p>
            <p className="text-lg font-bold text-gray-900">2,450</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wider font-bold mb-1">Rank</p>
            <p className="text-lg font-bold text-gray-900">#14</p>
          </div>
        </div>
        
        <Button variant="secondary" className="w-full mt-6 text-sm">View Full Profile</Button>
      </div>
    </div>
  );
};

export default ProfileCard;
