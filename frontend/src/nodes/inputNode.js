// inputNode.js — rebuilt with BaseNode abstraction
import { createNode } from './BaseNode';

export const InputNode = createNode({
  title:    'Input',
  color:    'green',
  icon:     '→',
  category: 'source',
  inputs: [{ id: 'value', label: 'value' }],
  outputs:  [{ id: 'value', label: 'value' }],
  fields: [
    { id: 'inputName', label: 'Name', type: 'text',   default: 'input_0',  placeholder: 'variable name' },
    { id: 'inputType', label: 'Type', type: 'select', default: 'Text',     options: ['Text', 'File', 'Image', 'Number'] },

  ],
  width: 215,
});
