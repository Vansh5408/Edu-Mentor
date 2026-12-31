import React, { useEffect, useRef } from 'react';
import { usePayment } from '../../context/PaymentContext';
import OrderCard from '../../components/Payment/OrderCard';
import InvoiceViewer from '../../components/Payment/InvoiceViewer';
import { FiShoppingBag, FiFileText } from 'react-icons/fi';

const OrderHistory = () => {
  const { orders, invoices, fetchUserData } = usePayment();
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      fetchUserData();
    }
  }, [fetchUserData]);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Billing &amp; Orders</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4">
              <FiShoppingBag /> Order History
            </h2>

            {orders.length > 0 ? (
              orders.map((order) => (
                <OrderCard key={order._id} order={order} />
              ))
            ) : (
              <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center">
                <p className="text-slate-500">You have no previous orders.</p>
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4">
              <FiFileText /> Invoices
            </h2>

            <div className="space-y-4">
              {invoices.length > 0 ? (
                invoices.map((invoice) => (
                  <InvoiceViewer key={invoice._id} invoice={invoice} />
                ))
              ) : (
                <div className="p-6 bg-white rounded-2xl border border-slate-200 text-center text-sm">
                  <p className="text-slate-500">No invoices available.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;
