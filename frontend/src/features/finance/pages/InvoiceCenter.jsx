import React, { useEffect, useState } from 'react';
import { useFinance } from '../../../context/FinanceContext';

const INITIAL_FORM = {
    customerId: '', type: 'Course Fee', dueDate: '',
    itemDesc: '', itemQty: 1, itemPrice: 0
};

const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
};

const InvoiceCenter = () => {
    const { invoices, fetchInvoices, createInvoice, recordPayment, error } = useFinance();
    const [isCreating, setIsCreating] = useState(false);
    const [creating, setCreating] = useState(false);
    const [payingId, setPayingId] = useState(null);
    const [feedback, setFeedback] = useState({ type: '', text: '' });

    const [form, setForm] = useState(INITIAL_FORM);
    const safeInvoices = Array.isArray(invoices) ? invoices : [];

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    const handleCreate = async (e) => {
        e.preventDefault();
        setFeedback({ type: '', text: '' });
        const quantity = Number(form.itemQty);
        const unitPrice = Number(form.itemPrice);
        if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(unitPrice) || unitPrice <= 0) {
            setFeedback({ type: 'error', text: 'Quantity and unit price must be positive numbers.' });
            return;
        }
        setCreating(true);
        try {
            await createInvoice({
                customerId: form.customerId.trim(),
                type: form.type,
                dueDate: form.dueDate,
                items: [{ description: form.itemDesc.trim(), quantity, unitPrice }]
            });
            setForm(INITIAL_FORM);
            setIsCreating(false);
            setFeedback({ type: 'success', text: 'Invoice created successfully.' });
        } catch (err) {
            setFeedback({ type: 'error', text: err?.response?.data?.message || err?.message || 'Failed to create invoice.' });
        } finally {
            setCreating(false);
        }
    };

    const handleRecordPayment = async (invoice) => {
        const total = Number(invoice.totalAmount) || 0;
        const paid = Number(invoice.amountPaid) || 0;
        const remaining = Math.max(0, total - paid);
        if (remaining <= 0) return;
        setFeedback({ type: '', text: '' });
        setPayingId(invoice._id);
        try {
            await recordPayment({
                invoiceId: invoice._id,
                amount: remaining,
                paymentMethod: 'Manual Record',
            });
            setFeedback({ type: 'success', text: 'Payment recorded successfully.' });
        } catch (err) {
            setFeedback({ type: 'error', text: err?.response?.data?.message || err?.message || 'Failed to record payment.' });
        } finally {
            setPayingId(null);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Invoice Center</h1>
                    <p className="text-gray-500 mt-1 text-sm">Manage accounts receivable and incoming payments</p>
                </div>
                <button 
                    onClick={() => setIsCreating(!isCreating)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-semibold shadow-md transition text-sm"
                >
                    {isCreating ? 'Cancel' : '+ Generate Invoice'}
                </button>
            </div>

            {(feedback.text || error) && (
                <div className={`px-4 py-3 rounded-xl text-sm border ${feedback.type === 'success' && !error ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                    {feedback.text || error}
                </div>
            )}

            {isCreating && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
                    <h2 className="font-bold text-gray-800 mb-4">Create New Invoice</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Customer ID</label>
                                <input type="text" required value={form.customerId} onChange={e=>setForm({...form, customerId: e.target.value})} className="w-full border rounded p-2 text-sm" placeholder="User ID" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Type</label>
                                <select value={form.type} onChange={e=>setForm({...form, type: e.target.value})} className="w-full border rounded p-2 text-sm">
                                    <option>Course Fee</option>
                                    <option>Subscription</option>
                                    <option>Service</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Due Date</label>
                                <input type="date" required value={form.dueDate} onChange={e=>setForm({...form, dueDate: e.target.value})} className="w-full border rounded p-2 text-sm" />
                            </div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 border-t border-gray-100 pt-4">
                            <div className="col-span-2">
                                <label className="block text-xs font-bold text-gray-600 mb-1">Item Description</label>
                                <input type="text" required value={form.itemDesc} onChange={e=>setForm({...form, itemDesc: e.target.value})} className="w-full border rounded p-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Qty</label>
                                <input type="number" required min="1" value={form.itemQty} onChange={e=>setForm({...form, itemQty: e.target.value})} className="w-full border rounded p-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Unit Price ($)</label>
                                <input type="number" required min="1" step="0.01" value={form.itemPrice} onChange={e=>setForm({...form, itemPrice: e.target.value})} className="w-full border rounded p-2 text-sm" />
                            </div>
                        </div>
                        <div className="flex justify-end pt-2">
                            <button type="submit" disabled={creating} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold text-sm disabled:opacity-60">
                                {creating ? 'Creating...' : 'Create & Send Invoice'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left text-sm text-gray-600">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                        <tr>
                            <th className="px-6 py-4 border-b border-gray-100">Invoice #</th>
                            <th className="px-6 py-4 border-b border-gray-100">Customer</th>
                            <th className="px-6 py-4 border-b border-gray-100">Date Issued</th>
                            <th className="px-6 py-4 border-b border-gray-100">Amount</th>
                            <th className="px-6 py-4 border-b border-gray-100">Status</th>
                            <th className="px-6 py-4 border-b border-gray-100 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {safeInvoices.map((invoice, idx) => (
                            <tr key={invoice._id || idx} className="hover:bg-gray-50 transition">
                                <td className="px-6 py-4 font-bold text-gray-900">{invoice.invoiceNumber || '—'}</td>
                                <td className="px-6 py-4 truncate max-w-[150px]">{invoice.customerId || '—'}</td>
                                <td className="px-6 py-4">{formatDate(invoice.createdAt)}</td>
                                <td className="px-6 py-4 font-bold">
                                    ${(Number(invoice.totalAmount) || 0).toLocaleString()}
                                    {(Number(invoice.amountPaid) || 0) > 0 && invoice.status !== 'Paid' && (
                                        <span className="block text-xs text-gray-400 font-normal">Paid: ${(Number(invoice.amountPaid) || 0).toLocaleString()}</span>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                        invoice.status === 'Paid' ? 'bg-green-100 text-green-700' :
                                        invoice.status === 'Partial' ? 'bg-yellow-100 text-yellow-700' :
                                        invoice.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                                        'bg-gray-100 text-gray-700'
                                    }`}>
                                        {invoice.status || 'Pending'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right space-x-3">
                                    {invoice.status !== 'Paid' && (
                                        <button
                                            type="button"
                                            disabled={payingId === invoice._id}
                                            onClick={() => handleRecordPayment(invoice)}
                                            className="text-green-600 hover:text-green-900 disabled:opacity-50 font-bold text-xs bg-green-50 px-2 py-1 rounded"
                                        >
                                            {payingId === invoice._id ? 'Recording...' : 'Record Payment'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {safeInvoices.length === 0 && <div className="p-8 text-center text-gray-500">No invoices generated yet.</div>}
            </div>
        </div>
    );
};

export default InvoiceCenter;
