import React, { useEffect, useState } from 'react';
import { useLibrary } from '../../../context/LibraryContext';
import { useNavigate } from 'react-router-dom';

const DigitalLibrary = () => {
    const { recommendations, fetchRecommendations, error } = useLibrary();
    const [recsLoaded, setRecsLoaded] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                await fetchRecommendations();
            } finally {
                if (active) setRecsLoaded(true);
            }
        };
        load();
        return () => { active = false; };
    }, [fetchRecommendations]);

    const safeRecommendations = Array.isArray(recommendations) ? recommendations : [];

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            {}
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-2xl p-10 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10 max-w-2xl">
                    <h1 className="text-4xl font-bold mb-4">EduMentor Digital Library</h1>
                    <p className="text-blue-100 text-lg mb-8">Access thousands of E-Books, Video Lectures, and Study Materials tailored to your curriculum.</p>
                    <div className="flex space-x-4">
                        <button onClick={() => navigate('/library/explore')} className="bg-white text-blue-800 px-6 py-3 rounded-lg font-bold shadow-md hover:bg-gray-50 transition">
                            Explore Resources
                        </button>
                        <button onClick={() => navigate('/library/knowledge-base')} className="bg-blue-600 bg-opacity-50 text-white border border-blue-400 px-6 py-3 rounded-lg font-bold hover:bg-opacity-70 transition">
                            Knowledge Base
                        </button>
                    </div>
                </div>
                {}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-white opacity-10 rounded-full blur-3xl"></div>
            </div>

            {}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path></svg>
                    Recommended For You
                </h2>
                
                {!recsLoaded ? (
                    <div className="flex space-x-4 overflow-x-auto pb-4">
                        {[1,2,3,4].map(i => (
                            <div key={i} className="min-w-[280px] h-[320px] bg-gray-100 animate-pulse rounded-xl"></div>
                        ))}
                    </div>
                ) : safeRecommendations.length === 0 ? (
                    <div className="bg-white border border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-500 text-sm">
                        {error ? `Unable to load recommendations: ${error}` : 'No personalized recommendations available yet. Browse categories below to explore resources.'}
                    </div>
                ) : (
                    <div className="flex space-x-6 overflow-x-auto pb-6 pt-2 px-2 -mx-2">
                        {safeRecommendations.map(resource => (
                            <div key={resource._id} className="min-w-[280px] max-w-[280px] bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition duration-300 cursor-pointer overflow-hidden flex flex-col">
                                <div className="h-40 bg-gray-200 relative">
                                    {resource.thumbnailUrl ? (
                                        <img src={resource.thumbnailUrl} alt={resource.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-300">
                                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                                        </div>
                                    )}
                                    <div className="absolute top-3 right-3 px-2 py-1 bg-black bg-opacity-70 text-white text-xs font-bold rounded">
                                        {resource.type}
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col justify-between">
                                    <div>
                                        <span className="text-xs font-semibold text-blue-600 tracking-wider uppercase">{resource.subject}</span>
                                        <h3 className="font-bold text-gray-900 mt-1 mb-2 line-clamp-2">{resource.title}</h3>
                                    </div>
                                    <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
                                        <span className="flex items-center">
                                            <svg className="w-4 h-4 mr-1 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                                            {resource.averageRating}
                                        </span>
                                        <span>{resource.viewCount} Views</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Browse by Category</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'History', 'Literature', 'Languages'].map((subject) => (
                        <div key={subject} onClick={() => navigate(`/library/explore?subject=${encodeURIComponent(subject)}`)} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center font-semibold text-gray-700 cursor-pointer hover:bg-blue-50 hover:text-blue-700 transition">
                            {subject}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DigitalLibrary;
