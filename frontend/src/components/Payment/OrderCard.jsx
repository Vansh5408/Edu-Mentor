import React from 'react';
import { FiBox, FiCheckCircle, FiClock, FiXCircle } from 'react-icons/fi';

const formatSafeDate = (val) => {
  if (!val) return 'Unknown date';
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? 'Unknown date' : d.toLocaleDateString();
};

const OrderCard = ({ order }) => {
  const products = Array.isArray(order?.products) ? order.products : [];
  const getStatusIcon = (status) => {
    switch(status) {
      case 'Fulfilled': return <FiCheckCircle className="text-green-500" />;
      case 'Pending':
      case 'Created': return <FiClock className="text-yellow-500" />;
      case 'Cancelled': return <FiXCircle className="text-red-500" />;
      default: return <FiBox className="text-blue-500" />;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden mb-4">
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center border-b border-gray-100 dark:border-gray-700">
        <div>
          <p className="text-xs text-gray-500 font-medium">ORDER #{order?.orderId || order?._id || '—'}</p>
          <p className="text-sm font-bold text-gray-900 dark:text-white">{formatSafeDate(order?.createdAt)}</p>
        </div>
        <div className="flex items-center gap-1.5 bg-white dark:bg-gray-800 px-3 py-1 rounded-full text-sm font-medium border border-gray-200 dark:border-gray-700">
          {getStatusIcon(order?.orderStatus)}
          <span>{order?.orderStatus || 'Pending'}</span>
        </div>
      </div>
      
      <div className="p-4 divide-y divide-gray-100 dark:divide-gray-700">
        {products.map((item, idx) => (
          <div key={item._id || idx} className="py-3 first:pt-0 last:pb-0 flex justify-between items-center">
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100">{item.product?.title || 'Unknown Product'}</p>
            </div>
            <p className="font-bold text-gray-900 dark:text-white">${Number(item.price) || 0}</p>
          </div>
        ))}
      </div>
      
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center border-t border-gray-100 dark:border-gray-700">
        <p className="text-sm text-gray-500">Total Amount</p>
        <p className="text-lg font-bold text-gray-900 dark:text-white">${Number(order?.finalAmount) || 0}</p>
      </div>
    </div>
  );
};

export default OrderCard;
