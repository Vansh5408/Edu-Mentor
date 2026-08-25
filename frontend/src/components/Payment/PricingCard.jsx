import React from 'react';
import { FiCheck } from 'react-icons/fi';
import { usePayment } from '../../context/PaymentContext';

const PricingCard = ({ product, recommended }) => {
  const { addToCart, cart } = usePayment();
  const inCart = cart.some(p => p._id === product._id);

  return (
    <div className={`relative bg-white dark:bg-gray-800 rounded-2xl p-8 border ${recommended ? 'border-blue-500 shadow-xl scale-105 z-10' : 'border-gray-200 dark:border-gray-700 shadow-sm'} flex flex-col`}>
      {recommended && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
          Most Popular
        </div>
      )}
      
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{product.title}</h3>
        <p className="text-gray-500 text-sm h-10">{product.description}</p>
      </div>

      <div className="mb-6 flex items-end gap-2">
        <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
          ${product.discountPrice || product.price}
        </span>
        {product.discountPrice && (
          <span className="text-lg text-gray-400 line-through mb-1">${product.price}</span>
        )}
        {product.type === 'Subscription' && <span className="text-gray-500 mb-1">/ month</span>}
      </div>

      <button 
        onClick={() => addToCart(product)}
        disabled={inCart}
        className={`w-full py-3 rounded-lg font-bold transition-colors ${
          inCart 
            ? 'bg-green-500 text-white cursor-not-allowed' 
            : recommended 
              ? 'bg-blue-600 hover:bg-blue-700 text-white' 
              : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white'
        }`}
      >
        {inCart ? 'Added to Cart' : 'Choose Plan'}
      </button>
      
      <div className="mt-8 space-y-4 flex-1">
        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
          <FiCheck className="text-green-500 flex-shrink-0" />
          <span>Full Course Access</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
          <FiCheck className="text-green-500 flex-shrink-0" />
          <span>Priority Support</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
          <FiCheck className="text-green-500 flex-shrink-0" />
          <span>Community Access</span>
        </div>
      </div>
    </div>
  );
};

export default PricingCard;
