# Authentication Fix — "Logged in" UI with "Please sign in" API errors

## The problem

Opening the app showed a logged-in navbar (avatar / profile menu), but any
protected action (loading quiz questions, submitting a quiz, opening the voice
interview, reading the profile) answered **401 Unauthorized**, and screens said
things like _"Sign in required to load the quiz"_ or _"Couldn't load the quiz"_.

In other words: **the frontend believed you were logged in while the backend
did not.**

## Root causes

1. **The JWT expires but the client never checks it.**
   The backend signs tokens with `expiresIn: "1h"`
   (`Backend/Routes/user.route.js` and `Backend/Controller/Auth.controller.js`).
   The frontend stored the token in `localStorage` and never looked at its
   `exp` claim again.

2. **The UI decided "logged in" from the wrong signal.**
   `Nav.jsx`, `Sidebar.jsx`, `ProfileMenu.jsx` and `SidebarLayout.jsx` each read
   `localStorage.user` directly. That entry survives forever, so the avatar kept
   showing after the token had died.

3. **`ProtectedRoute` only checked that a token string existed.**
   `protectedroute.jsx` tested `!token || token === "undefined" || token === "null"` —
   an expired (but well-formed) JWT passed the guard and the page rendered.

4. **No global handling of 401 responses.**
   Every component called `axios` on its own and surfaced its own error text;
   nothing cleared the dead session or redirected the user to sign in.

5. **Token/user access was scattered across ~10 files** with different (and
   sometimes unsafe) parsing, so each place disagreed slightly on what a
   session is.

A secondary case is a token that is not expired but is rejected anyway
(e.g. the `JWT_SECRET` changed between deployments/restarts, or the user was
deleted). The client cannot detect that locally — only the server's 401 can.

## The approach (and why)

The fix uses **two layers**, because neither layer alone is sufficient:

| Layer | Where | Purpose |
| --- | --- | --- |
| **Client-side expiry check** | `services/session.js` | Decodes the JWT and checks `exp` so the UI never *shows* a logged-in state for a dead token, and `ProtectedRoute` redirects before rendering a broken page. Instant, works offline, no round-trip. |
| **Server-side truth** | `services/apiClient.js` (axios interceptor) | A 401 on any request that actually sent an `Authorization` header means the token is invalid *for reasons the client cannot know* (expired, wrong secret, deleted user). It clears the session once and redirects to sign-in. |

Why this shape:

- **`jwt-decode` for reading the payload.** Added to `Frontend/package.json`.
  It is a tiny, well-tested decoder (the project already referenced it in an
  old commented import), and `decodeToken()` normalises its thrown
  `InvalidTokenError` to `null` so callers never have to care. Note the
  client-side check is a UX optimisation only — decoding is not verification
  and cannot replace the server checking the signature and expiry.
- **One source of truth.** All token/user reads and writes go through
  `session.js`, so Nav, Sidebar, Profile, Quiz, Voice and the guards can no
  longer disagree.
- **401 from `/user/signin` is not treated as an expired session.** The
  interceptor only reacts when the failing request carried an `Authorization`
  header, so a wrong password still shows the form error instead of a redirect
  loop.
- **Redirect with context.** Expired-session redirects go to
  `/signin?expired=1` (shows _"Your session expired. Please sign in again."_)
  and protect the original page in router state, so after signing in you land
  back where you were.

## What changed

### New files

| File | Role |
| --- | --- |
| `Frontend/src/services/session.js` | `decodeToken`, `isTokenValid`, `getToken`, `getUser`, `getSession`, `hasValidSession`, `saveSession`, `clearSession` |
| `Frontend/src/services/apiClient.js` | `installAuthInterceptor()` + `SESSION_EXPIRED_EVENT` |
| `AUTH_FIX.md` | This document |

### Updated files

| File | Change |
| --- | --- |
| `Frontend/src/main.jsx` | Installs the axios 401 interceptor once at startup |
| `Frontend/src/App.jsx` | `SessionExpiredWatcher` listens for the event and navigates to `/signin?expired=1`; `/profile` now protected |
| `Frontend/src/component/protectedroute.jsx` | Uses `hasValidSession()` (expiry-aware) instead of a string check; remembers the attempted path |
| `Frontend/src/component/Nav.jsx` | Shows the logged-in UI only for a valid session; purges dead sessions on route change |
| `Frontend/src/component/ProfileMenu.jsx` | Reads the user through `getUser()` |
| `Frontend/src/component/Sidebar.jsx` | Reads user via `getUser()`; logout via `clearSession()` |
| `Frontend/src/component/SidebarLayout.jsx` | Reads user via `getUser()` |
| `Frontend/src/component/homepage.jsx` | "Get Started" uses `hasValidSession()` |
| `Frontend/src/component/signin.jsx` | Saves via `saveSession`, shows the expired-session notice, returns to the page you came from |
| `Frontend/src/component/signup.jsx` | Saves via `saveSession` |
| `Frontend/src/component/AuthCallback.jsx` | Saves via `saveSession`, clears stale sessions on OAuth errors |
| `Frontend/src/component/QuizApp.jsx` | Token via `getToken()` |
| `Frontend/src/component/Voice.jsx` | Token via `getToken()` |
| `Frontend/src/component/Profile.jsx` | Token/user via session helpers, refreshes stored profile |

## Behaviour after the fix

- Expired / invalid token → navbar shows the signed-out state, protected
  routes redirect to sign-in with an explanation.
- A 401 from any authenticated API call → session cleared once, redirected to
  sign-in with the explanation (no more half-broken screens).
- Wrong password on sign-in → normal inline error, no redirect.
- Successful sign-in → returns you to the page you originally tried to open.
- Clicking logout → session fully cleared.

## How to test

1. Sign in, then in DevTools set the token's expiry to the past (or wait an
   hour): `localStorage.token = 'h.' + btoa(JSON.stringify({exp: 1})) + '.s'`
   and reload. The navbar should show signed-out, and `/quiz` should redirect
   to `/signin?expired=1`.
2. Sign in normally, open `/quiz` → questions load.
3. With a valid token, call a protected page while the token is corrupted
   (`localStorage.token = 'garbage'`) → the first 401 redirects to sign-in.
4. Enter a wrong password on `/signin` → inline error, stays on the page.

## Possible follow-ups

- Longer sessions / refresh tokens (backend change; currently 1 hour hard
  expiry).
- Cross-tab sync (storage events) if you want logout in one tab to sign out
  the others.
- Migrate remaining direct `axios` calls to a shared instance if you later add
  request retries or refresh logic.
