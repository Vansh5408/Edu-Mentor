const MockPaymentProvider = require('./providers/MockPaymentProvider');

class PaymentGatewayFactory {
  static getProvider(providerName) {
    
    
    switch (providerName?.toLowerCase()) {
      case 'mock':
      default:
        return new MockPaymentProvider();
    }
  }
}

module.exports = PaymentGatewayFactory;
