const Invoice = require('../../models/Payment/invoiceModel');
const crypto = require('crypto');

class InvoiceService {
  static async generateInvoice(order) {
    
    
    
    const invoiceNumber = `INV_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const mockPdfUrl = `https://storage.edumentor.com/invoices/${invoiceNumber}.pdf`;

    const invoice = await Invoice.create({
      invoiceNumber,
      order: order._id,
      user: order.user,
      pdfUrl: mockPdfUrl,
      billingDetails: {
        name: 'User Name', 
        email: 'user@example.com'
      }
    });

    return invoice;
  }

  static async getUserInvoices(userId) {
    return Invoice.find({ user: userId }).populate({
      path: 'order',
      populate: { path: 'products.product' }
    }).sort({ createdAt: -1 });
  }
}

module.exports = InvoiceService;
