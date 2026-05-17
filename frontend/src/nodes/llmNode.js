// llmNode.js — rebuilt with BaseNode abstraction
import { createNode } from './BaseNode';

export const LLMNode = createNode({
  title:    'LLM',
  color:    'purple',
  icon:     '✦',
  category: 'model',
  inputs:  [{ id: 'system', label: 'system' }, { id: 'prompt', label: 'prompt' }],
  outputs: [{ id: 'response', label: 'response' }],
  fields: [
    { id: 'model',       label: 'Model',       type: 'select', default: 'gpt-4o',
      options: ['gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo', 'claude-sonnet-4-6', 'claude-haiku-4-5', 'gemini-1.5-pro'] },
    { id: 'temperature', label: 'Temperature', type: 'number', default: '0.7', placeholder: '0 – 2' },
    { id: 'maxTokens',   label: 'Max Tokens',  type: 'number', default: '1024', placeholder: 'tokens' },
  ],
  width: 230,
});
