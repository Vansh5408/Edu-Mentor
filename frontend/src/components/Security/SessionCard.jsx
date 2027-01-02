import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Monitor, Smartphone, Globe, XCircle } from 'lucide-react';
import Button from '../Button/Button';

const formatLastActive = (value) => {
  if (!value) return 'Unknown';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown' : formatDistanceToNow(date, { addSuffix: true });
};

const SessionCard = ({ session, onTerminate, isCurrent }) => {
  const osLower = String(session?.os || '').toLowerCase();
  const isMobile = osLower.includes('android') || osLower.includes('ios');
  
  return (
    <div className={`p-4 rounded-xl border ${isCurrent ? 'border-primary-500 bg-primary-50' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'} flex items-center justify-between`}>
      <div className="flex items-center gap-4">
        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400">
          {isMobile ? <Smartphone size={24} /> : <Monitor size={24} />}
        </div>
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            {session?.os || 'Unknown OS'} - {session?.browser || 'Unknown Browser'}
            {isCurrent && <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">Current</span>}
          </h4>
          <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
            <Globe size={14} /> {session?.location || 'Unknown Location'} • {session?.ipAddress || 'Unknown IP'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Last active {formatLastActive(session?.lastActive)}
          </p>
        </div>
      </div>
      {!isCurrent && (
        <Button variant="danger" size="sm" onClick={() => onTerminate?.(session?._id)} className="flex items-center gap-2">
          <XCircle size={16} /> Terminate
        </Button>
      )}
    </div>
  );
};

export default SessionCard;
