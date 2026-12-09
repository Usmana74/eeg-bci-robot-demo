// Local fallback used ONLY when Supabase is not configured (for example while developing the screens).
// It keeps users and sessions in this browser's localStorage. Nothing leaves the computer.
const KEY = 'bci_mock_db_v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { users: [], sessions: [], current: null }; } catch { return { users: [], sessions: [], current: null }; } };
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));
const publicUser = (u) => ({ id: u.id, email: u.email, full_name: u.full_name });

export const mock = {
  async signUp(fullName, email, password) {
    const db = load();
    if (db.users.some((u) => u.email === email)) throw new Error('This email is already registered.');
    const u = { id: 'local-' + Date.now(), email, password, full_name: fullName };
    db.users.push(u); db.current = u.id; save(db);
    return { user: publicUser(u), needsConfirmation: false };
  },
  async signIn(email, password) {
    const db = load();
    const u = db.users.find((x) => x.email === email && x.password === password);
    if (!u) throw new Error('Wrong email or password.');
    db.current = u.id; save(db);
    return publicUser(u);
  },
  async signOut() { const db = load(); db.current = null; save(db); },
  async currentUser() { const db = load(); const u = db.users.find((x) => x.id === db.current); return u ? publicUser(u) : null; },
  async saveSession(row) {
    const db = load();
    if (!db.current) throw new Error('Not signed in.');
    db.sessions.push({ id: Date.now(), user_id: db.current, created_at: new Date().toISOString(), ...row });
    save(db);
  },
  async listSessions() { const db = load(); return db.sessions.filter((s) => s.user_id === db.current).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
  async deleteSession(id) { const db = load(); db.sessions = db.sessions.filter((s) => !(s.id === id && s.user_id === db.current)); save(db); },
};
