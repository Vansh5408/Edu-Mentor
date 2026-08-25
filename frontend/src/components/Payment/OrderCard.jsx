import React from 'react';
import { FiBox, FiCheckCircle, FiClock, FiXCircle } from 'react-icons/fi';

const OrderCard = ({ order }) => {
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
          <p className="text-xs text-gray-500 font-medium">ORDER #{order.orderId}</p>
          <p className="text-sm font-bold text-gray-900 dark:text-white">{new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="flex items-center gap-1.5 bg-white dark:bg-gray-800 px-3 py-1 rounded-full text-sm font-medium border border-gray-200 dark:border-gray-700">
          {getStatusIcon(order.orderStatus)}
          <span>{order.orderStatus}</span>
        </div>
      </div>
      
      <div className="p-4 divide-y divide-gray-100 dark:divide-gray-700">
        {order.products.map(item => (
          <div key={item._id} className="py-3 first:pt-0 last:pb-0 flex justify-between items-center">
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100">{item.product?.title || 'Unknown Product'}</p>
            </div>
            <p className="font-bold text-gray-900 dark:text-white">${item.price}</p>
          </div>
        ))}
      </div>
      
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center border-t border-gray-100 dark:border-gray-700">
        <p className="text-sm text-gray-500">Total Amount</p>
        <p className="text-lg font-bold text-gray-900 dark:text-white">${order.finalAmount}</p>
      </div>
    </div>
  );
};

export default OrderCard;
