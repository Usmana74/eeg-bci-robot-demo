import { currentUser, signOut, listSessions, deleteSession } from './api.js';
import { $, showModeBanner, fmtDate } from './ui.js';

showModeBanner();

// Colour the accuracy: above 50% is good, above the 38.4% significance line is fair, else low.
// (3 classes, chance = 33.3%. For 216 trials the significance line is 38.4%.)
const pill = (acc) => {
  const p = Math.round(acc * 100);
  const cls = acc >= 0.5 ? 'good' : acc >= 0.384 ? 'mid' : 'low';
  return `<span class="pill ${cls}">${p}%</span>`;
};

function renderStats(rows) {
  const n = rows.length;
  const trials = rows.reduce((a, r) => a + r.trials, 0);
  const correct = rows.reduce((a, r) => a + r.correct, 0);
  $('s-count').textContent = n;
  $('s-trials').textContent = trials;
  // Overall accuracy = all correct / all trials (so long sessions count more than short ones)
  $('s-acc').textContent = trials ? Math.round((100 * correct) / trials) + '%' : '–';
}

function renderTable(rows) {
  const body = $('rows');
  if (!rows.length) {
    $('table').style.display = 'none';
    $('empty').style.display = 'block';
    return;
  }
  $('empty').style.display = 'none';
  $('table').style.display = 'table';
  body.innerHTML = rows.map((r) => `
    <tr>
      <td>${fmtDate(r.created_at)}</td>
      <td>Subject ${r.subject}</td>
      <td class="num">${r.correct} / ${r.trials}</td>
      <td>${pill(r.accuracy)}</td>
      <td><button class="del" data-id="${r.id}" title="Delete this session" aria-label="Delete session">✕</button></td>
    </tr>`).join('');
}

async function refresh() {
  const rows = await listSessions();
  renderStats(rows);
  renderTable(rows);
}

async function start() {
  const user = await currentUser();
  if (!user) { location.href = 'login.html'; return; }          // not signed in: go to the sign-in page
  $('who').textContent = user.full_name || user.email;
  $('mail').textContent = user.email;
  try { await refresh(); }
  catch (err) { $('empty').textContent = 'Could not load your sessions: ' + err.message; $('empty').style.display = 'block'; }
}

$('rows').addEventListener('click', async (e) => {
  const b = e.target.closest('.del');
  if (!b) return;
  if (!confirm('Delete this session?')) return;
  await deleteSession(Number.isNaN(+b.dataset.id) ? b.dataset.id : +b.dataset.id);
  refresh();
});

$('out').addEventListener('click', async () => { await signOut(); location.href = 'index.html'; });

start();
