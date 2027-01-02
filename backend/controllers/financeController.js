const mongoose = require('mongoose');
const FinancialAccount = require('../models/finance/FinancialAccount');
const Invoice = require('../models/finance/Invoice');
const Expense = require('../models/finance/Expense');
const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Parent = require('../models/Parent/Parent');
const billingEngine = require('../services/billingEngineService');
const analyticsEngine = require('../services/financialAnalyticsEngineService');

const requireOrgId = (req, res) => {
    const orgId = req.tenant?._id;
    if (!orgId) {
        res.status(403).json({ success: false, message: 'Tenant context is required' });
        return null;
    }
    return orgId;
};

const hydrateUsersById = async (docs, field) => {
    const ids = [...new Set(docs.map(d => d && d[field]).filter(Boolean).map(id => id.toString()))];
    if (ids.length === 0) return docs;
    const validIds = ids.filter(id => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) return docs;

    const [students, teachers, admins, parents] = await Promise.all([
        Student.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Teacher.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Admin.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Parent.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean()
    ]);
    const userMap = new Map([...students, ...teachers, ...admins, ...parents].map(u => [u._id.toString(), u]));

    return docs.map(doc => {
        if (!doc || !doc[field]) return doc;
        const matched = userMap.get(doc[field].toString());
        if (!matched) return doc;
        return { ...doc, [field]: matched };
    });
};

exports.createAccount = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const { name, type, description, parentAccountId, currency, isActive } = req.body || {};
        const accountData = { organizationId: orgId, name, type };
        if (description !== undefined) accountData.description = description;
        if (parentAccountId !== undefined) accountData.parentAccountId = parentAccountId;
        if (currency !== undefined) accountData.currency = currency;
        if (isActive !== undefined) accountData.isActive = Boolean(isActive);

        const account = await FinancialAccount.create(accountData);
        res.status(201).json({ success: true, data: account });
    } catch (error) { next(error); }
};


exports.getDashboard = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const metrics = await analyticsEngine.getDashboardMetrics(orgId);
        res.status(200).json({ success: true, data: metrics });
    } catch (error) { next(error); }
};


exports.createInvoice = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const { customerId, type, items, dueDate } = req.body || {};
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Invoice items must be a non-empty array' });
        }
        const invoice = await billingEngine.generateInvoice(orgId, customerId, type, items, dueDate);
        res.status(201).json({ success: true, data: invoice });
    } catch (error) { next(error); }
};

exports.getInvoices = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const query = { organizationId: orgId };
        if ((req.user?.role || '').toLowerCase() === 'student') {
            query.customerId = req.user._id;
        }

        const invoices = await Invoice.find(query).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: invoices });
    } catch (error) { next(error); }
};


exports.recordPayment = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const { invoiceId, amount, paymentMethod, transactionId } = req.body || {};
        if (!invoiceId || !mongoose.Types.ObjectId.isValid(invoiceId)) {
            return res.status(400).json({ success: false, message: 'Valid invoiceId is required' });
        }
        if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({ success: false, message: 'Payment amount must be a positive number' });
        }
        const record = await billingEngine.recordPayment(invoiceId, amount, paymentMethod, transactionId, orgId);
        res.status(201).json({ success: true, data: record });
    } catch (error) { next(error); }
};


exports.createExpense = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const { departmentId, category, description, amount, currency, dateIncurred, receiptUrl } = req.body || {};
        if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({ success: false, message: 'Expense amount must be a positive number' });
        }
        const expenseData = {
            organizationId: orgId,
            submittedBy: req.user._id,
            category,
            description,
            amount,
            status: 'Pending'
        };
        if (departmentId !== undefined) expenseData.departmentId = departmentId;
        if (currency !== undefined) expenseData.currency = currency;
        if (dateIncurred !== undefined) expenseData.dateIncurred = dateIncurred;
        if (receiptUrl !== undefined) expenseData.receiptUrl = receiptUrl;

        const expense = await Expense.create(expenseData);
        res.status(201).json({ success: true, data: expense });
    } catch (error) { next(error); }
};

exports.getExpenses = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const expenses = await Expense.find({ organizationId: orgId }).lean();
        const hydrated = await hydrateUsersById(expenses, 'submittedBy');
        res.status(200).json({ success: true, data: hydrated });
    } catch (error) { next(error); }
};
