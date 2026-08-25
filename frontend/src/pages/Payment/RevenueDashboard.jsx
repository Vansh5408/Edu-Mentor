import React from 'react';
import { FiDollarSign, FiTrendingUp, FiCreditCard, FiUsers } from 'react-icons/fi';

const RevenueDashboard = () => {
  
  const metrics = [
    { title: 'Total Revenue', value: '$24,500', change: '+12%', icon: <FiDollarSign /> },
    { title: 'Active Subscriptions', value: '1,245', change: '+5%', icon: <FiUsers /> },
    { title: 'Successful Payments', value: '3,450', change: '+18%', icon: <FiCreditCard /> },
    { title: 'Avg. Order Value', value: '$85.00', change: '+2%', icon: <FiTrendingUp /> }
  ];

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Revenue & Billing Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((m, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{m.title}</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{m.value}</h3>
              <span className="text-xs font-medium text-green-500">{m.change} from last month</span>
            </div>
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg flex items-center justify-center text-xl">
              {m.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <FiTrendingUp className="text-6xl text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">Revenue Chart (Coming Soon)</h2>
          <p className="text-gray-500">Detailed analytics and graphical breakdown of transactions.</p>
        </div>
      </div>
    </div>
  );
};

export default RevenueDashboard;
