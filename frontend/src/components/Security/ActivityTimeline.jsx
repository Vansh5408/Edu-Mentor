import React from 'react';
import { Shield, Clock } from 'lucide-react';
import { format } from 'date-fns';

const formatSafeDate = (value) => {
  if (!value) return 'Unknown date';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown date' : format(date, 'MMM d, yyyy h:mm a');
};

const ActivityTimeline = ({ activities }) => {
  const safeActivities = Array.isArray(activities) ? activities : [];
  if (!safeActivities.length) {
    return <p className="text-gray-500 dark:text-gray-400 p-4">No recent activity found.</p>;
  }

  return (
    <div className="relative border-l border-gray-200 dark:border-gray-700 ml-3">
      {safeActivities.map((activity, index) => (
        <div key={activity._id || index} className="mb-6 ml-6">
          <span className="absolute flex items-center justify-center w-6 h-6 bg-primary-100 rounded-full -left-3 ring-8 ring-white dark:ring-gray-900 dark:bg-primary-900">
            <Shield className="w-3 h-3 text-primary-600 dark:text-primary-400" />
          </span>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between">
            <h3 className="flex items-center mb-1 text-sm font-semibold text-gray-900 dark:text-white">
              {activity.activityType}
            </h3>
            <time className="block mb-2 text-xs font-normal leading-none text-gray-400 dark:text-gray-500 flex items-center gap-1">
              <Clock size={12} />
              {formatSafeDate(activity.createdAt)}
            </time>
          </div>
          <p className="text-sm font-normal text-gray-500 dark:text-gray-400">{activity.description}</p>
          {activity.ipAddress && (
            <p className="text-xs text-gray-400 mt-1">IP: {activity.ipAddress}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default ActivityTimeline;
