const OrderService = require('../../services/Payment/orderService');
const PaymentService = require('../../services/Payment/paymentService');
const SubscriptionService = require('../../services/Payment/subscriptionService');
const InvoiceService = require('../../services/Payment/invoiceService');
const Product = require('../../models/Payment/productModel');
const logger = require('../../utils/logger');

const getUserId = (req) => req.user?.id || req.user?._id;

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
    const order = await OrderService.createOrder(getUserId(req), items, couponCode);
    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

exports.getUserOrders = async (req, res, next) => {
  try {
    const orders = await OrderService.getUserOrders(getUserId(req));
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.createPayment = async (req, res, next) => {
  try {
    const { orderId, provider } = req.body;
    const session = await PaymentService.createPaymentSession(orderId, provider, getUserId(req));
    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { transactionId } = req.body;
    const payment = await PaymentService.verifyPaymentStatus(transactionId, getUserId(req));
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
    logger.error('Webhook error: %s', error.message);
    const status = error.statusCode && error.statusCode >= 400 && error.statusCode < 600 ? error.statusCode : 400;
    res.status(status).json({ success: false, message: error.isOperational ? error.message : 'Webhook processing failed' });
  }
};

exports.getSubscriptions = async (req, res, next) => {
  try {
    const subs = await SubscriptionService.getActiveSubscriptions(getUserId(req));
    res.status(200).json({ success: true, data: subs });
  } catch (error) {
    next(error);
  }
};

exports.getInvoices = async (req, res, next) => {
  try {
    const invoices = await InvoiceService.getUserInvoices(getUserId(req));
    res.status(200).json({ success: true, data: invoices });
  } catch (error) {
    next(error);
  }
};
