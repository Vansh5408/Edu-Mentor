const BasePaymentProvider = require('./BasePaymentProvider');
const crypto = require('crypto');
const AppError = require('../../../utils/AppError');

const isMockAllowed = () => (
  process.env.NODE_ENV !== 'production' || process.env.ALLOW_MOCK_PAYMENTS === 'true'
);

class MockPaymentProvider extends BasePaymentProvider {
  constructor() {
    super();
    this.name = 'MockProvider';
  }

  assertMockEnabled() {
    if (!isMockAllowed()) {
      throw new AppError('Mock payment provider is disabled in production', 403);
    }
  }

  async createPaymentSession(order) {
    this.assertMockEnabled();

    const transactionId = `mock_txn_${crypto.randomBytes(8).toString('hex')}`;
    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');

    return {
      provider: this.name,
      transactionId,
      status: 'pending',
      checkoutUrl: `${frontendUrl}/payment/mock?txn=${encodeURIComponent(transactionId)}&order=${encodeURIComponent(order._id)}&amount=${encodeURIComponent(order.finalAmount)}`,
      amount: order.finalAmount,
      currency: 'USD'
    };
  }

  async verifyWebhook(req) {
    this.assertMockEnabled();

    const configuredSecret = process.env.MOCK_WEBHOOK_SECRET;
    if (!configuredSecret) {
      throw new AppError('Mock webhook secret is not configured', 503);
    }

    const providedSignature = req.headers['x-mock-signature'];
    if (typeof providedSignature !== 'string' || !providedSignature) {
      throw new AppError('Invalid webhook signature', 401);
    }

    const expectedBuf = Buffer.from(configuredSecret, 'utf8');
    const providedBuf = Buffer.from(providedSignature, 'utf8');
    if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
      throw new AppError('Invalid webhook signature', 401);
    }

    return req.body;
  }

  async verifyTransaction(transactionId) {
    this.assertMockEnabled();
    // Mock payments must settle via a signed webhook; do not auto-approve on client polling.
    return {
      provider: this.name,
      transactionId,
      verified: false,
      status: 'pending'
    };
  }

  async processRefund(payment, amount) {
    this.assertMockEnabled();
    const refundId = `mock_ref_${crypto.randomBytes(8).toString('hex')}`;
    return {
      provider: this.name,
      refundId,
      status: 'succeeded',
      amountRefunded: amount
    };
  }
}

module.exports = MockPaymentProvider;
