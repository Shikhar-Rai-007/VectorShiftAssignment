// outputNode.js — rebuilt with BaseNode abstraction
import { createNode } from './BaseNode';

export const OutputNode = createNode({
  title:    'Output',
  color:    'orange',
  icon:     '←',
  category: 'sink',
  inputs:   [{ id: 'value', label: 'value' }],
  outputs:  [],
  fields: [
    { id: 'outputName', label: 'Name', type: 'text',   default: 'output_0', placeholder: 'variable name' },
    { id: 'outputType', label: 'Type', type: 'select', default: 'Text',     options: ['Text', 'File', 'Image'] },
  ],
  width: 215,
});
