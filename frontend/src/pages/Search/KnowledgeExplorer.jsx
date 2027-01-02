import React, { useState } from 'react';
import { useSearch } from '../../context/SearchContext';

const KnowledgeExplorer = () => {
  const { knowledgeGraph, fetchKnowledgeGraph, loading } = useSearch();
  const [nodeId, setNodeId] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleExplore = (e) => {
    e.preventDefault();
    const trimmed = nodeId.trim();
    if (!trimmed) {
      setValidationError('Please enter a valid node ID.');
      return;
    }
    setValidationError('');
    fetchKnowledgeGraph(trimmed);
  };

  const outgoingEdges = Array.isArray(knowledgeGraph?.outgoingEdges) ? knowledgeGraph.outgoingEdges : [];

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Knowledge Graph Explorer</h1>
        <p className="text-gray-500 mt-2">Visualize the semantic relationships between educational concepts.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleExplore} className="flex space-x-4 mb-2">
          <input 
            type="text" 
            placeholder="Enter Node ID (e.g. Physics Topic ID)" 
            className="flex-1 border border-gray-300 rounded px-4 py-2 focus:ring-2 focus:ring-indigo-500"
            value={nodeId}
            onChange={(e) => { setNodeId(e.target.value); if (validationError) setValidationError(''); }}
          />
          <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 disabled:opacity-50" disabled={loading}>Explore</button>
        </form>
        {validationError && <p className="text-sm text-red-600 mb-4">{validationError}</p>}

        {loading && <div className="text-center py-12 text-gray-500">Mapping relationships...</div>}
        
        {!loading && knowledgeGraph && (
          <div className="bg-gray-50 rounded border border-gray-200 p-6 min-h-[400px] mt-4">
            <h2 className="text-xl font-bold mb-2">{knowledgeGraph.name} <span className="text-sm font-normal text-gray-500 bg-gray-200 px-2 py-1 rounded ml-2">{knowledgeGraph.type}</span></h2>
            <p className="text-gray-600 mb-6">{knowledgeGraph.description || 'No description available.'}</p>
            
            <h3 className="font-semibold text-gray-800 mb-3">Outgoing Relationships (Depth 2)</h3>
            {outgoingEdges.length > 0 ? (
              <div className="space-y-2">
                {outgoingEdges.map((edge, i) => (
                  <div key={edge._id || i} className="flex items-center space-x-3 text-sm bg-white p-3 rounded shadow-sm border border-gray-100">
                    <span className="font-mono text-xs text-gray-400">{edge.sourceNodeId}</span>
                    <span className="text-indigo-600 font-bold px-2 py-1 bg-indigo-50 rounded text-xs">{edge.relationType}</span>
                    <span className="font-mono text-xs text-gray-400">{edge.targetNodeId}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500 text-sm">No connected concepts found.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default KnowledgeExplorer;
