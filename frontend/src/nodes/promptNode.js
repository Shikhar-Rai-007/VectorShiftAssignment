import { createNode } from './BaseNode';
export const PromptNode = createNode({
  title: 'Prompt', color: 'orange', icon: '❝', category: 'template',
  inputs:  [{ id: 'vars', label: 'variables' }],
  outputs: [{ id: 'prompt', label: 'prompt' }],
  fields: [
    { id: 'template', label: 'Template', type: 'textarea', rows: 4,
      default: 'You are a helpful assistant.\n\n{{input}}', placeholder: 'Use {{variable}} syntax' },
    { id: 'role', label: 'Role', type: 'select', default: 'user', options: ['user','system','assistant'] },
  ],
  width: 245,
});
