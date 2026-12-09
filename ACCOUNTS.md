# User accounts and session history (FYP-I module)

This module lets a visitor **sign up**, **sign in**, play the demo, and see their **saved sessions** on a profile page.
Data is stored in a Supabase (PostgreSQL) database. Each user can only see their own rows.

## Why this module exists
A BCI needs a profile per user, because every brain is different. Here a "session" is the set of trials a visitor played
for one recorded person (subject). The same idea will later hold each user's calibration data and model in FYP-II.

## Files and owners
| File | What it does | Owner |
|---|---|---|
| `docs/account.css` | Look of the three pages (same colours as the demo) | Areej |
| `docs/signup.html`, `docs/login.html`, `docs/profile.html` | Page layout | Areej |
| `src/account/ui.js` | Helpers: messages, busy button, friendly errors, date format | Areej |
| `src/account/signup.js`, `login.js`, `profile.js` | What happens when a user clicks: checks, redirects, table, statistics | Areej |
| `src/account/api.js` | The only file that talks to the database | Usman |
| `src/account/mock.js` | Local fallback while the database is not connected | Usman |
| `src/account/config.js` | Project URL and public key | Usman |
| `supabase/schema.sql` | Tables, security rules, automatic profile creation | Usman |
| `src/main.js` (small change) | Saves the session of a signed-in visitor | Usman |

## How it works (one paragraph)
`signup.js` checks the form (name, email, password of 8+ characters, both passwords equal) and calls `signUp()` in `api.js`.
Supabase creates the user and stores the password as a hash (we never see it). A database trigger creates a `profiles` row.
`profile.js` asks `currentUser()`; if nobody is signed in it goes to the sign-in page. It then calls `listSessions()` and draws
the table and the three statistics. In the demo, `main.js` counts correct trials; when the visitor switches subject or leaves
the page it calls `saveSession()` once. Not signed in = nothing is saved. If saving fails, the demo keeps working.

## Security in simple words
- The key in `config.js` is the **public (anon) key**. It is meant to be in a website.
- **Row Level Security** (in `schema.sql`) is the real protection: the database itself refuses to show or change rows of other users.
- Passwords are never stored by us. Supabase stores a hash.

## Set up Supabase (about 10 minutes)
1. Go to supabase.com, sign in, **New project** (name `bci-fyp`, choose a region near you, save the database password).
2. **SQL Editor** > New query > paste all of `supabase/schema.sql` > **Run**. You should see "Success".
3. **Authentication > Sign In / Providers > Email**: turn **Confirm email OFF** (so sign-up works at once in the demo).
4. **Project Settings > API**: copy the **Project URL** and the **anon public** key into `src/account/config.js`.
5. **Authentication > URL Configuration**: set Site URL to the GitHub Pages address of the demo.
6. In PowerShell inside the repo folder: `npm install` then `npm run build`.
7. Test on your computer: `python -m http.server 8000 --directory docs`, open http://localhost:8000/signup.html.
8. Push to GitHub. GitHub Pages serves the `docs` folder.

## Questions you may be asked (and short answers)
- **Why accounts in a BCI project?** Every user needs their own calibration profile. Sessions are the first step.
- **Where are passwords stored?** In Supabase Auth as hashes. Our code never sees them.
- **Can one user read another user's sessions?** No. Row Level Security checks `auth.uid() = user_id` on every query.
- **What if the database is down?** The demo still works. Saving fails quietly and is logged in the browser console.
- **What happens when Supabase is not configured?** `api.js` uses `mock.js` (browser storage) and the pages show a "Local mode" banner.
- **Why is the key in the website?** It is the public key. Security comes from Row Level Security, not from hiding the key.
- **Is the session accuracy the real BCI accuracy?** No. It is the accuracy of the decoder on the recorded trials this visitor played. It is a demo statistic.
- **What is left for FYP-II?** Store calibration trials and a per-user model, plus the confidence gate and safety logic.
