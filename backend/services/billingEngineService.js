const Invoice = require('../models/finance/Invoice');
const PaymentRecord = require('../models/finance/PaymentRecord');
const accountingEngine = require('./accountingEngineService');
const FinancialAccount = require('../models/finance/FinancialAccount');

class BillingEngineService {
    
    async generateInvoice(organizationId, customerId, type, items, dueDate) {
        let subTotal = items.reduce((acc, item) => acc + (item.total || item.quantity * item.unitPrice), 0);
        
        
        let taxAmount = subTotal * 0.05; 
        let totalAmount = subTotal + taxAmount;
        
        const invoiceNumber = `INV-${Date.now()}`;
        
        const invoice = await Invoice.create({
            organizationId, customerId, type, items,
            subTotal, taxAmount, totalAmount, dueDate, invoiceNumber
        });
        
        return invoice;
    }

    async recordPayment(invoiceId, amount, paymentMethod, transactionId) {
        const invoice = await Invoice.findById(invoiceId);
        if (!invoice) throw new Error('Invoice not found');

        const record = await PaymentRecord.create({
            organizationId: invoice.organizationId,
            invoiceId, customerId: invoice.customerId,
            amount, paymentMethod, transactionId, status: 'Success'
        });

        invoice.amountPaid += amount;
        if (invoice.amountPaid >= invoice.totalAmount) invoice.status = 'Paid';
        else invoice.status = 'Partial';
        
        await invoice.save();

        
        const cashAcc = await FinancialAccount.findOne({ organizationId: invoice.organizationId, type: 'Asset', name: 'Cash' });
        const revAcc = await FinancialAccount.findOne({ organizationId: invoice.organizationId, type: 'Revenue' });

        if (cashAcc && revAcc) {
            await accountingEngine.recordTransaction({
                organizationId: invoice.organizationId,
                description: `Payment for Invoice ${invoice.invoiceNumber}`,
                referenceId: record._id,
                referenceType: 'PaymentRecord',
                debitAccountId: cashAcc._id, 
                creditAccountId: revAcc._id, 
                amount: amount
            });
        }

        return record;
    }
}

module.exports = new BillingEngineService();
