import React, { useEffect, useState } from 'react';
import { useFinance } from '../../../context/FinanceContext';

const InvoiceCenter = () => {
    const { invoices, fetchInvoices, createInvoice, recordPayment } = useFinance();
    const [isCreating, setIsCreating] = useState(false);
    const [isPaying, setIsPaying] = useState(null); 

    const [form, setForm] = useState({
        customerId: '', type: 'Course Fee', dueDate: '',
        itemDesc: '', itemQty: 1, itemPrice: 0
    });

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    const handleCreate = async (e) => {
        e.preventDefault();
        await createInvoice({
            customerId: form.customerId,
            type: form.type,
            dueDate: form.dueDate,
            items: [{ description: form.itemDesc, quantity: form.itemQty, unitPrice: form.itemPrice }]
        });
        setIsCreating(false);
    };

    const handleSimulatePayment = async (invoice) => {
        const remaining = invoice.totalAmount - invoice.amountPaid;
        await recordPayment({
            invoiceId: invoice._id,
            amount: remaining,
            paymentMethod: 'Bank Transfer',
            transactionId: `TXN-${Math.floor(Math.random() * 1000000)}`
        });
        alert('Payment Recorded Successfully! General Ledger updated.');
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
                                <input type="number" required min="1" value={form.itemPrice} onChange={e=>setForm({...form, itemPrice: e.target.value})} className="w-full border rounded p-2 text-sm" />
                            </div>
                        </div>
                        <div className="flex justify-end pt-2">
                            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold text-sm">Create & Send Invoice</button>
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
                        {invoices.map(invoice => (
                            <tr key={invoice._id} className="hover:bg-gray-50 transition">
                                <td className="px-6 py-4 font-bold text-gray-900">{invoice.invoiceNumber}</td>
                                <td className="px-6 py-4 truncate max-w-[150px]">{invoice.customerId}</td>
                                <td className="px-6 py-4">{new Date(invoice.createdAt).toLocaleDateString()}</td>
                                <td className="px-6 py-4 font-bold">
                                    ${invoice.totalAmount.toLocaleString()}
                                    {invoice.amountPaid > 0 && invoice.status !== 'Paid' && (
                                        <span className="block text-xs text-gray-400 font-normal">Paid: ${invoice.amountPaid}</span>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                        invoice.status === 'Paid' ? 'bg-green-100 text-green-700' :
                                        invoice.status === 'Partial' ? 'bg-yellow-100 text-yellow-700' :
                                        invoice.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                                        'bg-gray-100 text-gray-700'
                                    }`}>
                                        {invoice.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right space-x-3">
                                    <button className="text-indigo-600 hover:text-indigo-900 font-semibold text-xs">View</button>
                                    {invoice.status !== 'Paid' && (
                                        <button onClick={() => handleSimulatePayment(invoice)} className="text-green-600 hover:text-green-900 font-bold text-xs bg-green-50 px-2 py-1 rounded">Record Payment</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {invoices.length === 0 && <div className="p-8 text-center text-gray-500">No invoices generated yet.</div>}
            </div>
        </div>
    );
};

export default InvoiceCenter;
