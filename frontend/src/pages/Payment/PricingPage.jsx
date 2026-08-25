import React, { useEffect } from 'react';
import { usePayment } from '../../context/PaymentContext';
import PricingCard from '../../components/Payment/PricingCard';
import { FiLoader, FiShield } from 'react-icons/fi';

const PricingPage = () => {
  const { products, fetchProducts, loading } = usePayment();

  useEffect(() => {
    fetchProducts();
    
  }, []);

  const subscriptionProducts = products.filter(p => p.type === 'Subscription');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
          Simple, transparent pricing
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-16">
          Choose the plan that best fits your learning goals. No hidden fees, cancel anytime.
        </p>

        {loading ? (
          <div className="flex justify-center py-20">
            <FiLoader className="animate-spin text-4xl text-blue-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
            {subscriptionProducts.length > 0 ? (
              subscriptionProducts.map((product, idx) => (
                <PricingCard 
                  key={product._id} 
                  product={product} 
                  recommended={idx === 1 || product.title.toLowerCase().includes('pro')} 
                />
              ))
            ) : (
              <div className="col-span-3 text-gray-500 text-lg py-10">No subscription plans available at the moment.</div>
            )}
          </div>
        )}

        <div className="mt-20 flex flex-col items-center justify-center text-gray-500">
          <FiShield className="text-4xl text-green-500 mb-4" />
          <p className="font-medium text-gray-900 dark:text-white">Secure Payments</p>
          <p className="text-sm">We use bank-level encryption to secure your transactions.</p>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
