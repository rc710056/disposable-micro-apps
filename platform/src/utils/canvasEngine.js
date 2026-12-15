export function evaluateCanvas(app) {
  const criteria = app.criteria || [];
  const totalWeight = criteria.reduce((sum, c) => sum + Number(c.weight || 0), 0) || 1;

  const ranked = (app.options || []).map((opt) => {
    const weightedSum = criteria.reduce((sum, c) => {
      const score = Number(opt.scores?.[c.id] ?? 5);
      return sum + score * Number(c.weight || 0);
    }, 0);
    const normalized = Math.round((weightedSum / (totalWeight * 10)) * 100);
    const effectiveScore = opt.dealbreaker_triggered ? -1 : normalized;
    return {
      ...opt,
      mathScore: normalized,
      effectiveScore,
    };
  });

  ranked.sort((a, b) => b.effectiveScore - a.effectiveScore);
  const winner = ranked[0] || null;
  const gutPick = ranked.find((o) => o.gut_pick) || null;
  const gutMathDivergence = Boolean(gutPick && winner && gutPick.id !== winner.id);

  // Sensitivity Flip Finder: test bumping or dropping each criterion to 10 or 1
  let flipAlert = null;
  if (winner && ranked.length > 1) {
    for (const c of criteria) {
      for (const testWeight of [10, 1]) {
        const sim = ranked.map((opt) => {
          const sum = criteria.reduce((acc, cr) => {
            const w = cr.id === c.id ? testWeight : Number(cr.weight || 0);
            return acc + Number(opt.scores?.[cr.id] ?? 5) * w;
          }, 0);
          return { id: opt.id, name: opt.name, score: opt.dealbreaker_triggered ? -1 : sum };
        });
        sim.sort((a, b) => b.score - a.score);
        if (sim[0] && sim[0].id !== winner.id) {
          flipAlert = `Sensitivity Tipping Point: Moving "${c.label}" toward ${testWeight}/10 flips the winner to "${sim[0].name}".`;
          break;
        }
      }
      if (flipAlert) break;
    }
  }

  return { ranked, winner, gutPick, gutMathDivergence, flipAlert };
}

export function materializeFromThoughtDump(rawText) {
  const text = (rawText || '').trim();
  const vsParts = text
    .split(/\bvs\.?\b|\bor\b/i)
    .map((s) => s.replace(/^should i\s+/i, '').trim())
    .filter((s) => s.length > 2 && s.length < 60);

  const optionA = vsParts[0] || 'Path A — Take the Bold Leap';
  const optionB = vsParts[1] || 'Path B — Protect Current Stability';

  const hasMoney = /(money|rent|cost|salary|pay|budget|price|\$)/i.test(text);
  const hasTime = /(time|commute|hours|burnout|stress|sleep|weekend)/i.test(text);
  const hasGrowth = /(career|learn|growth|future|startup|skill|freedom)/i.test(text);

  const criteria = [
    {
      id: 'upside',
      label: hasGrowth ? '12-Month Growth & Freedom Upside' : 'Long-Term Upside',
      weight: 8,
      hint: 'Where does this put you 1 year from today?',
    },
    {
      id: 'financial',
      label: hasMoney ? 'Financial Cushion & Cash Safety' : 'Financial Risk Protection',
      weight: 8,
      hint: 'Downside protection if plan A stalls',
    },
    {
      id: 'sanity',
      label: hasTime ? 'Weekly Energy & Peace of Mind' : 'Daily Stress & Sleep Impact',
      weight: 7,
      hint: 'What Tuesday afternoon actually feels like',
    },
    {
      id: 'reversibility',
      label: 'Easy Exit / Reversibility',
      weight: 6,
      hint: 'If you hate it in 90 days, can you undo it cleanly?',
    },
  ];

  return {
    version: '1.0.0',
    id: `custom-${Date.now()}`,
    emoji: '⚡',
    title: 'Custom Ephemeral Decision Canvas',
    category: 'Generated From Thought Dump',
    lifespan_minutes: 6,
    question: text || 'Which path delivers the highest long-term upside with survivable downside?',
    criteria,
    options: [
      {
        id: 'opt_1',
        name: optionA,
        gut_pick: true,
        dealbreaker_triggered: false,
        dealbreaker_note: '',
        scores: { upside: 8, financial: 6, sanity: 6, reversibility: 6 },
        red_flags: ['Emotional excitement can hide transition friction'],
      },
      {
        id: 'opt_2',
        name: optionB,
        gut_pick: false,
        dealbreaker_triggered: false,
        dealbreaker_note: '',
        scores: { upside: 5, financial: 8, sanity: 8, reversibility: 8 },
        red_flags: ['Comfort can disguise slow stagnation'],
      },
    ],
    regret_check: {
      ten_days: 'Short-term nerves peak in the first 10 days of any change.',
      ten_months: 'By month 10, daily reality (energy + cash + progress) is undeniable.',
      ten_years: 'Ask: Which choice makes 10-year-older me proud I refused to play small out of fear?',
    },
  };
}

export function buildVerdictReceipt(app, evaluation, walkAwayTrigger) {
  const winner = evaluation.winner;
  const dateStr = new Date().toISOString().slice(0, 10);
  const criteriaList = (app.criteria || [])
    .map((c) => `- **${c.label}** (Weight: ${c.weight}/10)`)
    .join('\n');

  const rankingList = evaluation.ranked
    .map(
      (o, idx) =>
        `${idx + 1}. **${o.name}** — ${
          o.dealbreaker_triggered
            ? `BLOCKED (${o.dealbreaker_note || 'Dealbreaker'})`
            : `${o.mathScore}/100`
        }${o.gut_pick ? ' · ❤️ Gut Pick' : ''}`
    )
    .join('\n');

  return `# 🧾 1-Page Decision Verdict Receipt

- **Crossroads:** ${app.title}
- **Date Locked:** ${dateStr}
- **Core Question:** ${app.question}

---

## 🏆 Final Verdict: ${winner ? winner.name : 'Undecided'}
${
  evaluation.gutMathDivergence
    ? `> ⚠️ **Gut vs. Math Note:** Math favored **${winner?.name}**, while initial gut favored **${evaluation.gutPick?.name}**. Recorded consciously before committing.`
    : `> ✅ **Aligned:** Both weighted priorities and gut instinct converged on **${winner?.name}**.`
}

---

## 📊 Priority Weights Used
${criteriaList}

## 🏅 Final Scoreboard
${rankingList}

---

## ⏳ 10-10-10 Regret Lock
* **10 Days:** ${app.regret_check?.ten_days}
* **10 Months:** ${app.regret_check?.ten_months}
* **10 Years:** ${app.regret_check?.ten_years}

## 🚪 Walk-Away / Re-Evaluate Trigger
> ${walkAwayTrigger || 'Re-evaluate if key financial or energy assumptions break within 90 days.'}

---
*Generated by Disposable Micro-Apps — Ephemeral Canvas burned cleanly after verdict.*
`;
}

export function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
