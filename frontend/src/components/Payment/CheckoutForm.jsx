import React, { useState } from 'react';
import { FiCreditCard, FiLock, FiLoader } from 'react-icons/fi';
import { createPayment } from '../../services/Payment/paymentService';

const isSafeCheckoutUrl = (url) => {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const CheckoutForm = ({ order, onSuccess, onError }) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!order?._id) {
      onError?.('Invalid order details.');
      return;
    }
    setLoading(true);
    try {
      const session = await createPayment(order._id, 'mock');
      const checkoutUrl = session?.checkoutUrl || session?.data?.checkoutUrl;
      if (isSafeCheckoutUrl(checkoutUrl)) {
        window.location.assign(checkoutUrl);
        return;
      }
      if (session?.status === 'Success' || session?.success) {
        onSuccess?.(session);
        setLoading(false);
        return;
      }
      throw new Error('Payment checkout session is not configured or unavailable.');
    } catch (err) {
      onError?.(err?.response?.data?.message || err?.message || 'Payment failed');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <FiCreditCard className="text-blue-500 text-xl" />
        <h3 className="font-bold text-lg text-gray-900 dark:text-white">Payment Method</h3>
      </div>
      
      {}
      <div className="mb-6 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 opacity-60 pointer-events-none">
        <p className="text-sm font-semibold mb-2">Card details</p>
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
        <div className="flex gap-2">
          <div className="h-10 w-1/2 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-10 w-1/2 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
      
      <p className="text-sm text-gray-500 mb-6 flex items-center gap-2">
        <FiLock className="text-green-500" /> Payments are securely processed.
      </p>

      <button
        onClick={handlePayment}
        disabled={loading}
        className="w-full py-4 bg-gray-900 hover:bg-black dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-lg font-bold flex justify-center items-center gap-2 transition-colors disabled:opacity-50"
      >
        {loading ? <FiLoader className="animate-spin" /> : `Pay $${order.finalAmount}`}
      </button>
    </div>
  );
};

export default CheckoutForm;
