import React, { useMemo, useState } from 'react';
import {
  Zap,
  Flame,
  Sliders,
  AlertTriangle,
  Heart,
  Share2,
  Download,
  Copy,
  RotateCcw,
  Plus,
  Clock,
} from 'lucide-react';
import { STARTER_MICROAPPS } from './data/templates';
import {
  buildVerdictReceipt,
  downloadText,
  evaluateCanvas,
  materializeFromThoughtDump,
} from './utils/canvasEngine';

export default function App() {
  const [selectedTemplateId, setSelectedTemplateId] = useState(STARTER_MICROAPPS[0].id);
  const [activeApp, setActiveApp] = useState(() =>
    JSON.parse(JSON.stringify(STARTER_MICROAPPS[0]))
  );
  const [thoughtDump, setThoughtDump] = useState('');
  const [walkAwayTrigger, setWalkAwayTrigger] = useState(
    'If hidden stress or costs exceed expectations after 60 days, execute clean exit plan.'
  );
  const [burnedReceipt, setBurnedReceipt] = useState(null);
  const [copiedMsg, setCopiedMsg] = useState('');

  const evaluation = useMemo(() => evaluateCanvas(activeApp), [activeApp]);

  const loadTemplate = (tpl) => {
    setSelectedTemplateId(tpl.id);
    setActiveApp(JSON.parse(JSON.stringify(tpl)));
    setBurnedReceipt(null);
  };

  const handleMaterializeThought = () => {
    if (!thoughtDump.trim()) return;
    const generated = materializeFromThoughtDump(thoughtDump);
    setSelectedTemplateId('custom');
    setActiveApp(generated);
    setBurnedReceipt(null);
  };

  const updateWeight = (criterionId, value) => {
    setActiveApp((prev) => ({
      ...prev,
      criteria: prev.criteria.map((c) =>
        c.id === criterionId ? { ...c, weight: Number(value) } : c
      ),
    }));
  };

  const updateOptionScore = (optionId, criterionId, value) => {
    setActiveApp((prev) => ({
      ...prev,
      options: prev.options.map((o) =>
        o.id === optionId
          ? { ...o, scores: { ...o.scores, [criterionId]: Number(value) } }
          : o
      ),
    }));
  };

  const toggleGutPick = (optionId) => {
    setActiveApp((prev) => ({
      ...prev,
      options: prev.options.map((o) => ({
        ...o,
        gut_pick: o.id === optionId,
      })),
    }));
  };

  const toggleDealbreaker = (optionId) => {
    setActiveApp((prev) => ({
      ...prev,
      options: prev.options.map((o) =>
        o.id === optionId
          ? {
              ...o,
              dealbreaker_triggered: !o.dealbreaker_triggered,
              dealbreaker_note:
                o.dealbreaker_note || 'Hard non-negotiable limit crossed',
            }
          : o
      ),
    }));
  };

  const addOption = () => {
    const newId = `opt_${Date.now()}`;
    const defaultScores = {};
    (activeApp.criteria || []).forEach((c) => {
      defaultScores[c.id] = 6;
    });
    setActiveApp((prev) => ({
      ...prev,
      options: [
        ...prev.options,
        {
          id: newId,
          name: `Option ${prev.options.length + 1}`,
          gut_pick: false,
          dealbreaker_triggered: false,
          dealbreaker_note: '',
          scores: defaultScores,
          red_flags: [],
        },
      ],
    }));
  };

  const copyPartnerInvite = async () => {
    const payload = {
      title: activeApp.title,
      question: activeApp.question,
      criteria: activeApp.criteria.map((c) => ({ id: c.id, label: c.label })),
      options: activeApp.options.map((o) => o.name),
      note: 'Rate independently before comparing — zero anchoring bias!',
    };
    await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedMsg('Co-Decider Alignment Snapshot copied!');
    setTimeout(() => setCopiedMsg(''), 2200);
  };

  const lockAndBurn = () => {
    const receipt = buildVerdictReceipt(activeApp, evaluation, walkAwayTrigger);
    setBurnedReceipt(receipt);
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <Zap size={19} />
            </div>
            <div>
              <div className="brand-name">Disposable Micro-Apps</div>
              <div className="brand-tag">.microapp v1.0 · Ephemeral Decision Studio</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="pill-badge pill-cyan">
              <Clock size={13} /> Lifespan: ~{activeApp.lifespan_minutes || 8} min
            </span>
            <span className="pill-badge pill-mint">Zero Accounts · Local-Only</span>
            {copiedMsg && <span className="pill-badge pill-amber">{copiedMsg}</span>}
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero-strip">
          <div>
            <span className="pill-badge pill-cyan">POST-APP ERA · ANTI-PARALYSIS UX</span>
            <h1>
              Software that appears for <em>one decision</em>—then burns into a verdict.
            </h1>
            <p className="card-sub" style={{ fontSize: '0.96rem', maxWidth: '58ch' }}>
              No accounts. No 50-button dashboards. Drag your real priorities, catch hidden
              self-deception between your gut and your math, and leave with a 1-page receipt.
            </p>
          </div>

          <div className="card" style={{ background: 'var(--bg-elevated)' }}>
            <label
              style={{
                display: 'block',
                fontSize: '0.8rem',
                color: 'var(--cyan)',
                fontWeight: 600,
                marginBottom: '0.45rem',
              }}
            >
              ⚡ Instant Thought-Dump Materializer
            </label>
            <textarea
              rows={3}
              placeholder='Type any crossroads, e.g. "Move to Austin for startup job vs Stay in Chicago near family with safe salary"'
              value={thoughtDump}
              onChange={(e) => setThoughtDump(e.target.value)}
              style={{ marginBottom: '0.65rem' }}
            />
            <button
              type="button"
              className="btn btn-cyan"
              style={{ width: '100%' }}
              onClick={handleMaterializeThought}
            >
              <Zap size={15} /> Materialize Custom Micro-App
            </button>
          </div>
        </section>

        {/* Zero-Blank-Page Crossroads Selector */}
        <div className="template-strip">
          {STARTER_MICROAPPS.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              className={`template-btn ${selectedTemplateId === tpl.id && !burnedReceipt ? 'active' : ''}`}
              onClick={() => loadTemplate(tpl)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '1.25rem' }}>{tpl.emoji}</span>
                <span className="pill-badge">{tpl.category}</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{tpl.title}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                {tpl.options.length} options · ~{tpl.lifespan_minutes} min
              </div>
            </button>
          ))}
        </div>

        {burnedReceipt ? (
          <div className="receipt-paper">
            <div className="card-head" style={{ flexWrap: 'wrap' }}>
              <div>
                <span className="pill-badge pill-mint" style={{ marginBottom: '0.5rem' }}>
                  APP BURNED · PERMANENT VERDICT RECEIPT READY
                </span>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '2.1rem', fontWeight: 400 }}>
                  Clutter cleared. Here is your 1-Page Decision Receipt.
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-cyan"
                  onClick={() => downloadText(`${activeApp.id}-verdict-receipt.md`, burnedReceipt)}
                >
                  <Download size={15} /> Download Verdict Receipt (.md)
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={async () => {
                    await navigator.clipboard.writeText(burnedReceipt);
                    setCopiedMsg('Receipt copied!');
                    setTimeout(() => setCopiedMsg(''), 1800);
                  }}
                >
                  <Copy size={15} /> Copy
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setBurnedReceipt(null)}
                >
                  <RotateCcw size={15} /> Reopen Canvas
                </button>
              </div>
            </div>
            <pre className="code-block">{burnedReceipt}</pre>
          </div>
        ) : (
          <div className="canvas-grid">
            {/* Left Column: Priority Sliders & Psychological Checks */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div className="card">
                <div className="card-head">
                  <div>
                    <h2 className="card-title">
                      <Sliders size={17} color="#22d3ee" /> 1. What Actually Matters Right Now?
                    </h2>
                    <p className="card-sub">{activeApp.question}</p>
                  </div>
                </div>

                {(activeApp.criteria || []).map((c) => (
                  <div
                    key={c.id}
                    style={{
                      padding: '0.85rem',
                      borderRadius: '12px',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <strong style={{ fontSize: '0.88rem' }}>{c.label}</strong>
                      <span className="pill-badge pill-cyan">{c.weight} / 10</span>
                    </div>
                    <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginBottom: '0.45rem' }}>
                      {c.hint}
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={c.weight}
                      onChange={(e) => updateWeight(c.id, e.target.value)}
                    />
                  </div>
                ))}

                {evaluation.flipAlert && (
                  <div
                    className="pill-badge pill-amber"
                    style={{
                      width: '100%',
                      borderRadius: '10px',
                      padding: '0.7rem 0.85rem',
                      whiteSpace: 'normal',
                      lineHeight: 1.45,
                    }}
                  >
                    <Zap size={15} style={{ flexShrink: 0 }} />
                    <span>{evaluation.flipAlert}</span>
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="card-title" style={{ marginBottom: '0.75rem' }}>
                  2. 10-10-10 Regret & Walk-Away Lock
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem', color: 'var(--text-dim)', marginBottom: '1rem' }}>
                  <div>
                    <strong style={{ color: 'var(--text)' }}>10 Days:</strong>{' '}
                    {activeApp.regret_check?.ten_days}
                  </div>
                  <div>
                    <strong style={{ color: 'var(--text)' }}>10 Months:</strong>{' '}
                    {activeApp.regret_check?.ten_months}
                  </div>
                  <div>
                    <strong style={{ color: 'var(--text)' }}>10 Years:</strong>{' '}
                    {activeApp.regret_check?.ten_years}
                  </div>
                </div>

                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.35rem' }}>
                  Future-Me Walk-Away Trigger (Prevents Sunk-Cost Trap):
                </label>
                <input
                  type="text"
                  value={walkAwayTrigger}
                  onChange={(e) => setWalkAwayTrigger(e.target.value)}
                />
              </div>
            </div>

            {/* Right Column: Live Option Scoreboard + Gut vs Math + Self-Destruct */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div className="card">
                <div className="card-head" style={{ flexWrap: 'wrap' }}>
                  <div>
                    <h2 className="card-title">
                      {activeApp.emoji} Live Verdict Scoreboard
                    </h2>
                    <p className="card-sub">
                      Adjust each option honestly—toggle Dealbreaker if a hard boundary fails.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button type="button" className="btn btn-sm" onClick={addOption}>
                      <Plus size={14} /> Add Option
                    </button>
                    <button type="button" className="btn btn-sm" onClick={copyPartnerInvite}>
                      <Share2 size={14} /> Co-Decider Link
                    </button>
                  </div>
                </div>

                {evaluation.gutMathDivergence && (
                  <div
                    className="pill-badge pill-rose"
                    style={{
                      width: '100%',
                      borderRadius: '10px',
                      padding: '0.7rem 0.9rem',
                      marginBottom: '1rem',
                      whiteSpace: 'normal',
                      lineHeight: 1.45,
                    }}
                  >
                    <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                    <span>
                      <strong>Gut vs. Math Clash:</strong> Your math favors{' '}
                      <strong>{evaluation.winner?.name}</strong>, while your heart tagged{' '}
                      <strong>{evaluation.gutPick?.name}</strong>. Check if you’re chasing status or ignoring a red flag.
                    </span>
                  </div>
                )}

                {evaluation.ranked.map((opt, idx) => {
                  const isWinner = idx === 0 && !opt.dealbreaker_triggered;
                  return (
                    <div
                      key={opt.id}
                      className={`option-box ${isWinner ? 'winner' : ''} ${
                        opt.dealbreaker_triggered ? 'blocked' : ''
                      }`}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          value={opt.name}
                          onChange={(e) =>
                            setActiveApp((prev) => ({
                              ...prev,
                              options: prev.options.map((o) =>
                                o.id === opt.id ? { ...o, name: e.target.value } : o
                              ),
                            }))
                          }
                          style={{
                            flex: 1,
                            minWidth: '180px',
                            fontWeight: 600,
                            background: 'transparent',
                            border: 'none',
                            padding: '0.15rem 0',
                            fontSize: '0.98rem',
                          }}
                        />

                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${opt.gut_pick ? 'btn-cyan' : ''}`}
                            onClick={() => toggleGutPick(opt.id)}
                          >
                            <Heart size={13} /> {opt.gut_pick ? 'Gut Pick' : 'Tag Gut'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={
                              opt.dealbreaker_triggered
                                ? { borderColor: 'var(--rose)', color: 'var(--rose)' }
                                : undefined
                            }
                            onClick={() => toggleDealbreaker(opt.id)}
                          >
                            {opt.dealbreaker_triggered ? 'Dealbreaker ON' : 'Dealbreaker'}
                          </button>
                          <span className={`pill-badge ${isWinner ? 'pill-mint' : ''}`}>
                            {opt.dealbreaker_triggered ? 'BLOCKED' : `${opt.mathScore}/100`}
                          </span>
                        </div>
                      </div>

                      <div className="score-bar-track">
                        <div
                          className="score-bar-fill"
                          style={{
                            width: opt.dealbreaker_triggered ? '100%' : `${opt.mathScore}%`,
                            background: opt.dealbreaker_triggered
                              ? 'var(--rose)'
                              : isWinner
                                ? 'var(--mint)'
                                : 'var(--cyan)',
                          }}
                        />
                      </div>

                      {opt.dealbreaker_triggered && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--rose)', marginBottom: '0.5rem' }}>
                          ⛔ {opt.dealbreaker_note}
                        </div>
                      )}

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                          gap: '0.6rem',
                          marginTop: '0.6rem',
                        }}
                      >
                        {(activeApp.criteria || []).map((c) => (
                          <div key={c.id} style={{ fontSize: '0.76rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-dim)' }}>
                              <span>{c.label.split(' ')[0]} {c.label.split(' ')[1] || ''}</span>
                              <span>{opt.scores?.[c.id] ?? 5}/10</span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="10"
                              value={opt.scores?.[c.id] ?? 5}
                              onChange={(e) => updateOptionScore(opt.id, c.id, e.target.value)}
                            />
                          </div>
                        ))}
                      </div>

                      {opt.red_flags?.length > 0 && (
                        <div style={{ marginTop: '0.6rem', fontSize: '0.78rem', color: 'var(--amber)' }}>
                          ⚠️ Watch out: {opt.red_flags.join(' · ')}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div
                  style={{
                    marginTop: '1rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>
                    Done deciding? Burn this temporary interface and keep only a clean 1-page receipt.
                  </div>
                  <button type="button" className="btn btn-burn" onClick={lockAndBurn}>
                    <Flame size={15} /> Lock Verdict &amp; Burn App
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        Disposable Micro-Apps · Open `.microapp` v1.0 Protocol · Software designed to solve one crossroads and get out of your life.
      </footer>
    </div>
  );
}
