import React, { useEffect, useState } from 'react';
import { useCareer } from '../../../../context/CareerContext';

const ResumeBuilder = () => {
    const { resume, fetchResume, updateResume } = useCareer();
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState(null);

    useEffect(() => {
        fetchResume();
    }, [fetchResume]);

    useEffect(() => {
        if (resume) setFormData(resume);
    }, [resume]);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateResume(formData);
            alert('Resume saved successfully!');
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    if (!formData) return <div className="p-6">Loading Resume Data...</div>;

    return (
        <div className="p-6 max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
            {}
            <div className="bg-white p-6 shadow rounded-lg h-[80vh] overflow-y-auto">
                <h1 className="text-2xl font-bold mb-6 border-b pb-2">Resume Editor</h1>
                <form id="resumeForm" onSubmit={handleSave} className="space-y-6">
                    
                    <section>
                        <h3 className="font-semibold mb-3 text-gray-700">Personal Information</h3>
                        <div className="space-y-3">
                            <input type="text" placeholder="Full Name" className="w-full border p-2 rounded" 
                                value={formData.personalInfo?.fullName || ''} 
                                onChange={e => setFormData({...formData, personalInfo: {...formData.personalInfo, fullName: e.target.value}})} />
                            <input type="email" placeholder="Email" className="w-full border p-2 rounded" 
                                value={formData.personalInfo?.email || ''} 
                                onChange={e => setFormData({...formData, personalInfo: {...formData.personalInfo, email: e.target.value}})} />
                            <input type="text" placeholder="LinkedIn URL" className="w-full border p-2 rounded" 
                                value={formData.personalInfo?.linkedin || ''} 
                                onChange={e => setFormData({...formData, personalInfo: {...formData.personalInfo, linkedin: e.target.value}})} />
                        </div>
                    </section>

                    <section>
                        <h3 className="font-semibold mb-3 text-gray-700">Professional Summary</h3>
                        <textarea rows="4" className="w-full border p-2 rounded" placeholder="Write a brief summary..."
                            value={formData.summary || ''}
                            onChange={e => setFormData({...formData, summary: e.target.value})}></textarea>
                    </section>

                    {/* Add more dynamic sections for Education, Skills, Projects here */}

                    <button type="submit" disabled={saving} className="w-full bg-blue-600 text-white py-2 rounded shadow hover:bg-blue-700">
                        {saving ? 'Saving...' : 'Save & Update Preview'}
                    </button>
                </form>
            </div>

            {}
            <div className="bg-gray-100 p-8 rounded-lg shadow-inner flex justify-center overflow-y-auto h-[80vh]">
                <div className="bg-white w-[210mm] min-h-[297mm] shadow-lg p-10">
                    <h1 className="text-3xl font-bold uppercase tracking-wider">{formData.personalInfo?.fullName || 'YOUR NAME'}</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        {formData.personalInfo?.email} | {formData.personalInfo?.linkedin}
                    </p>
                    
                    <div className="mt-6">
                        <h2 className="text-lg font-bold border-b-2 border-gray-800 pb-1 mb-2 uppercase tracking-wide">Summary</h2>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{formData.summary || 'Summary goes here...'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResumeBuilder;
