import React, { useState } from 'react';
import { usePayment } from '../../context/PaymentContext';
import { FiX, FiShoppingCart, FiCreditCard } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const { cart, removeFromCart } = usePayment();
  const navigate = useNavigate();
  
  const safeCart = Array.isArray(cart) ? cart : [];
  const total = safeCart.reduce((acc, item) => acc + (Number(item?.discountPrice ?? item?.price) || 0), 0);

  if (safeCart.length === 0) {
    return (
      <div className="p-8 text-center bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <FiShoppingCart className="text-4xl text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">Your cart is empty</h3>
        <p className="text-sm text-gray-500 mb-6">Explore our courses and find the perfect plan for you.</p>
        <button onClick={() => navigate('/pricing')} className="text-blue-600 font-medium hover:underline">
          View Pricing Plans
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <FiShoppingCart /> Your Cart ({safeCart.length})
        </h2>
      </div>
      
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-96 overflow-y-auto">
        {safeCart.map(item => (
          <div key={item._id} className="p-4 flex items-center justify-between gap-4">
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">{item.title}</h4>
              <p className="text-xs text-gray-500">{item.type}</p>
            </div>
            <div className="font-bold text-gray-900 dark:text-white">
              ${item.discountPrice || item.price}
            </div>
            <button 
              onClick={() => removeFromCart(item._id)}
              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
            >
              <FiX />
            </button>
          </div>
        ))}
      </div>
      
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <span className="font-bold text-gray-700 dark:text-gray-300">Total</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white">${total.toFixed(2)}</span>
        </div>
        <button 
          onClick={() => navigate('/checkout')}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex justify-center items-center gap-2 shadow-sm transition-colors"
        >
          <FiCreditCard /> Checkout
        </button>
      </div>
    </div>
  );
};

export default Cart;
