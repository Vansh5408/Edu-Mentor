import React, { useEffect } from 'react';
import { useCareer } from '../../../../context/CareerContext';

const CareerExplorer = () => {
    const { careers, fetchCareers, loading } = useCareer();

    useEffect(() => {
        fetchCareers();
    }, [fetchCareers]);

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Explore Careers</h1>
            
            {loading ? (
                <p>Loading catalog...</p>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {careers.map(career => (
                        <div key={career._id} className="bg-white p-6 rounded-lg shadow border flex flex-col justify-between">
                            <div>
                                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full mb-2">{career.category}</span>
                                <h2 className="text-xl font-bold mb-2">{career.title}</h2>
                                <p className="text-sm text-gray-600 line-clamp-3 mb-4">{career.overview}</p>
                                
                                <div className="mb-4">
                                    <h4 className="text-sm font-semibold">Key Skills:</h4>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {career.requiredSkills?.slice(0, 3).map(skill => (
                                            <span key={skill} className="bg-gray-100 text-gray-700 px-2 py-1 text-xs rounded">{skill}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            
                            <button className="w-full text-center text-blue-600 font-semibold border border-blue-600 rounded py-2 hover:bg-blue-50 transition-colors">
                                View Details
                            </button>
                        </div>
                    ))}
                    {careers.length === 0 && (
                        <div className="col-span-full text-center py-10 text-gray-500">
                            No careers found in the catalog.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CareerExplorer;
