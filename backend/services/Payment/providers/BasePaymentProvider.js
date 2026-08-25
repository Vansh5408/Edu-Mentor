class BasePaymentProvider {
    async createPaymentSession(order) {
    throw new Error('Method not implemented.');
  }

    async verifyWebhook(req) {
    throw new Error('Method not implemented.');
  }

    async processRefund(payment, amount) {
    throw new Error('Method not implemented.');
  }
}

module.exports = BasePaymentProvider;
