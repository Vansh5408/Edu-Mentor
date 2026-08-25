import React, { useEffect, useState } from 'react';
import { useLibrary } from '../../../context/LibraryContext';

const ResourceExplorer = () => {
    const { searchResources, searchResults, loading } = useLibrary();
    const [query, setQuery] = useState('');
    const [filters, setFilters] = useState({ subject: '', difficulty: '', type: '' });

    useEffect(() => {
        searchResources({ ...filters });
    }, [filters, searchResources]);

    const handleSearch = (e) => {
        e.preventDefault();
        searchResources({ q: query, ...filters });
    };

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50">
            {/* Sidebar Filters */}
            <div className="w-72 bg-white border-r border-gray-200 p-6 overflow-y-auto">
                <h2 className="text-xl font-bold text-gray-800 mb-6">Filters</h2>
                
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                        <select 
                            value={filters.subject} 
                            onChange={(e) => setFilters({...filters, subject: e.target.value})}
                            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border"
                        >
                            <option value="">All Subjects</option>
                            <option value="Mathematics">Mathematics</option>
                            <option value="Physics">Physics</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Resource Type</label>
                        <select 
                            value={filters.type} 
                            onChange={(e) => setFilters({...filters, type: e.target.value})}
                            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border"
                        >
                            <option value="">All Types</option>
                            <option value="E-Book">E-Book</option>
                            <option value="Video Lecture">Video Lecture</option>
                            <option value="Question Paper">Question Paper</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Difficulty</label>
                        <select 
                            value={filters.difficulty} 
                            onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
                            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border"
                        >
                            <option value="">Any Difficulty</option>
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 p-6 overflow-y-auto">
                {/* Search Bar */}
                <form onSubmit={handleSearch} className="mb-8 relative max-w-3xl">
                    <input 
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for concepts, books, or topics (e.g., 'Quantum Mechanics')..." 
                        className="w-full border border-gray-300 rounded-xl pl-12 pr-4 py-4 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <svg className="w-6 h-6 text-gray-400 absolute left-4 top-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    <button type="submit" className="absolute right-3 top-3 bg-blue-600 text-white px-6 py-1.5 rounded-lg font-semibold hover:bg-blue-700 transition">Search</button>
                </form>

                {}
                {loading ? (
                    <div className="text-center py-12 text-gray-500">Searching Library...</div>
                ) : (
                    <div>
                        <div className="mb-4 text-gray-600 font-semibold">Found {searchResults.length} resources</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {searchResults.map(resource => (
                                <div key={resource._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-lg transition cursor-pointer">
                                    <div className="h-32 bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                                        <span className="text-gray-400 font-bold">{resource.type}</span>
                                    </div>
                                    <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">{resource.subject}</span>
                                    <h3 className="font-bold text-gray-900 mt-1 mb-2 line-clamp-2">{resource.title}</h3>
                                    <p className="text-sm text-gray-500 line-clamp-2">{resource.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResourceExplorer;
