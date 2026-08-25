const Transaction = require('../models/finance/Transaction');
const FinancialAccount = require('../models/finance/FinancialAccount');

class AccountingEngineService {
    
        async recordTransaction({ organizationId, description, referenceId, referenceType, debitAccountId, creditAccountId, amount, createdBy }) {
        if (amount <= 0) throw new Error('Transaction amount must be greater than zero');
        if (debitAccountId.toString() === creditAccountId.toString()) throw new Error('Debit and Credit accounts must be different');

        const session = await Transaction.startSession();
        session.startTransaction();
        try {
            
            const transaction = await Transaction.create([{
                organizationId, description, referenceId, referenceType,
                debitAccountId, creditAccountId, amount, createdBy
            }], { session });

            
            
            await FinancialAccount.findByIdAndUpdate(debitAccountId, { $inc: { balance: amount } }, { session });
            await FinancialAccount.findByIdAndUpdate(creditAccountId, { $inc: { balance: amount } }, { session });

            await session.commitTransaction();
            return transaction[0];
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }
}

module.exports = new AccountingEngineService();
