const PaymentGatewayFactory = require('./PaymentGatewayFactory');
const Payment = require('../../models/Payment/paymentModel');
const Order = require('../../models/Payment/orderModel');
const SubscriptionService = require('./subscriptionService');
const InvoiceService = require('./invoiceService');
const CourseAccessService = require('./courseAccessService'); 

class PaymentService {
    static async createPaymentSession(orderId, providerName = 'mock') {
    const order = await Order.findById(orderId);
    if (!order) throw new Error('Order not found');
    if (order.paymentStatus === 'Completed') throw new Error('Order already paid');

    const provider = PaymentGatewayFactory.getProvider(providerName);
    const session = await provider.createPaymentSession(order);

    
    await Payment.create({
      order: order._id,
      transactionId: session.transactionId,
      gateway: providerName,
      amount: session.amount,
      currency: session.currency,
      status: 'Pending'
    });

    return session;
  }

    static async handleWebhook(req, providerName = 'mock') {
    const provider = PaymentGatewayFactory.getProvider(providerName);
    const payload = await provider.verifyWebhook(req);

    if (payload.event === 'payment.success') {
      await this.fulfillPayment(payload.transactionId, payload);
    } else if (payload.event === 'payment.failed') {
      await this.failPayment(payload.transactionId, payload);
    }

    return { received: true };
  }

    static async verifyPaymentStatus(transactionId) {
    
    const payment = await Payment.findOne({ transactionId });
    if (!payment) throw new Error('Transaction not found');
    
    if (payment.status === 'Pending') {
       await this.fulfillPayment(transactionId, { verifyOrigin: 'manual' });
    }
    
    return Payment.findOne({ transactionId }).populate('order');
  }

    static async fulfillPayment(transactionId, gatewayResponse) {
    const payment = await Payment.findOneAndUpdate(
      { transactionId, status: 'Pending' },
      { status: 'Succeeded', gatewayResponse },
      { new: true }
    ).populate('order');

    if (!payment) return; 

    const order = await Order.findByIdAndUpdate(
      payment.order._id,
      { paymentStatus: 'Completed', orderStatus: 'Fulfilled' },
      { new: true }
    ).populate('products.product');

    
    await InvoiceService.generateInvoice(order);

    
    for (const item of order.products) {
      const product = item.product;
      if (product.type === 'Subscription') {
         await SubscriptionService.activateSubscription(order.user, product._id);
      } else {
         await CourseAccessService.grantCourseAccess(order.user, product.course, product.accessDurationMonths);
      }
    }
  }

  static async failPayment(transactionId, gatewayResponse) {
    const payment = await Payment.findOneAndUpdate(
      { transactionId },
      { status: 'Failed', gatewayResponse }
    );
    if (payment) {
      await Order.findByIdAndUpdate(payment.order, { paymentStatus: 'Failed' });
    }
  }
}

module.exports = PaymentService;
