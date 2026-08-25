const FinancialAccount = require('../models/finance/FinancialAccount');
const Invoice = require('../models/finance/Invoice');
const Expense = require('../models/finance/Expense');
const billingEngine = require('../services/billingEngineService');
const analyticsEngine = require('../services/financialAnalyticsEngineService');


exports.createAccount = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const account = await FinancialAccount.create({ ...req.body, organizationId: orgId });
        res.status(201).json({ success: true, data: account });
    } catch (error) { next(error); }
};


exports.getDashboard = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const metrics = await analyticsEngine.getDashboardMetrics(orgId);
        res.status(200).json({ success: true, data: metrics });
    } catch (error) { next(error); }
};


exports.createInvoice = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const { customerId, type, items, dueDate } = req.body;
        const invoice = await billingEngine.generateInvoice(orgId, customerId, type, items, dueDate);
        res.status(201).json({ success: true, data: invoice });
    } catch (error) { next(error); }
};

exports.getInvoices = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const query = { organizationId: orgId };
        
        
        if (req.user.role === 'Student') {
            query.customerId = req.user._id;
        }

        const invoices = await Invoice.find(query).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: invoices });
    } catch (error) { next(error); }
};


exports.recordPayment = async (req, res, next) => {
    try {
        const { invoiceId, amount, paymentMethod, transactionId } = req.body;
        const record = await billingEngine.recordPayment(invoiceId, amount, paymentMethod, transactionId);
        res.status(201).json({ success: true, data: record });
    } catch (error) { next(error); }
};


exports.createExpense = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const expense = await Expense.create({ 
            ...req.body, 
            organizationId: orgId,
            submittedBy: req.user._id
        });
        res.status(201).json({ success: true, data: expense });
    } catch (error) { next(error); }
};

exports.getExpenses = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const expenses = await Expense.find({ organizationId: orgId }).populate('submittedBy', 'firstName lastName');
        res.status(200).json({ success: true, data: expenses });
    } catch (error) { next(error); }
};
