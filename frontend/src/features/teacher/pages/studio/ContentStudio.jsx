import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useContentStudio } from '../../../../context/ContentStudioContext';

const ContentStudio = () => {
    const { projects, fetchProjects, loading } = useContentStudio();

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    if (loading) return <div className="p-6">Loading Studio...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Content Studio</h1>
                <button className="px-4 py-2 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700">
                    + New Project
                </button>
            </div>

            <section className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold border-b pb-2 mb-4">My Projects</h2>
                {projects.length === 0 ? (
                    <p className="text-gray-500">No projects found. Create one to get started.</p>
                ) : (
                    <div className="grid md:grid-cols-3 gap-4">
                        {projects.map(proj => (
                            <div key={proj._id} className="border p-4 rounded-lg flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-lg text-blue-700">{proj.title}</h3>
                                    <p className="text-sm text-gray-500 mb-2">Status: {proj.status}</p>
                                    <p className="text-xs text-gray-600 line-clamp-3">{proj.description}</p>
                                </div>
                                <Link to={`/teacher/studio/project/${proj._id}`} className="mt-4 text-center text-sm font-semibold border border-blue-600 text-blue-600 rounded py-2 hover:bg-blue-50">
                                    Open Builder
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>
            
            <div className="grid md:grid-cols-2 gap-6">
                <section className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold border-b pb-2 mb-4">Recent Drafts</h2>
                    <p className="text-sm text-gray-500">No recent drafts.</p>
                </section>
                <section className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold border-b pb-2 mb-4">Publishing Queue</h2>
                    <p className="text-sm text-gray-500">No active jobs.</p>
                </section>
            </div>
        </div>
    );
};

export default ContentStudio;
