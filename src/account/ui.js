// Small helpers shared by the three account pages.
import { mode } from './api.js';

export const $ = (id) => document.getElementById(id);

export function showMsg(el, text, kind = 'err') {
  el.textContent = text;
  el.className = `msg show ${kind}`;
}
export function hideMsg(el) { el.className = 'msg'; el.textContent = ''; }

export function setBusy(button, busy, busyText) {
  if (busy) { button.dataset.label = button.textContent; button.textContent = busyText; }
  else if (button.dataset.label) { button.textContent = button.dataset.label; }
  button.disabled = busy;
}

// When Supabase is not configured, tell the user honestly that data stays in this browser.
export function showModeBanner() {
  const b = $('banner');
  if (b && mode === 'local') {
    b.textContent = 'Local mode: the database is not connected yet, so accounts and sessions are stored only in this browser.';
    b.classList.add('show');
  }
}

// Turn technical errors into short sentences a visitor can understand.
export function friendly(err) {
  const m = (err && err.message) || String(err);
  if (/invalid login credentials/i.test(m)) return 'Wrong email or password.';
  if (/already registered|already been registered/i.test(m)) return 'This email is already registered. Try signing in.';
  if (/password should be at least/i.test(m)) return 'The password is too short (use at least 8 characters).';
  if (/failed to fetch|networkerror/i.test(m)) return 'No internet connection. Please try again.';
  return m;
}

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export function fmtDate(iso) {
  return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
