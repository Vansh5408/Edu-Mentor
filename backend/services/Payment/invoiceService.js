const Invoice = require('../../models/Payment/invoiceModel');
const Student = require('../../models/Student/Student');
const Teacher = require('../../models/Teacher/Teacher');
const Admin = require('../../models/Admin/Admin');
const Parent = require('../../models/Parent/Parent');
const crypto = require('crypto');

const findAccountById = async (userId) => {
  if (!userId) return null;
  const projection = 'fullName name email address';
  const student = await Student.findById(userId).select(projection).lean();
  if (student) return student;
  const teacher = await Teacher.findById(userId).select(projection).lean();
  if (teacher) return teacher;
  const admin = await Admin.findById(userId).select(projection).lean();
  if (admin) return admin;
  return Parent.findById(userId).select(projection).lean();
};

class InvoiceService {
  static async generateInvoice(order) {
    const existing = await Invoice.findOne({ order: order._id });
    if (existing) return existing;

    const user = await findAccountById(order.user);
    const invoiceNumber = `INV_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    // Only emit a PDF URL when an invoice storage base URL is configured; never fabricate a dead URL.
    const baseUrl = process.env.INVOICE_BASE_URL ? process.env.INVOICE_BASE_URL.replace(/\/+$/, '') : '';
    const pdfUrl = baseUrl ? `${baseUrl}/${invoiceNumber}.pdf` : null;

    const invoice = await Invoice.create({
      invoiceNumber,
      order: order._id,
      user: order.user,
      ...(pdfUrl ? { pdfUrl } : {}),
      billingDetails: {
        name: user?.fullName || user?.name || '',
        email: user?.email || '',
        ...(user?.address ? { address: user.address } : {})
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
