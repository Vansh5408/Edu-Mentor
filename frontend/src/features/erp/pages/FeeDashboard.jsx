import React, { useEffect } from 'react';
import { useERP } from '../../../context/ERPContext';

const FeeDashboard = () => {
    const { fees, fetchFees, loading } = useERP();

    useEffect(() => {
        fetchFees();
    }, [fetchFees]);

    if (loading) return <div className="p-6">Loading Fees...</div>;

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Fee Dashboard</h1>

            {fees.length === 0 ? (
                <div className="bg-white p-6 rounded shadow text-gray-500">No fee records found for the current session.</div>
            ) : (
                fees.map(record => (
                    <div key={record._id} className="bg-white p-6 rounded-lg shadow">
                        <div className="flex justify-between items-center border-b pb-4 mb-4">
                            <div>
                                <h2 className="text-xl font-bold">Academic Session: {record.academicSession}</h2>
                                <p className="text-gray-500">Total Fee: ₹{record.totalFee}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-green-600">Discounts/Scholarships: ₹{record.scholarshipOrDiscount}</p>
                                <p className="text-sm text-red-600">Fines: ₹{record.fineAmount}</p>
                            </div>
                        </div>

                        <h3 className="font-semibold mb-3">Installments</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-2 border">Title</th>
                                        <th className="p-2 border">Amount</th>
                                        <th className="p-2 border">Due Date</th>
                                        <th className="p-2 border">Status</th>
                                        <th className="p-2 border">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {record.installments?.map((inst, i) => (
                                        <tr key={i}>
                                            <td className="p-2 border">{inst.title}</td>
                                            <td className="p-2 border">₹{inst.amount}</td>
                                            <td className="p-2 border">{new Date(inst.dueDate).toLocaleDateString()}</td>
                                            <td className="p-2 border">
                                                <span className={`px-2 py-1 text-xs rounded-full ${inst.status === 'Paid' ? 'bg-green-100 text-green-800' : inst.status === 'Overdue' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                    {inst.status}
                                                </span>
                                            </td>
                                            <td className="p-2 border text-center">
                                                {inst.status !== 'Paid' && (
                                                    <button className="text-sm text-blue-600 hover:underline">Pay Now</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default FeeDashboard;
