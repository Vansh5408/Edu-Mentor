import React from 'react';

const ActivityCard = ({ type, title, timestamp, icon, iconBg = "bg-blue-100", iconColor = "text-blue-600" }) => {
  return (
    <div className="flex gap-4 relative">
      {}
      <div className="absolute left-6 top-10 bottom-[-1rem] w-px bg-gray-200"></div>
      
      <div className={`w-12 h-12 rounded-full ${iconBg} ${iconColor} flex items-center justify-center flex-shrink-0 z-10 border-4 border-white`}>
        {icon}
      </div>
      
      <div className="pb-6 pt-1">
        <h4 className="text-gray-900 font-medium text-sm">
          <span className="font-bold">{type}</span>: {title}
        </h4>
        <span className="text-xs text-gray-500">{timestamp}</span>
      </div>
    </div>
  );
};

export default ActivityCard;
