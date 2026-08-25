import React from 'react';
import { format } from 'date-fns';
import { Shield, Smartphone, Monitor, Trash2 } from 'lucide-react';
import Button from '../Button/Button';

const DeviceCard = ({ device, onRemove }) => {
  const isMobile = device.os && (device.os.toLowerCase().includes('android') || device.os.toLowerCase().includes('ios'));

  return (
    <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400">
          {isMobile ? <Smartphone size={24} /> : <Monitor size={24} />}
        </div>
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            {device.name || `${device.os} - ${device.browser}`}
          </h4>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {device.location || 'Unknown Location'} • {device.ipAddress}
          </p>
          <div className="text-xs text-gray-400 mt-2 flex flex-col gap-1">
            <span>First seen: {format(new Date(device.firstLogin), 'MMM d, yyyy')}</span>
            <span>Last active: {format(new Date(device.lastActive), 'MMM d, yyyy h:mm a')}</span>
          </div>
        </div>
      </div>
      <Button variant="danger" size="sm" onClick={() => onRemove(device._id)} className="flex items-center gap-2 self-end sm:self-auto">
        <Trash2 size={16} /> Remove Device
      </Button>
    </div>
  );
};

export default DeviceCard;
