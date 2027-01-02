import React, { useEffect, useState } from 'react';
import { FiDollarSign, FiTrendingUp, FiCreditCard, FiAlertCircle } from 'react-icons/fi';
import api from '../../services/apiClient';

const formatAmount = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const RevenueDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchMetrics = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/finance/dashboard');
        if (!active) return;
        const data = res?.data?.data ?? res?.data ?? null;
        if (data && typeof data === 'object') {
          setMetrics(data);
        } else {
          setMetrics(null);
        }
      } catch (err) {
        if (!active) return;
        setMetrics(null);
        setError(
          err?.response?.data?.message ||
            'Revenue analytics are currently unavailable or not configured for this account.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchMetrics();
    return () => {
      active = false;
    };
  }, []);

  const cards = metrics
    ? [
        { title: 'Total Revenue', value: formatAmount(metrics.totalRevenue), icon: <FiDollarSign /> },
        { title: 'Monthly Revenue', value: formatAmount(metrics.monthlyRevenue), icon: <FiTrendingUp /> },
        { title: 'Total Expenses', value: formatAmount(metrics.totalExpenses), icon: <FiCreditCard /> },
        {
          title: 'Net Profit',
          value: formatAmount(metrics.netProfit),
          subtitle: metrics.profitMargin != null ? `Profit Margin: ${metrics.profitMargin}%` : null,
          icon: <FiTrendingUp />,
        },
        { title: 'Outstanding Payments', value: formatAmount(metrics.outstandingPayments), icon: <FiAlertCircle /> },
      ]
    : [];

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Revenue &amp; Billing Dashboard</h1>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : error || !metrics ? (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-8 text-center">
          <FiAlertCircle className="text-4xl text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-amber-900 dark:text-amber-200 mb-1">
            Revenue analytics unavailable
          </h2>
          <p className="text-sm text-amber-800 dark:text-amber-300 max-w-lg mx-auto">
            {error || 'No billing metrics are available yet.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {cards.map((m) => (
              <div key={m.title} className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{m.title}</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{m.value}</h3>
                  {m.subtitle && <span className="text-xs font-medium text-gray-500">{m.subtitle}</span>}
                </div>
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg flex items-center justify-center text-xl shrink-0">
                  {m.icon}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm min-h-[260px] flex items-center justify-center">
            <div className="text-center">
              <FiTrendingUp className="text-5xl text-gray-300 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-1">
                Historical Revenue Chart Not Yet Configured
              </h2>
              <p className="text-sm text-gray-500">
                Time-series revenue breakdowns will appear once historical reporting endpoints are enabled.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RevenueDashboard;
