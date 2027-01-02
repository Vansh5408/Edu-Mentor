import React, { useEffect, useRef } from 'react';
import { usePayment } from '../../context/PaymentContext';
import PricingCard from '../../components/Payment/PricingCard';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import { FiLoader, FiShield } from 'react-icons/fi';

const PricingPage = () => {
  const { products, fetchProducts, loading, error } = usePayment() || {};
  const safeProducts = Array.isArray(products) ? products : [];
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!fetchedRef.current && fetchProducts) {
      fetchedRef.current = true;
      fetchProducts();
    }
  }, [fetchProducts]);

  const subscriptionProducts = safeProducts.filter((p) => p?.type === 'Subscription');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3">
            Plans &amp; Pricing
          </span>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-14">
            Choose the plan that best fits your CBSE &amp; ICSE learning goals. No hidden fees, cancel anytime.
          </p>

          {error && (
            <div className="max-w-xl mx-auto mb-8 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-20">
              <FiLoader className="animate-spin text-4xl text-indigo-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
              {subscriptionProducts.length > 0 ? (
                subscriptionProducts.map((product, idx) => (
                  <PricingCard
                    key={product._id}
                    product={product}
                    recommended={idx === 1 || product.title?.toLowerCase().includes('pro')}
                  />
                ))
              ) : (
                <div className="col-span-3 bg-white border border-slate-200 rounded-2xl p-10 text-slate-600 text-base">
                  All core CBSE &amp; ICSE practice tests are currently free to try. Premium cohort plans will appear here soon.
                </div>
              )}
            </div>
          )}

          <div className="mt-16 flex flex-col items-center justify-center text-slate-500">
            <FiShield className="text-4xl text-emerald-500 mb-3" />
            <p className="font-bold text-slate-900">Secure Payments</p>
            <p className="text-sm">Bank-level encryption protects your transactions.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PricingPage;
