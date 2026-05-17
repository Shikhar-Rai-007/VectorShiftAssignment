import { create } from "zustand";
export const useStore = create((set, get) => ({
  nodes: [],
  edges: [],
  setPipeline: (nodes, edges) => set({ nodes, edges }),
  nodeIDs: {},
  getNodeID: (type) => {
    const newIDs = { ...get().nodeIDs };
    newIDs[type] = (newIDs[type] ?? 0) + 1;
    set({ nodeIDs: newIDs });
    return `${type}-${newIDs[type]}`;
  },
}));
