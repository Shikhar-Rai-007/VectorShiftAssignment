// nodes/BaseNode.js
// ─────────────────────────────────────────────────────────────────────────────
// createNode(config) → React component
//
// This is the single abstraction that every node type is built from.
// Defining a new node requires only a plain-object config — no JSX, no
// repeated Handle boilerplate, no copy-pasted style blocks.
//
// config shape:
//   title    : string                    node header label
//   color    : ColorKey                  accent palette key (see PALETTE)
//   icon     : string                    emoji / glyph shown in header badge
//   category : string                    small sub-label under the title
//   inputs   : { id, label }[]           left-side target handles
//   outputs  : { id, label }[]           right-side source handles
//   fields   : FieldConfig[]             editable fields rendered in the body
//   width    : number  (default 220)     node width in px
//
// FieldConfig:
//   id          string
//   label       string
//   type        'text' | 'textarea' | 'select' | 'number' | 'toggle'
//   default     any
//   options     string[]   (select only)
//   placeholder string
//   rows        number     (textarea only)
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback } from 'react';
import { Handle, Position } from 'reactflow';

const PALETTE = {
  purple: { main: '#6c5ce7', dim: 'rgba(108,92,231,0.12)',  glow: 'rgba(108,92,231,0.35)' },
  green:  { main: '#00cec9', dim: 'rgba(0,206,201,0.12)',   glow: 'rgba(0,206,201,0.35)'  },
  orange: { main: '#fd9644', dim: 'rgba(253,150,68,0.12)',  glow: 'rgba(253,150,68,0.35)' },
  cyan:   { main: '#74b9ff', dim: 'rgba(116,185,255,0.12)', glow: 'rgba(116,185,255,0.35)'},
  pink:   { main: '#fd79a8', dim: 'rgba(253,121,168,0.12)', glow: 'rgba(253,121,168,0.35)'},
  yellow: { main: '#ffeaa7', dim: 'rgba(255,234,167,0.12)', glow: 'rgba(255,234,167,0.35)'},
  red:    { main: '#ff6b81', dim: 'rgba(255,107,129,0.12)', glow: 'rgba(255,107,129,0.35)'},
};

