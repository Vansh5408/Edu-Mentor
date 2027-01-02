const Transaction = require('../models/finance/Transaction');
const FinancialAccount = require('../models/finance/FinancialAccount');

const isDebitNormalAccount = (type) => type === 'Asset' || type === 'Expense';

const isTransactionUnsupportedError = (error) => {
    if (!error) return false;
    return (
        error.code === 20 ||
        error.codeName === 'IllegalOperation' ||
        /transaction numbers are only allowed/i.test(error.message || '') ||
        /transactions are not supported/i.test(error.message || '')
    );
};

class AccountingEngineService {

    async _applyEntries({ organizationId, description, referenceId, referenceType, debitAccount, creditAccount, amount, createdBy, session }) {
        const debitDelta = isDebitNormalAccount(debitAccount.type) ? amount : -amount;
        const creditDelta = isDebitNormalAccount(creditAccount.type) ? -amount : amount;
        const opts = session ? { session } : {};

        const transactionDocs = await Transaction.create([{
            organizationId,
            description,
            referenceId,
            referenceType,
            debitAccountId: debitAccount._id,
            creditAccountId: creditAccount._id,
            amount,
            createdBy
        }], opts);

        await FinancialAccount.findOneAndUpdate(
            { _id: debitAccount._id, organizationId },
            { $inc: { balance: debitDelta } },
            opts
        );
        try {
            await FinancialAccount.findOneAndUpdate(
                { _id: creditAccount._id, organizationId },
                { $inc: { balance: creditDelta } },
                opts
            );
        } catch (creditErr) {
            if (!session) {
                await FinancialAccount.findOneAndUpdate(
                    { _id: debitAccount._id, organizationId },
                    { $inc: { balance: -debitDelta } }
                ).catch(() => {});
                await Transaction.deleteOne({ _id: transactionDocs[0]._id }).catch(() => {});
            }
            throw creditErr;
        }

        return transactionDocs[0];
    }

    async recordTransaction({ organizationId, description, referenceId, referenceType, debitAccountId, creditAccountId, amount, createdBy }) {
        if (!organizationId) throw new Error('Organization ID is required');
        if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
            throw new Error('Transaction amount must be greater than zero');
        }
        if (!debitAccountId || !creditAccountId) {
            throw new Error('Debit and Credit account IDs are required');
        }
        if (debitAccountId.toString() === creditAccountId.toString()) {
            throw new Error('Debit and Credit accounts must be different');
        }

        const [debitAccount, creditAccount] = await Promise.all([
            FinancialAccount.findOne({ _id: debitAccountId, organizationId }),
            FinancialAccount.findOne({ _id: creditAccountId, organizationId })
        ]);
        if (!debitAccount) throw new Error('Debit account not found for organization');
        if (!creditAccount) throw new Error('Credit account not found for organization');

        let session;
        try {
            session = await Transaction.startSession();
            session.startTransaction();
            const tx = await this._applyEntries({
                organizationId, description, referenceId, referenceType,
                debitAccount, creditAccount, amount, createdBy, session
            });
            await session.commitTransaction();
            return tx;
        } catch (error) {
            if (session && session.inTransaction && session.inTransaction()) {
                await session.abortTransaction().catch(() => {});
            }
            if (isTransactionUnsupportedError(error)) {
                return await this._applyEntries({
                    organizationId, description, referenceId, referenceType,
                    debitAccount, creditAccount, amount, createdBy, session: null
                });
            }
            throw error;
        } finally {
            if (session) {
                session.endSession().catch(() => {});
            }
        }
    }
}

module.exports = new AccountingEngineService();
