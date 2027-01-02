const mongoose = require('mongoose');
const PaymentGatewayFactory = require('./PaymentGatewayFactory');
const Payment = require('../../models/Payment/paymentModel');
const Order = require('../../models/Payment/orderModel');
const Coupon = require('../../models/Payment/couponModel');
const SubscriptionService = require('./subscriptionService');
const InvoiceService = require('./invoiceService');
const CourseAccessService = require('./courseAccessService');
const AppError = require('../../utils/AppError');
const logger = require('../../utils/logger');

const isMockAllowed = () => (
  process.env.NODE_ENV !== 'production' || process.env.ALLOW_MOCK_PAYMENTS === 'true'
);

class PaymentService {
  static async createPaymentSession(orderId, providerName = 'mock', userId) {
    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
      throw new AppError('Valid orderId is required', 400);
    }
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const order = await Order.findById(orderId);
    if (!order) throw new AppError('Order not found', 404);
    if (String(order.user) !== String(userId)) {
      throw new AppError('Not authorized to pay for this order', 403);
    }
    if (order.paymentStatus === 'Completed') {
      throw new AppError('Order already paid', 400);
    }
    if (order.orderStatus === 'Cancelled') {
      throw new AppError('Order has been cancelled', 400);
    }

    const normalizedProvider = typeof providerName === 'string' ? providerName.trim().toLowerCase() : 'mock';
    const provider = PaymentGatewayFactory.getProvider(normalizedProvider);
    if (provider.name === 'MockProvider' && !isMockAllowed()) {
      throw new AppError('Mock payments are disabled in production', 403);
    }

    const session = await provider.createPaymentSession(order);

    await Payment.create({
      order: order._id,
      transactionId: session.transactionId,
      gateway: normalizedProvider,
      amount: session.amount,
      currency: session.currency,
      status: 'Pending'
    });

    return session;
  }

  static async handleWebhook(req, providerName = 'mock') {
    const normalizedProvider = typeof providerName === 'string' ? providerName.trim().toLowerCase() : 'mock';
    const provider = PaymentGatewayFactory.getProvider(normalizedProvider);
    if (provider.name === 'MockProvider' && !isMockAllowed()) {
      throw new AppError('Mock payment webhooks are disabled in production', 403);
    }

    const payload = await provider.verifyWebhook(req);
    if (!payload || typeof payload.event !== 'string' || typeof payload.transactionId !== 'string') {
      throw new AppError('Invalid webhook payload', 400);
    }

    const payment = await Payment.findOne({ transactionId: payload.transactionId });
    if (!payment) {
      throw new AppError('Transaction not found', 404);
    }
    if (payment.gateway && payment.gateway.toLowerCase() !== normalizedProvider) {
      throw new AppError('Webhook provider mismatch', 400);
    }

    if (payload.event === 'payment.success') {
      if (payload.amount !== undefined && Number(payload.amount) !== Number(payment.amount)) {
        throw new AppError('Webhook payment amount mismatch', 400);
      }
      await this.fulfillPayment(payload.transactionId, payload);
    } else if (payload.event === 'payment.failed') {
      await this.failPayment(payload.transactionId, payload);
    }

    return { received: true };
  }

  static async verifyPaymentStatus(transactionId, userId) {
    if (!transactionId || typeof transactionId !== 'string') {
      throw new AppError('Valid transactionId is required', 400);
    }
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const payment = await Payment.findOne({ transactionId }).populate('order');
    if (!payment) throw new AppError('Transaction not found', 404);
    if (!payment.order || String(payment.order.user) !== String(userId)) {
      throw new AppError('Not authorized to verify this transaction', 403);
    }

    if (payment.status === 'Pending') {
      const provider = PaymentGatewayFactory.getProvider(payment.gateway || 'mock');
      if (provider.name === 'MockProvider' && !isMockAllowed()) {
        throw new AppError('Mock payment verification is disabled in production', 403);
      }

      if (typeof provider.verifyTransaction === 'function') {
        const verification = await provider.verifyTransaction(transactionId);
        if (verification && verification.verified === true && verification.status === 'succeeded') {
          await this.fulfillPayment(transactionId, verification);
        } else if (verification && verification.status === 'failed') {
          await this.failPayment(transactionId, verification);
        }
      }
    }

    return Payment.findOne({ transactionId }).populate('order');
  }

  static async fulfillPayment(transactionId, gatewayResponse) {
    const payment = await Payment.findOneAndUpdate(
      { transactionId, status: 'Pending' },
      { status: 'Succeeded', gatewayResponse },
      { returnDocument: 'after' }
    ).populate('order');

    if (!payment) return null;

    const order = await Order.findByIdAndUpdate(
      payment.order._id,
      { paymentStatus: 'Completed', orderStatus: 'Fulfilled' },
      { returnDocument: 'after' }
    ).populate('products.product');

    if (!order) return payment;

    if (order.couponApplied) {
      const updatedCoupon = await Coupon.findOneAndUpdate(
        {
          _id: order.couponApplied,
          $or: [
            { usageLimit: null },
            { usageLimit: { $exists: false } },
            { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
          ]
        },
        { $inc: { usedCount: 1 } },
        { returnDocument: 'after' }
      );
      if (!updatedCoupon) {
        logger.warn(`Coupon ${order.couponApplied} reached usage limit before fulfillment of order ${order.orderId}`);
      }
    }

    await InvoiceService.generateInvoice(order);

    for (const item of order.products) {
      const product = item.product;
      if (!product) continue;
      if (product.type === 'Subscription') {
        await SubscriptionService.activateSubscription(order.user, product._id);
      } else if (product.course) {
        await CourseAccessService.grantCourseAccess(order.user, product.course, product.accessDurationMonths);
      }
    }

    return payment;
  }

  static async failPayment(transactionId, gatewayResponse) {
    const payment = await Payment.findOneAndUpdate(
      { transactionId, status: 'Pending' },
      { status: 'Failed', gatewayResponse },
      { returnDocument: 'after' }
    );
    if (payment) {
      await Order.findOneAndUpdate(
        { _id: payment.order, paymentStatus: 'Pending' },
        { paymentStatus: 'Failed' }
      );
    }
    return payment;
  }
}

module.exports = PaymentService;
