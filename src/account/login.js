import { signIn, currentUser } from './api.js';
import { $, showMsg, hideMsg, setBusy, showModeBanner, friendly, isEmail } from './ui.js';

showModeBanner();
currentUser().then((u) => { if (u) location.href = 'profile.html'; }).catch(() => {});

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('msg'), btn = $('go');
  hideMsg(msg);

  const email = $('email').value.trim();
  const pw = $('pw').value;
  if (!isEmail(email)) return showMsg(msg, 'Please enter a valid email address.');
  if (!pw) return showMsg(msg, 'Please enter your password.');

  setBusy(btn, true, 'Signing in…');
  try {
    await signIn(email, pw);
    location.href = 'profile.html';
  } catch (err) {
    showMsg(msg, friendly(err));
  } finally {
    setBusy(btn, false);
  }
});
