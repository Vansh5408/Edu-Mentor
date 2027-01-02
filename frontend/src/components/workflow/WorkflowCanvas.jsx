import React, { useState, useCallback } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import NodeConfigPanel from './NodeConfigPanel';
import { workflowApi } from '../../services/workflowApi';

const initialNodes = [
  {
    id: 'start-1',
    type: 'input',
    data: { label: 'Start Node (Event Trigger)' },
    position: { x: 250, y: 5 },
  },
];

const initialEdges = [];

const WorkflowCanvas = () => {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [selectedNode, setSelectedNode] = useState(null);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [],
  );

  const onNodeClick = (_, node) => {
    setSelectedNode(node);
  };

  const addNode = (type) => {
    const newNode = {
      id: `${type}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: 'default',
      position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      data: { label: `${type} node`, nodeType: type, config: {} },
    };
    setNodes((prev) => [...prev, newNode]);
  };

  const updateNodeConfig = (id, newConfig) => {
    setNodes((prev) => prev.map(n => (n.id === id ? { ...n, data: { ...n.data, config: newConfig } } : n)));
    setSelectedNode((prev) => (prev && prev.id === id ? { ...prev, data: { ...prev.data, config: newConfig } } : prev));
  };

  const saveWorkflow = async () => {
    const payload = {
      name: 'New Workflow ' + Date.now(),
      triggerEvent: 'CUSTOM_EVENT',
      nodes: nodes.map(n => ({
        id: n.id,
        type: n.data?.nodeType || 'default',
        position: n.position,
        data: n.data
      })),
      edges: edges.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle
      }))
    };
    try {
      await workflowApi.createWorkflow(payload);
      alert('Workflow saved successfully!');
    } catch (error) {
      alert('Error saving workflow');
      console.error(error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <div className="flex-grow relative h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          fitView
        >
          <Background />
          <Controls />
          <Panel position="top-left" className="bg-white p-2 rounded shadow flex gap-2">
            <button onClick={() => addNode('approval')} className="px-3 py-1 bg-blue-500 text-white rounded">Add Approval</button>
            <button onClick={() => addNode('email')} className="px-3 py-1 bg-green-500 text-white rounded">Add Email</button>
            <button onClick={() => addNode('condition')} className="px-3 py-1 bg-yellow-500 text-white rounded">Add Condition</button>
            <button onClick={saveWorkflow} className="px-3 py-1 bg-indigo-600 text-white rounded ml-4">Save Workflow</button>
          </Panel>
        </ReactFlow>
      </div>
      {selectedNode && (
        <NodeConfigPanel
          key={selectedNode.id}
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
          onUpdate={(newConfig) => updateNodeConfig(selectedNode.id, newConfig)}
        />
      )}
    </div>
  );
};

export default WorkflowCanvas;
