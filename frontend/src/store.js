// store.js
// Zustand handles: unique ID generation + pipeline snapshot for submit.js
// ReactFlow canvas state lives in useNodesState/useEdgesState inside PipelineUI
// to avoid the Zustand-set -> re-render -> ReactFlow-change -> infinite loop.

import { create } from "zustand";

export const useStore = create((set, get) => ({
  // Snapshot written by PipelineUI on every change, read by SubmitButton
  nodes: [],
  edges: [],
  setPipeline: (nodes, edges) => set({ nodes, edges }),

  // Stable per-type ID counter
  nodeIDs: {},
  getNodeID: (type) => {
    const newIDs = { ...get().nodeIDs };
    newIDs[type] = (newIDs[type] ?? 0) + 1;
    set({ nodeIDs: newIDs });
    return `${type}-${newIDs[type]}`;
  },
}));
