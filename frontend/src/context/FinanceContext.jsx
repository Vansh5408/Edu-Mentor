import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

const FinanceContext = createContext(null);

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within FinanceProvider');
  return context;
};

export const FinanceProvider = ({ children }) => {
  const [dashboardMetrics, setDashboardMetrics] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/dashboard');
      setDashboardMetrics(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchInvoices = useCallback(async () => {
    try {
      const res = await api.get('/finance/invoices');
      setInvoices(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchExpenses = useCallback(async () => {
    try {
      const res = await api.get('/finance/expenses');
      setExpenses(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const createInvoice = async (invoiceData) => {
    setLoading(true);
    try {
      await api.post('/finance/invoices', invoiceData);
      await fetchInvoices();
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const createExpense = async (expenseData) => {
    setLoading(true);
    try {
      await api.post('/finance/expenses', expenseData);
      await fetchExpenses();
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const recordPayment = async (paymentData) => {
    setLoading(true);
    try {
      await api.post('/finance/payments', paymentData);
      await fetchInvoices(); 
      await fetchDashboardMetrics(); 
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const value = {
    dashboardMetrics, invoices, expenses,
    loading, error,
    fetchDashboardMetrics, fetchInvoices, fetchExpenses,
    createInvoice, createExpense, recordPayment
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};
