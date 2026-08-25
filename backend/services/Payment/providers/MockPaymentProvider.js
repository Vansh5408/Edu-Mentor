const BasePaymentProvider = require('./BasePaymentProvider');
const crypto = require('crypto');

class MockPaymentProvider extends BasePaymentProvider {
  constructor() {
    super();
    this.name = 'MockProvider';
  }

  async createPaymentSession(order) {
    
    const transactionId = `mock_txn_${crypto.randomBytes(8).toString('hex')}`;
    
    return {
      provider: this.name,
      transactionId,
      status: 'pending',
      checkoutUrl: `http://localhost:5173/payment/mock?txn=${transactionId}&order=${order._id}&amount=${order.finalAmount}`,
      amount: order.finalAmount,
      currency: 'USD' 
    };
  }

  async verifyWebhook(req) {
    
    
    const secret = req.headers['x-mock-signature'];
    if (secret !== process.env.MOCK_WEBHOOK_SECRET && secret !== 'mock_secret_123') {
      throw new Error('Invalid webhook signature');
    }
    
    return req.body; 
  }

  async processRefund(payment, amount) {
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
