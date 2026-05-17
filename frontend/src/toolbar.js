// toolbar.js — styled sidebar with all 9 node types
import { DraggableNode } from './draggableNode';

const NODES = [
  { type: 'customInput',  label: 'Input',            icon: '→', color: '#00cec9' },
  { type: 'customOutput', label: 'Output',           icon: '←', color: '#fd9644' },
  { type: 'llm',          label: 'LLM',              icon: '✦', color: '#6c5ce7' },
  { type: 'text',         label: 'Text',             icon: 'T',  color: '#6c5ce7' },
  { type: 'prompt',       label: 'Prompt',  icon: '❝', color: '#fd9644' },
];

export const PipelineToolbar = () => (
  <div style={{
    width: 196,
    minWidth: 196,
    height: '100vh',
    background: 'var(--bg-secondary)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    flexShrink: 0,
  }}>
    {/* Logo */}
    <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, letterSpacing: -0.3 }}>
        Vector<span style={{ color: 'var(--accent-light)' }}>Shift</span>
      </div>
      <div style={{ fontSize: 8, color: 'var(--text-muted)', letterSpacing: 1.8, textTransform: 'uppercase', marginTop: 3 }}>
        Pipeline Builder
      </div>
    </div>

    {/* Section header */}
    <div style={{ padding: '12px 16px 6px', fontSize: 8, color: 'var(--text-muted)', letterSpacing: 1.8, textTransform: 'uppercase' }}>
      Nodes
    </div>

    {/* Node list */}
    <div style={{ padding: '0 8px 12px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {NODES.map(n => (
        <DraggableNode key={n.type} type={n.type} label={n.label} icon={n.icon} color={n.color} />
      ))}
    </div>

    {/* Footer hint */}
    <div style={{
      padding: '10px 14px',
      borderTop: '1px solid var(--border)',
      fontSize: 8.5,
      color: 'var(--text-muted)',
      lineHeight: 1.6,
      fontFamily: 'var(--font-mono)',
    }}>
      Drag nodes onto canvas.<br/>Connect handles to build pipelines.
    </div>
  </div>
);
