const Invoice = require('../models/finance/Invoice');
const PaymentRecord = require('../models/finance/PaymentRecord');
const accountingEngine = require('./accountingEngineService');
const FinancialAccount = require('../models/finance/FinancialAccount');

class BillingEngineService {
    
    async generateInvoice(organizationId, customerId, type, items, dueDate) {
        if (!organizationId) throw new Error('Organization context is required');
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error('Invoice items must be a non-empty array');
        }

        const sanitizedItems = items.map(item => {
            const quantity = Number(item.quantity);
            const unitPrice = Number(item.unitPrice);
            const computedTotal = Number.isFinite(Number(item.total))
                ? Number(item.total)
                : quantity * unitPrice;
            if (!Number.isFinite(computedTotal) || computedTotal < 0) {
                throw new Error('Each invoice item must have a valid non-negative total');
            }
            return {
                description: item.description,
                quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
                unitPrice: Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : computedTotal,
                total: computedTotal
            };
        });

        const subTotal = sanitizedItems.reduce((acc, item) => acc + item.total, 0);
        if (subTotal <= 0) throw new Error('Invoice subtotal must be greater than zero');
        
        const taxAmount = subTotal * 0.05; 
        const totalAmount = subTotal + taxAmount;
        
        const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        
        const invoice = await Invoice.create({
            organizationId, customerId, type, items: sanitizedItems,
            subTotal, taxAmount, totalAmount, dueDate, invoiceNumber
        });
        
        return invoice;
    }

    async recordPayment(invoiceId, amount, paymentMethod, transactionId, organizationId) {
        const numericAmount = Number(amount);
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            throw new Error('Payment amount must be greater than zero');
        }

        const query = organizationId ? { _id: invoiceId, organizationId } : { _id: invoiceId };
        const invoice = await Invoice.findOne(query);
        if (!invoice) throw new Error('Invoice not found');

        const updatedInvoice = await Invoice.findOneAndUpdate(
            query,
            { $inc: { amountPaid: numericAmount } },
            { returnDocument: 'after' }
        );
        if (!updatedInvoice) throw new Error('Invoice not found');

        const nextStatus = updatedInvoice.amountPaid >= updatedInvoice.totalAmount ? 'Paid' : 'Partial';
        if (updatedInvoice.status !== nextStatus) {
            updatedInvoice.status = nextStatus;
            await updatedInvoice.save();
        }

        const record = await PaymentRecord.create({
            organizationId: updatedInvoice.organizationId,
            invoiceId, customerId: updatedInvoice.customerId,
            amount: numericAmount, paymentMethod, transactionId, status: 'Success'
        });
        
        const cashAcc = await FinancialAccount.findOne({ organizationId: updatedInvoice.organizationId, type: 'Asset', name: 'Cash' });
        const revAcc = await FinancialAccount.findOne({ organizationId: updatedInvoice.organizationId, type: 'Revenue' });

        if (cashAcc && revAcc) {
            await accountingEngine.recordTransaction({
                organizationId: updatedInvoice.organizationId,
                description: `Payment for Invoice ${updatedInvoice.invoiceNumber}`,
                referenceId: record._id,
                referenceType: 'PaymentRecord',
                debitAccountId: cashAcc._id, 
                creditAccountId: revAcc._id, 
                amount: numericAmount
            });
        }

        return record;
    }
}

module.exports = new BillingEngineService();
