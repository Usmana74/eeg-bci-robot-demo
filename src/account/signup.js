import { signUp, currentUser } from './api.js';
import { $, showMsg, hideMsg, setBusy, showModeBanner, friendly, isEmail } from './ui.js';

showModeBanner();
currentUser().then((u) => { if (u) location.href = 'profile.html'; }).catch(() => {});

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('msg'), btn = $('go');
  hideMsg(msg);

  const name = $('name').value.trim();
  const email = $('email').value.trim();
  const pw = $('pw').value;
  const pw2 = $('pw2').value;

  // Check the form before asking the database
  if (name.length < 2) return showMsg(msg, 'Please enter your full name.');
  if (!isEmail(email)) return showMsg(msg, 'Please enter a valid email address.');
  if (pw.length < 8) return showMsg(msg, 'The password must have at least 8 characters.');
  if (pw !== pw2) return showMsg(msg, 'The two passwords are not the same.');

  setBusy(btn, true, 'Creating account…');
  try {
    const { needsConfirmation } = await signUp(name, email, pw);
    if (needsConfirmation) {
      showMsg(msg, 'Account created. Please open the link we sent to your email, then sign in.', 'ok');
    } else {
      location.href = 'profile.html';
    }
  } catch (err) {
    showMsg(msg, friendly(err));
  } finally {
    setBusy(btn, false);
  }
});