export function createNode(config) {
  const {
    title    = 'Node',
    color    = 'purple',
    icon     = '◈',
    category = '',
    inputs   = [],
    outputs  = [],
    fields   = [],
    width    = 220,
  } = config;

  const pal = PALETTE[color] ?? PALETTE.purple;

  // The component returned here is what ReactFlow renders
  function NodeComponent({ id, data }) {
    // Initialise field values from data prop or field defaults
    const [values, setValues] = useState(() =>
      Object.fromEntries(fields.map(f => [f.id, data?.[f.id] ?? f.default ?? '']))
    );
    const [hovered, setHovered] = useState(false);

    const update = useCallback((fieldId, val) =>
      setValues(prev => ({ ...prev, [fieldId]: val })), []);

    // ── helpers ──────────────────────────────────────────────────────────────
    const handleTop = (idx, total) =>
      total === 1 ? '50%' : `${((idx + 1) / (total + 1)) * 100}%`;

    const handleStyle = (extra = {}) => ({
      background: pal.main,
      border: '2px solid var(--bg-card)',
      width: 10, height: 10,
      ...extra,
    });

    // ── render ───────────────────────────────────────────────────────────────
    return (
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width,
          background: 'var(--bg-card)',
          border: `1px solid ${hovered ? pal.main + '70' : 'var(--border)'}`,
          borderRadius: 'var(--node-radius)',
          boxShadow: hovered
            ? `0 8px 32px rgba(0,0,0,0.65), 0 0 0 1px ${pal.main}50, 0 0 20px ${pal.glow}`
            : 'var(--shadow-node)',
          transition: 'border-color 0.2s, box-shadow 0.2s',
          animation: 'fadeSlideIn 0.22s ease',
          position: 'relative',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {/* ── Input handles (left) ─────────────────────────────────────────── */}
        {inputs.map((inp, i) => (
          <Handle
            key={inp.id}
            type="target"
            position={Position.Left}
            id={`${id}-${inp.id}`}
            style={handleStyle({ top: handleTop(i, inputs.length) })}
            title={inp.label}
          />
        ))}

        {/* ── Output handles (right) ───────────────────────────────────────── */}
        {outputs.map((out, i) => (
          <Handle
            key={out.id}
            type="source"
            position={Position.Right}
            id={`${id}-${out.id}`}
            style={handleStyle({ top: handleTop(i, outputs.length) })}
            title={out.label}
          />
        ))}

        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div style={{
          background: pal.dim,
          borderBottom: `1px solid ${pal.main}28`,
          borderRadius: 'var(--node-radius) var(--node-radius) 0 0',
          padding: '9px 12px 8px',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          {/* Icon badge */}
          <div style={{
            width: 26, height: 26, borderRadius: 6, flexShrink: 0,
            background: pal.dim, border: `1px solid ${pal.main}38`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, color: pal.main, fontFamily: 'var(--font-mono)',
          }}>
            {icon}
          </div>

          {/* Title + category */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12,
              color: 'var(--text-primary)', letterSpacing: 0.2,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {title}
            </div>
            {category && (
              <div style={{
                fontSize: 8, color: pal.main, letterSpacing: 1.4,
                textTransform: 'uppercase', marginTop: 1, opacity: 0.9,
              }}>
                {category}
              </div>
            )}
          </div>

          {/* Status dot */}
          <div style={{
            width: 5, height: 5, borderRadius: '50%', flexShrink: 0,
            background: pal.main, boxShadow: `0 0 5px ${pal.main}`,
            animation: 'pulseGlow 2.5s ease-in-out infinite',
          }} />
        </div>

        {/* ── Handle port labels ────────────────────────────────────────────── */}
        {inputs.map((inp, i) => (
          <PortLabel key={`il-${inp.id}`} label={inp.label} side="left"
            top={handleTop(i, inputs.length)} color={pal.main} />
        ))}
        {outputs.map((out, i) => (
          <PortLabel key={`ol-${out.id}`} label={out.label} side="right"
            top={handleTop(i, outputs.length)} color={pal.main} />
        ))}

        {/* ── Fields ───────────────────────────────────────────────────────── */}
        {fields.length > 0 && (
          <div style={{ padding: '10px 11px 12px', display: 'flex', flexDirection: 'column', gap: 7 }}>
            {fields.map(field => (
              <Field
                key={field.id}
                field={field}
                value={values[field.id]}
                onChange={val => update(field.id, val)}
                accentColor={pal.main}
                accentGlow={pal.glow}
              />
            ))}
          </div>
        )}

        {/* Spacer when no fields but handles exist */}
        {fields.length === 0 && (inputs.length > 0 || outputs.length > 0) && (
          <div style={{ height: 28 }} />
        )}
      </div>
    );
  }

  NodeComponent.displayName = title.replace(/\s+/g, '') + 'Node';
  return NodeComponent;
}

// ── Port label ────────────────────────────────────────────────────────────────
function PortLabel({ label, side, top, color }) {
  const isLeft = side === 'left';
  return (
    <div style={{
      position: 'absolute',
      [isLeft ? 'left' : 'right']: 14,
      top,
      transform: 'translateY(-50%)',
      fontSize: 8, color, opacity: 0.75,
      letterSpacing: 0.4, fontFamily: 'var(--font-mono)',
      pointerEvents: 'none',
      textAlign: isLeft ? 'left' : 'right',
    }}>
      {label}
    </div>
  );
}

// ── Field renderer ─────────────────────────────────────────────────────────────
function Field({ field, value, onChange, accentColor, accentGlow }) {
  const label = (
    <div style={{
      fontSize: 8, color: 'var(--text-muted)', letterSpacing: 1.1,
      textTransform: 'uppercase', marginBottom: 3,
    }}>
      {field.label}
    </div>
  );

  const base = {
    width: '100%',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 5,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    padding: '4px 7px',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    resize: 'none',
  };

  const onFocus = e => {
    e.target.style.borderColor = accentColor + '70';
    e.target.style.boxShadow = `0 0 0 2px ${accentGlow}`;
  };
  const onBlur = e => {
    e.target.style.borderColor = 'var(--border)';
    e.target.style.boxShadow = 'none';
  };

  if (field.type === 'toggle') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 8, color: 'var(--text-muted)', letterSpacing: 1.1, textTransform: 'uppercase' }}>
          {field.label}
        </div>
        <button
          onClick={() => onChange(!value)}
          style={{
            width: 32, height: 18, borderRadius: 9, border: 'none', cursor: 'pointer',
            background: value ? accentColor : 'var(--border)', position: 'relative',
            transition: 'background 0.2s', padding: 0, flexShrink: 0,
          }}
        >
          <span style={{
            position: 'absolute', top: 2, left: value ? 16 : 2,
            width: 14, height: 14, borderRadius: '50%', background: '#fff',
            transition: 'left 0.2s', display: 'block',
          }} />
        </button>
      </div>
    );
  }

  if (field.type === 'select') {
    return (
      <div>
        {label}
        <select value={value} onChange={e => onChange(e.target.value)}
          style={{ ...base, cursor: 'pointer' }} onFocus={onFocus} onBlur={onBlur}>
          {(field.options ?? []).map(o => (
            <option key={o} value={o} style={{ background: '#13131e' }}>{o}</option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === 'textarea') {
    return (
      <div>
        {label}
        <textarea value={value} onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder ?? ''} rows={field.rows ?? 3}
          style={base} onFocus={onFocus} onBlur={onBlur} />
      </div>
    );
  }

  if (field.type === 'number') {
    return (
      <div>
        {label}
        <input type="number" value={value} onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder ?? ''} style={base} onFocus={onFocus} onBlur={onBlur} />
      </div>
    );
  }

  // default → text
  return (
    <div>
      {label}
      <input type="text" value={value} onChange={e => onChange(e.target.value)}
        placeholder={field.placeholder ?? ''} style={base} onFocus={onFocus} onBlur={onBlur} />
    </div>
  );
}

export default createNode;
