const Invoice = require('../models/finance/Invoice');
const Expense = require('../models/finance/Expense');
const Transaction = require('../models/finance/Transaction');

class FinancialAnalyticsEngineService {
    
        async getDashboardMetrics(organizationId) {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        
        const revenueAgg = await Invoice.aggregate([
            { $match: { organizationId, status: { $in: ['Paid', 'Partial'] } } },
            { $group: { _id: null, total: { $sum: '$amountPaid' } } }
        ]);
        const totalRevenue = revenueAgg[0]?.total || 0;

        
        const monthlyRevAgg = await Invoice.aggregate([
            { $match: { organizationId, status: { $in: ['Paid', 'Partial'] }, updatedAt: { $gte: firstDayOfMonth } } },
            { $group: { _id: null, total: { $sum: '$amountPaid' } } }
        ]);
        const monthlyRevenue = monthlyRevAgg[0]?.total || 0;

        
        const expAgg = await Expense.aggregate([
            { $match: { organizationId, status: { $in: ['Approved', 'Paid'] } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalExpenses = expAgg[0]?.total || 0;

        
        const outstandingAgg = await Invoice.aggregate([
            { $match: { organizationId, status: { $in: ['Draft', 'Sent', 'Overdue'] }, dueDate: { $lt: now } } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        const outstandingPayments = outstandingAgg[0]?.total || 0;

        const profitMargin = totalRevenue > 0 ? ((totalRevenue - totalExpenses) / totalRevenue) * 100 : 0;

        return {
            totalRevenue,
            monthlyRevenue,
            totalExpenses,
            netProfit: totalRevenue - totalExpenses,
            profitMargin: profitMargin.toFixed(2),
            outstandingPayments
        };
    }
}

module.exports = new FinancialAnalyticsEngineService();
