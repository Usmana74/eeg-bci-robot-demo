// One place that talks to the database. Pages call these functions and never touch Supabase directly.
// If Supabase is not configured, the same functions run against a local fallback (mock.js).
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { mock } from './mock.js';

// Automated tests set this flag in the browser so they always use the local fallback and never touch the real database.
const forceLocal = (() => { try { return localStorage.getItem('bci_force_local') === '1'; } catch { return false; } })();
export const configured = !forceLocal && !SUPABASE_URL.startsWith('YOUR-') && !SUPABASE_ANON_KEY.startsWith('YOUR-');
export const mode = configured ? 'supabase' : 'local';

let client = null;
const sb = () => (client ||= createClient(SUPABASE_URL, SUPABASE_ANON_KEY));
const cleanUser = (u) => (u ? { id: u.id, email: u.email, full_name: u.user_metadata?.full_name || '' } : null);

export async function signUp(fullName, email, password) {
  if (!configured) return mock.signUp(fullName, email, password);
  const { data, error } = await sb().auth.signUp({ email, password, options: { data: { full_name: fullName } } });
  if (error) throw error;
  // If "Confirm email" is ON in Supabase, there is no session yet: the user must click the email link first.
  return { user: cleanUser(data.user), needsConfirmation: !data.session };
}

export async function signIn(email, password) {
  if (!configured) return mock.signIn(email, password);
  const { data, error } = await sb().auth.signInWithPassword({ email, password });
  if (error) throw error;
  return cleanUser(data.user);
}

export async function signOut() {
  if (!configured) return mock.signOut();
  const { error } = await sb().auth.signOut();
  if (error) throw error;
}

export async function currentUser() {
  if (!configured) return mock.currentUser();
  const { data } = await sb().auth.getSession();
  return cleanUser(data.session?.user);
}

// row = { subject, trials, correct }. The database adds user_id (from the login) and the time.
export async function saveSession({ subject, trials, correct }) {
  const row = { subject, trials, correct, accuracy: correct / trials };
  if (!configured) return mock.saveSession(row);
  const { error } = await sb().from('sessions').insert(row);
  if (error) throw error;
}

export async function listSessions() {
  if (!configured) return mock.listSessions();
  const { data, error } = await sb().from('sessions').select('*').order('created_at', { ascending: false }).limit(200);
  if (error) throw error;
  return data;
}

export async function deleteSession(id) {
  if (!configured) return mock.deleteSession(id);
  const { error } = await sb().from('sessions').delete().eq('id', id);
  if (error) throw error;
}