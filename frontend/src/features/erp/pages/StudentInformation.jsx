import React, { useEffect } from 'react';
import { useERP } from '../../../context/ERPContext';
import { useAuth } from '../../../contexts/AuthContext';

const StudentInformation = () => {
    const { studentProfile, fetchStudentProfile, loading } = useERP();
    const { user } = useAuth();

    useEffect(() => {
        if (user?._id) {
            fetchStudentProfile(user._id);
        }
    }, [user, fetchStudentProfile]);

    if (loading || !studentProfile) return <div className="p-6">Loading Profile...</div>;

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-lg shadow flex items-center space-x-6">
                <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center text-3xl text-gray-500">
                    {user?.name?.[0]}
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">{user?.name}</h1>
                    <p className="text-gray-600">Admission No: {studentProfile.admissionNumber} | Class: {studentProfile.class}-{studentProfile.section}</p>
                    <p className="text-sm px-2 py-1 mt-2 inline-block bg-green-100 text-green-800 rounded-full">Status: {studentProfile.status}</p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <section className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold border-b pb-2 mb-4">Guardian Information</h2>
                    <div className="space-y-2 text-sm text-gray-700">
                        <p><span className="font-semibold">Father's Name:</span> {studentProfile.guardian?.fatherName || 'N/A'}</p>
                        <p><span className="font-semibold">Mother's Name:</span> {studentProfile.guardian?.motherName || 'N/A'}</p>
                        <p><span className="font-semibold">Primary Contact:</span> {studentProfile.guardian?.primaryEmail || 'N/A'}</p>
                    </div>
                </section>

                <section className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold border-b pb-2 mb-4">Health & Emergency</h2>
                    <div className="space-y-2 text-sm text-gray-700">
                        <p><span className="font-semibold">Blood Group:</span> {studentProfile.bloodGroup || 'N/A'}</p>
                        <p><span className="font-semibold">Allergies:</span> {studentProfile.healthRecord?.allergies?.join(', ') || 'None'}</p>
                        <h3 className="font-semibold mt-4">Emergency Contacts:</h3>
                        {studentProfile.emergencyContacts?.length > 0 ? (
                            <ul className="list-disc pl-5">
                                {studentProfile.emergencyContacts.map((ec, i) => (
                                    <li key={i}>{ec.name} ({ec.relationship}): {ec.phone}</li>
                                ))}
                            </ul>
                        ) : <p>None added.</p>}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default StudentInformation;
