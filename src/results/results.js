// Results page: draws 3 charts from summary.json (made from results/results_full.csv).
// No chart library: plain SVG, so the page stays small and fast.
import S from './summary.json';

const NS = 'http://www.w3.org/2000/svg';
const COL = { 'EEGNet-ea': '#22d3ee', 'EEGNet-none': '#a78bfa', 'CSP+LDA': '#f59e0b' };
const NAME = { 'EEGNet-ea': 'Deep model + alignment', 'EEGNet-none': 'Deep model (no alignment)', 'CSP+LDA': 'Classic method (CSP+LDA)' };
const pct = (v) => (v * 100).toFixed(1) + '%';

function el(tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
}

// Chart 1: accuracy vs number of labelled trials from the new person
function lineChart(root) {
  const W = 640, H = 340, L = 54, R = 16, T = 16, B = 46;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Accuracy against number of calibration trials' });
  const ks = [0, 5, 10, 20, 40];
  const x = (k) => L + (ks.indexOf(k) / (ks.length - 1)) * (W - L - R);
  const y = (v) => T + (1 - (v - 0.3) / 0.4) * (H - T - B);
  for (let v = 0.3; v <= 0.7001; v += 0.1) {
    svg.append(el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: '#1e2a44' }));
    svg.append(el('text', { x: L - 8, y: y(v) + 4, fill: '#8aa0c0', 'font-size': 12, 'text-anchor': 'end' }, Math.round(v * 100) + '%'));
  }
  svg.append(el('line', { x1: L, x2: W - R, y1: y(S.chance), y2: y(S.chance), stroke: '#ef4444', 'stroke-dasharray': '5 4' }));
  svg.append(el('text', { x: W - R, y: y(S.chance) - 5, fill: '#ef4444', 'font-size': 11, 'text-anchor': 'end' }, 'Guessing = 33%'));
  svg.append(el('line', { x1: L, x2: W - R, y1: y(S.sig_line), y2: y(S.sig_line), stroke: '#64748b', 'stroke-dasharray': '2 4' }));
  svg.append(el('text', { x: L + 6, y: y(S.sig_line) - 5, fill: '#94a3b8', 'font-size': 11 }, 'Clearly better than guessing = 38.4%'));
  ks.forEach((k) => svg.append(el('text', { x: x(k), y: H - 24, fill: '#8aa0c0', 'font-size': 12, 'text-anchor': 'middle' }, String(k))));
  svg.append(el('text', { x: (L + W - R) / 2, y: H - 6, fill: '#8aa0c0', 'font-size': 12, 'text-anchor': 'middle' }, 'Labelled trials per class from the new person'));
  Object.keys(S.methods).forEach((m) => {
    const pts = Object.keys(S.methods[m]).map(Number).sort((a, b) => a - b);
    const d = pts.map((k, i) => (i ? 'L' : 'M') + x(k) + ' ' + y(S.methods[m][k].mean)).join(' ');
    svg.append(el('path', { d, fill: 'none', stroke: COL[m], 'stroke-width': 2.5 }));
    pts.forEach((k) => {
      const c = el('circle', { cx: x(k), cy: y(S.methods[m][k].mean), r: 4.5, fill: COL[m], tabindex: 0 });
      c.append(el('title', {}, `${NAME[m]}, ${k} trials: ${pct(S.methods[m][k].mean)} (range ${pct(S.methods[m][k].lo)} to ${pct(S.methods[m][k].hi)})`));
      svg.append(c);
    });
  });
  root.append(svg);
  const lg = document.createElement('div'); lg.className = 'legend';
  Object.keys(NAME).forEach((m) => { const s = document.createElement('span'); s.innerHTML = `<i style="background:${COL[m]}"></i>${NAME[m]}`; lg.append(s); });
  root.append(lg);
}

// Chart 2: accuracy of each of the 9 people (bars)
function barChart(root) {
  const a = S.per_subject['EEGNet-ea-0'];
  const ids = Object.keys(a).map(Number);
  const W = 640, H = 300, L = 54, R = 16, T = 16, B = 40;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Accuracy for each of nine people' });
  const y = (v) => T + (1 - v) * (H - T - B);
  [0, 0.25, 0.5, 0.75, 1].forEach((v) => {
    svg.append(el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: '#1e2a44' }));
    svg.append(el('text', { x: L - 8, y: y(v) + 4, fill: '#8aa0c0', 'font-size': 12, 'text-anchor': 'end' }, Math.round(v * 100) + '%'));
  });
  const bw = (W - L - R) / ids.length;
  ids.forEach((s, i) => {
    const v = a[s], bx = L + i * bw + bw * 0.18, w = bw * 0.64;
    const r = el('rect', { x: bx, y: y(v), width: w, height: y(0) - y(v), rx: 3, fill: v > S.sig_line ? '#22d3ee' : '#475569', tabindex: 0 });
    r.append(el('title', {}, `Person ${s}: ${pct(v)}`));
    svg.append(r);
    svg.append(el('text', { x: bx + w / 2, y: y(v) - 5, fill: '#e6edf7', 'font-size': 11, 'text-anchor': 'middle' }, Math.round(v * 100) + ''));
    svg.append(el('text', { x: bx + w / 2, y: H - 20, fill: '#8aa0c0', 'font-size': 12, 'text-anchor': 'middle' }, 'P' + s));
  });
  svg.append(el('line', { x1: L, x2: W - R, y1: y(S.chance), y2: y(S.chance), stroke: '#ef4444', 'stroke-dasharray': '5 4' }));
  root.append(svg);
}

function stats(root) {
  const m = S.methods;
  const items = [
    [pct(m['EEGNet-ea'][0].mean), 'Deep model on a brand-new person, no setup labels'],
    [pct(m['EEGNet-ea'][40].mean), 'After 40 labelled trials per class (fine-tuned)'],
    ['33.3%', 'What pure guessing would score (3 choices)'],
    [S.n_test_trials + '', 'Test trials per person, from a different recording day'],
  ];
  items.forEach(([n, t]) => { const d = document.createElement('div'); d.className = 'stat'; d.innerHTML = `<b>${n}</b><span>${t}</span>`; root.append(d); });
}

stats(document.getElementById('stats'));
lineChart(document.getElementById('c1'));
barChart(document.getElementById('c2'));
