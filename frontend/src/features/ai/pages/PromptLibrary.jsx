import React, { useEffect } from 'react';
import { useAICopilot } from '../../../context/AICopilotContext';

const PromptLibrary = () => {
    const { prompts, fetchPrompts, loading } = useAICopilot();

    useEffect(() => {
        fetchPrompts();
    }, [fetchPrompts]);

    if (loading) return <div className="p-6">Loading Prompt Library...</div>;

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Prompt Library</h1>
                <button className="px-4 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                    + New Template
                </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {prompts.map(prompt => (
                    <div key={prompt._id} className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-lg text-gray-800">{prompt.name}</h3>
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded uppercase tracking-wider">{prompt.category}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{prompt.description}</p>
                        
                        <div className="bg-gray-50 p-3 rounded text-sm text-gray-500 font-mono mb-4">
                            {prompt.templateString.length > 100 ? prompt.templateString.substring(0, 100) + '...' : prompt.templateString}
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-4">
                            {prompt.variables.map(v => (
                                <span key={v} className="text-xs bg-blue-50 text-blue-600 border border-blue-200 px-2 py-1 rounded">
                                    {`{{${v}}}`}
                                </span>
                            ))}
                        </div>
                        
                        <button className="w-full py-2 border text-gray-700 font-semibold rounded hover:bg-gray-50">
                            Use Template
                        </button>
                    </div>
                ))}
            </div>
            {prompts.length === 0 && <p className="text-gray-500 text-center py-12">No prompt templates available for your role.</p>}
        </div>
    );
};

export default PromptLibrary;
