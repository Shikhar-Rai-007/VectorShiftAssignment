// ui.js — main canvas
// Uses ReactFlow's own useNodesState/useEdgesState for canvas state,
// and syncs a snapshot to Zustand (via setPipeline) only for submit.js to read.

import { useState, useRef, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls, Background, MiniMap, BackgroundVariant,
  useNodesState, useEdgesState, addEdge, MarkerType,
} from 'reactflow';
import { useStore } from './store';
import { InputNode }    from './nodes/inputNode';
import { LLMNode }      from './nodes/llmNode';
import { OutputNode }   from './nodes/outputNode';
import { TextNode }     from './nodes/textNode';
import { PromptNode }   from './nodes/promptNode';
import 'reactflow/dist/style.css';

const proOptions = { hideAttribution: true };

// nodeTypes must be defined outside the component to keep a stable reference
const nodeTypes = {
  customInput:  InputNode,
  customOutput: OutputNode,
  llm:          LLMNode,
  text:         TextNode,
  prompt:       PromptNode,
};

export const PipelineUI = () => {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  // ReactFlow owns canvas state — no Zustand involvement here
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const { getNodeID, setPipeline } = useStore();

  // Sync snapshot to Zustand after every change so submit.js can read it
  useEffect(() => {
    setPipeline(nodes, edges);
  }, [nodes, edges, setPipeline]);

  const onConnect = useCallback((connection) => {
    setEdges((eds) => addEdge(
      { ...connection, type: 'smoothstep', animated: true,
        markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } },
      eds
    ));
  }, [setEdges]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    const bounds = reactFlowWrapper.current.getBoundingClientRect();
    const raw = e.dataTransfer.getData('application/reactflow');
    if (!raw) return;
    const { nodeType: type } = JSON.parse(raw);
    if (!type) return;
    const position = reactFlowInstance.project({
      x: e.clientX - bounds.left,
      y: e.clientY - bounds.top,
    });
    const nodeID = getNodeID(type);
    setNodes((nds) => [...nds, { id: nodeID, type, position, data: { id: nodeID, nodeType: type } }]);
  }, [reactFlowInstance, getNodeID, setNodes]);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div ref={reactFlowWrapper} style={{ flex: 1, height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setReactFlowInstance}
        isValidConnection={() => true}
        nodeTypes={nodeTypes}
        proOptions={proOptions}
        snapGrid={[16, 16]}
        connectionLineType="smoothstep"
        deleteKeyCode="Delete"
        fitView
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#252535" />
        <Controls />
        <MiniMap
          nodeColor={() => '#363650'}
          maskColor="rgba(8,8,15,0.75)"
          style={{ bottom: 60 }}
        />
      </ReactFlow>
    </div>
  );
};
