import React, { useEffect } from 'react';
import { useIntegration } from '../../../context/IntegrationContext';

const APIKeys = () => {
    const { apiKeys, fetchApiKeys, generateApiKey, revokeApiKey, loading } = useIntegration();

    useEffect(() => {
        fetchApiKeys();
    }, [fetchApiKeys]);

    const handleGenerate = async () => {
        const name = prompt("Enter a name for this API Key (e.g. 'Production App'):");
        if (!name) return;
        
        try {
            const result = await generateApiKey({ name });
            
            alert(`API Key generated successfully! Please copy it now, it will not be shown again.\n\nKey: ${result.rawKey}`);
        } catch (e) {
            alert('Failed to generate API Key');
        }
    };

    if (loading) return <div className="p-6">Loading API Keys...</div>;

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">API Keys</h1>
                <button onClick={handleGenerate} className="px-4 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                    + Generate New Key
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-4 font-semibold text-sm text-gray-600">Name</th>
                            <th className="p-4 font-semibold text-sm text-gray-600">Key Prefix</th>
                            <th className="p-4 font-semibold text-sm text-gray-600">Total Requests</th>
                            <th className="p-4 font-semibold text-sm text-gray-600">Created</th>
                            <th className="p-4 font-semibold text-sm text-gray-600">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {apiKeys.map(key => (
                            <tr key={key._id} className="border-b">
                                <td className="p-4 font-medium">{key.name}</td>
                                <td className="p-4 text-gray-500 font-mono text-sm">{key.prefix}</td>
                                <td className="p-4">{key.totalRequests}</td>
                                <td className="p-4 text-sm text-gray-500">{new Date(key.createdAt).toLocaleDateString()}</td>
                                <td className="p-4">
                                    <button 
                                        onClick={() => { if(window.confirm('Are you sure you want to revoke this key?')) revokeApiKey(key._id); }} 
                                        className="text-red-600 text-sm font-semibold hover:underline"
                                    >
                                        Revoke
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {apiKeys.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-6 text-center text-gray-500">No active API keys found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default APIKeys;
