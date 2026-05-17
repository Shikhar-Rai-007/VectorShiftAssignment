// textNode.js — Part 3: dynamic resize + variable handle detection
import { useState, useEffect, useRef, useCallback } from 'react';
import { Handle, Position } from 'reactflow';

const PAL = { main: '#6c5ce7', dim: 'rgba(108,92,231,0.12)', glow: 'rgba(108,92,231,0.35)' };
const VAR_RE = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
const MIN_W = 220, MAX_W = 500, MIN_H = 60;

function extractVars(text) {
  const seen = new Set();
  let m;
  const re = new RegExp(VAR_RE.source, 'g');
  while ((m = re.exec(text)) !== null) seen.add(m[1]);
  return [...seen];
}

export const TextNode = ({ id, data }) => {
  const [text, setText] = useState(data?.text ?? '{{input}}');
  const [hovered, setHovered] = useState(false);
  const [dims, setDims] = useState({ w: MIN_W, h: MIN_H });
  const taRef = useRef(null);
  // Track previous dims to avoid setState when nothing changed
  const dimsRef = useRef({ w: MIN_W, h: MIN_H });

  // ── Auto-resize ────────────────────────────────────────────────────────────
  // We mutate the textarea height directly via the DOM (no state), then only
  // call setDims for the *node wrapper* width/height when the values change.
  // This breaks the render → effect → render loop.
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;

    // Temporarily shrink to measure natural scroll height, without setState
    el.style.height = '0px';
    const newH = Math.max(MIN_H, Math.min(el.scrollHeight, 300));
    el.style.height = newH + 'px';   // write directly to DOM — no re-render

    // Width from longest line
    const longestLine = text.split('\n').reduce((a, b) => b.length > a.length ? b : a, '');
    const newW = Math.max(MIN_W, Math.min(MIN_W + longestLine.length * 5.5, MAX_W));
    const roundedW = Math.round(newW);

    // Only call setDims when the value actually changes — prevents infinite loop
    if (roundedW !== dimsRef.current.w || newH !== dimsRef.current.h) {
      dimsRef.current = { w: roundedW, h: newH };
      setDims({ w: roundedW, h: newH });
    }
  }, [text]);

  const handleChange = useCallback((e) => setText(e.target.value), []);

  const vars = extractVars(text);
  const handleTop = (i, total) => total === 1 ? '50%' : `${((i + 1) / (total + 1)) * 100}%`;
  const handleS = (extra) => ({ background: PAL.main, border: '2px solid var(--bg-card)', width: 10, height: 10, ...extra });

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: dims.w,
        background: 'var(--bg-card)',
        border: `1px solid ${hovered ? PAL.main + '70' : 'var(--border)'}`,
        borderRadius: 'var(--node-radius)',
        boxShadow: hovered
          ? `0 8px 32px rgba(0,0,0,0.65), 0 0 0 1px ${PAL.main}50, 0 0 20px ${PAL.glow}`
          : 'var(--shadow-node)',
        transition: 'border-color 0.2s, box-shadow 0.2s, width 0.15s',
        animation: 'fadeSlideIn 0.22s ease',
        position: 'relative',
        fontFamily: 'var(--font-mono)',
      }}
    >
      {/* Variable input handles (left) */}
      {vars.map((v, i) => (
        <Handle key={v} type="target" position={Position.Left}
          id={`${id}-${v}`} title={v}
          style={handleS({ top: handleTop(i, vars.length) })} />
      ))}

      {/* Output handle (right) */}
      <Handle type="source" position={Position.Right}
        id={`${id}-output`} style={handleS({ top: '50%' })} />

      {/* Header */}
      <div style={{
        background: PAL.dim, borderBottom: `1px solid ${PAL.main}28`,
        borderRadius: 'var(--node-radius) var(--node-radius) 0 0',
        padding: '9px 12px 8px', display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: 6, background: PAL.dim,
          border: `1px solid ${PAL.main}38`, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 12, color: PAL.main, flexShrink: 0,
        }}>T</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, color: 'var(--text-primary)' }}>Text</div>
          <div style={{ fontSize: 8, color: PAL.main, letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 1 }}>content</div>
        </div>
        <div style={{ width: 5, height: 5, borderRadius: '50%', background: PAL.main, boxShadow: `0 0 5px ${PAL.main}`, animation: 'pulseGlow 2.5s ease-in-out infinite', flexShrink: 0 }} />
      </div>

      {/* Variable port labels */}
      {vars.map((v, i) => (
        <div key={`vl-${v}`} style={{
          position: 'absolute', right: '100%', top: handleTop(i, vars.length), marginRight: 14,
          transform: 'translateY(-50%)',
          fontSize: 8, color: PAL.main, fontFamily: 'var(--font-mono)',
          background: 'var(--bg-card)', padding: '1px 4px',
          border: `1px solid ${PAL.main}35`, borderRadius: 3,
          pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 10,
          maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{v}</div>
      ))}

      {/* Body */}
      <div style={{ padding: '10px 11px 12px' }}>
        <div style={{ fontSize: 8, color: 'var(--text-muted)', letterSpacing: 1.1, textTransform: 'uppercase', marginBottom: 3 }}>Text</div>
        <textarea
          ref={taRef}
          value={text}
          onChange={handleChange}
          placeholder="Type text… use {{variable}} to add input handles"
          style={{
            width: '100%',
            minHeight: MIN_H,
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 5, color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)', fontSize: 11,
            padding: '4px 7px', outline: 'none', resize: 'none',
            overflowY: 'hidden', lineHeight: 1.65,
            transition: 'border-color 0.15s, box-shadow 0.15s',
          }}
          onFocus={e => { e.target.style.borderColor = PAL.main + '70'; e.target.style.boxShadow = `0 0 0 2px ${PAL.glow}`; }}
          onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
        />
        {/* Variable chips */}
        {vars.length > 0 && (
          <span style={{ color: PAL.main, marginLeft: 6 }}>
            · {vars.length} variable{vars.length > 1 ? 's' : ''} detected
          </span>
        )}
      </div>
    </div>
  );
};
