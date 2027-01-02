import React, { useState } from 'react';
import { usePayment } from '../../context/PaymentContext';
import Cart from '../../components/Payment/Cart';
import CouponInput from '../../components/Payment/CouponInput';
import CheckoutForm from '../../components/Payment/CheckoutForm';
import { createOrder as apiCreateOrder } from '../../services/Payment/paymentService';
import { FiAlertCircle } from 'react-icons/fi';

const CourseCheckout = () => {
  const { cart, clearCart } = usePayment() || {};
  const safeCart = Array.isArray(cart) ? cart : [];
  const [order, setOrder] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateOrder = async () => {
    if (safeCart.length === 0) return;
    setLoading(true);
    setError('');
    try {
      const items = safeCart.map((p) => ({ productId: p._id || p.id }));
      const newOrder = await apiCreateOrder(items, couponCode);
      const resolvedOrder = newOrder?.data ?? newOrder;
      if (!resolvedOrder || (!resolvedOrder._id && !resolvedOrder.id)) {
        setError('Order creation returned an unexpected response. Please try again.');
        return;
      }
      setOrder(resolvedOrder);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    clearCart?.();
    // Redirect to success page or dashboard handled in form
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-8">Checkout</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Cart />
            
            {!order && safeCart.length > 0 && (
              <CouponInput onApply={(code) => setCouponCode(code)} disabled={loading} />
            )}
            
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2">
                <FiAlertCircle />
                <span>{error}</span>
              </div>
            )}
          </div>
          
          <div>
            {!order ? (
              <button 
                onClick={handleCreateOrder}
                disabled={safeCart.length === 0 || loading}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Proceed to Payment'}
              </button>
            ) : (
              <CheckoutForm 
                order={order} 
                onSuccess={handlePaymentSuccess} 
                onError={(err) => setError(err)} 
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCheckout;
