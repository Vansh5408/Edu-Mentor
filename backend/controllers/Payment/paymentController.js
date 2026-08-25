const OrderService = require('../../services/Payment/orderService');
const PaymentService = require('../../services/Payment/paymentService');
const SubscriptionService = require('../../services/Payment/subscriptionService');
const InvoiceService = require('../../services/Payment/invoiceService');
const Product = require('../../models/Payment/productModel');

exports.getProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ status: 'Active' });
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

exports.createOrder = async (req, res, next) => {
  try {
    const { items, couponCode } = req.body; 
    
    const order = await OrderService.createOrder(req.user.id, items, couponCode);
    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

exports.getUserOrders = async (req, res, next) => {
  try {
    const orders = await OrderService.getUserOrders(req.user.id);
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.createPayment = async (req, res, next) => {
  try {
    const { orderId, provider } = req.body;
    const session = await PaymentService.createPaymentSession(orderId, provider);
    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { transactionId } = req.body;
    const payment = await PaymentService.verifyPaymentStatus(transactionId);
    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

exports.webhook = async (req, res, next) => {
  try {
    const provider = req.params.provider || 'mock';
    const result = await PaymentService.handleWebhook(req, provider);
    res.status(200).json(result);
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
};

exports.getSubscriptions = async (req, res, next) => {
  try {
    const subs = await SubscriptionService.getActiveSubscriptions(req.user.id);
    res.status(200).json({ success: true, data: subs });
  } catch (error) {
    next(error);
  }
};

exports.getInvoices = async (req, res, next) => {
  try {
    const invoices = await InvoiceService.getUserInvoices(req.user.id);
    res.status(200).json({ success: true, data: invoices });
  } catch (error) {
    next(error);
  }
};
