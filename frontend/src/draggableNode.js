// draggableNode.js — styled draggable node chip
import { useState } from 'react';

export const DraggableNode = ({ type, label, icon = '◈', color = '#6c5ce7' }) => {
  const [hovered, setHovered] = useState(false);

  const onDragStart = (e) => {
    e.dataTransfer.setData('application/reactflow', JSON.stringify({ nodeType: type }));
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.opacity = '0.6';
  };
  const onDragEnd = (e) => { e.target.style.opacity = '1'; };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '7px 9px', borderRadius: 7, cursor: 'grab', userSelect: 'none',
        background: hovered ? `${color}14` : 'transparent',
        border: `1px solid ${hovered ? color + '40' : 'transparent'}`,
        transition: 'background 0.15s, border-color 0.15s',
      }}
    >
      <div style={{
        width: 24, height: 24, borderRadius: 5, flexShrink: 0,
        background: `${color}18`, border: `1px solid ${color}35`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, color, fontFamily: 'var(--font-mono)',
      }}>
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{
          fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 11,
          color: 'var(--text-primary)', whiteSpace: 'nowrap',
          overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {label}
        </div>
      </div>
    </div>
  );
};
