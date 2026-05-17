// submit.js — Part 4: backend integration + result alert
import { useState } from 'react';
import { useStore } from './store';




/* ── Result Modal ─────────────────────────────────────────────────────────── */
function ResultModal({ result, onClose }) {
  if (!result) return null;
  const isErr = !result.ok;
  const { num_nodes, num_edges, is_dag } = result.data ?? {};

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-bright)',
          borderRadius: 14, padding: '28px 30px',
          minWidth: 310, maxWidth: 400,
          boxShadow: '0 24px 60px rgba(0,0,0,0.75)',
          animation: 'modalIn 0.24s cubic-bezier(0.34,1.56,0.64,1)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {isErr ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{ fontSize: 22 }}>⚠️</span>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--red)' }}>
                Connection Failed
              </div>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 20 }}>
              {result.error ?? 'Could not reach the backend. Make sure uvicorn is running on port 8000.'}
            </p>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 22 }}>🔍</span>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                Pipeline Analysis
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              <StatRow icon="◈" label="Nodes"    value={num_nodes} color="var(--cyan)"   />
              <StatRow icon="⟶" label="Edges"    value={num_edges} color="var(--accent-light)" />
              <StatRow
                icon={is_dag ? '✓' : '✗'}
                label="Valid DAG"
                value={is_dag ? 'Yes' : 'No'}
                color={is_dag ? 'var(--green)' : 'var(--red)'}
              />
            </div>
            {!is_dag && (
              <div style={{
                background: 'var(--red-dim)', border: '1px solid rgba(255,107,129,0.28)',
                borderRadius: 7, padding: '8px 11px', marginBottom: 18,
                fontSize: 10, color: 'var(--red)', lineHeight: 1.6,
              }}>
                ⚠ Pipeline contains a cycle. Execution requires an acyclic graph.
              </div>
            )}
          </>
        )}
        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '9px', borderRadius: 7,
            border: '1px solid var(--border-bright)', background: 'var(--bg-secondary)',
            color: 'var(--text-primary)', fontFamily: 'var(--font-display)',
            fontWeight: 600, fontSize: 12, cursor: 'pointer', letterSpacing: 0.3,
            transition: 'background 0.15s, border-color 0.15s',
          }}
          onMouseEnter={e => { e.target.style.background = 'var(--bg-card-hover)'; e.target.style.borderColor = 'var(--accent)'; }}
          onMouseLeave={e => { e.target.style.background = 'var(--bg-secondary)';  e.target.style.borderColor = 'var(--border-bright)'; }}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

function StatRow({ icon, label, value, color }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '9px 13px', background: 'var(--bg-secondary)',
      borderRadius: 7, border: '1px solid var(--border)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 12, color, fontFamily: 'var(--font-mono)' }}>{icon}</span>
        <span style={{ fontSize: 10, color: 'var(--text-secondary)', letterSpacing: 0.4 }}>{label}</span>
      </div>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, color }}>{value}</span>
    </div>
  );
}

/* ── Submit Button ────────────────────────────────────────────────────────── */
export const SubmitButton = () => {
  const { nodes, edges } = useStore();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/pipelines/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges }),
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
      const data = await res.json();
      setResult({ ok: true, data });
    } catch (err) {
      setResult({ ok: false, error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Bottom bar */}
      <div style={{
        height: 50, background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px', flexShrink: 0, zIndex: 10,
      }}>
        {/* Live stats */}
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Stat label="Nodes" value={nodes.length} color="var(--cyan)" />
          <Stat label="Edges" value={edges.length} color="var(--accent-light)" />
        </div>

        <div style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: 0.5 }}>
          Delete key removes selection
        </div>

        {/* Run button */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            padding: '7px 20px', borderRadius: 7,
            border: '1px solid var(--accent)',
            background: loading ? 'transparent' : 'var(--accent-dim)',
            color: loading ? 'var(--text-muted)' : 'var(--accent-light)',
            fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12,
            cursor: loading ? 'not-allowed' : 'pointer',
            letterSpacing: 0.4, transition: 'all 0.15s',
            display: 'flex', alignItems: 'center', gap: 6,
          }}
          onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; } }}
          onMouseLeave={e => { if (!loading) { e.currentTarget.style.background = 'var(--accent-dim)'; e.currentTarget.style.color = 'var(--accent-light)'; } }}
        >
          {loading
            ? <><span style={{ display: 'inline-block', animation: 'spin 0.8s linear infinite' }}>◌</span> Parsing…</>
            : <>▶ Run Pipeline</>}
        </button>
      </div>

      <ResultModal result={result} onClose={() => setResult(null)} />
    </>
  );
};

function Stat({ label, value, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color }}>{value}</span>
      <span style={{ fontSize: 8, color: 'var(--text-muted)', letterSpacing: 1.4, textTransform: 'uppercase' }}>{label}</span>
    </div>
  );
}
