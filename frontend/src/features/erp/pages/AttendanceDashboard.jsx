import React, { useState } from 'react';
import { useERP } from '../../../context/ERPContext';

const AttendanceDashboard = () => {
    const { markAttendance } = useERP();
    const [submitting, setSubmitting] = useState(false);

    
    const [students, setStudents] = useState([
        { id: '1', name: 'Alice Smith', status: 'Present' },
        { id: '2', name: 'Bob Jones', status: 'Present' },
        { id: '3', name: 'Charlie Brown', status: 'Absent' }
    ]);

    const handleStatusChange = (id, newStatus) => {
        setStudents(students.map(s => s.id === id ? { ...s, status: newStatus } : s));
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            const payload = {
                date: new Date().toISOString(),
                class: '10',
                section: 'A',
                records: students.map(s => ({ studentId: s.id, status: s.status }))
            };
            await markAttendance(payload);
            alert('Attendance marked successfully!');
        } catch(e) {
            alert('Failed to mark attendance. Check console.');
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Attendance Entry (Class 10-A)</h1>
                <p className="text-gray-500">{new Date().toLocaleDateString()}</p>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-4 font-semibold">Student Name</th>
                            <th className="p-4 font-semibold text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((student) => (
                            <tr key={student.id} className="border-b">
                                <td className="p-4">{student.name}</td>
                                <td className="p-4 text-center">
                                    <select 
                                        value={student.status} 
                                        onChange={(e) => handleStatusChange(student.id, e.target.value)}
                                        className="border rounded px-3 py-1 bg-white outline-none"
                                    >
                                        <option value="Present">Present</option>
                                        <option value="Absent">Absent</option>
                                        <option value="Late">Late</option>
                                        <option value="Half Day">Half Day</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="p-4 bg-gray-50 text-right">
                    <button onClick={handleSubmit} disabled={submitting} className="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                        {submitting ? 'Submitting...' : 'Submit Attendance'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AttendanceDashboard;
