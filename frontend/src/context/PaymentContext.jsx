import React, { createContext, useContext, useState, useCallback } from 'react';
import * as paymentAPI from '../services/Payment/paymentService';

const PaymentContext = createContext();

export const usePayment = () => useContext(PaymentContext);

const toArray = (res) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
};

export const PaymentProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await paymentAPI.getProducts();
      setProducts(toArray(res));
    } catch {
      setError('Failed to fetch products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserData = useCallback(async () => {
    try {
      const [ordRes, subRes, invRes] = await Promise.all([
        paymentAPI.getUserOrders(),
        paymentAPI.getSubscriptions(),
        paymentAPI.getInvoices()
      ]);
      setOrders(toArray(ordRes));
      setSubscriptions(toArray(subRes));
      setInvoices(toArray(invRes));
    } catch (err) {
      console.error('Failed to fetch user billing data', err);
    }
  }, []);

  const addToCart = (product) => {
    if (!cart.find(p => p._id === product._id)) {
      setCart([...cart, product]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(p => p._id !== productId));
  };

  const clearCart = () => setCart([]);

  return (
    <PaymentContext.Provider value={{
      products,
      orders,
      subscriptions,
      invoices,
      cart,
      loading,
      error,
      fetchProducts,
      fetchUserData,
      addToCart,
      removeFromCart,
      clearCart
    }}>
      {children}
    </PaymentContext.Provider>
  );
};
