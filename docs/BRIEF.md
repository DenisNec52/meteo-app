#TASK feat
#GOAL Build "meteo-app", a weather web app with city search.
Stack: plain HTML, CSS and JavaScript modules, no runtime dependencies, no database, no login: the common rules about Express, database, sessions and accounts do not apply. A tiny Node static server for `npm start` and `npm run demo` (same thing). Port 4104.
API: Open-Meteo forecast and geocoding (free, no key). Show the required attribution link.
#DO
- City search with suggestions (debounce, keyboard usable, stale answers ignored), "use my position" only on click, favourites in localStorage.
- Current conditions, next 24 hours with an SVG temperature/rain chart, 7 days, wind, humidity, sunrise/sunset, unit switch C/F.
- Times shown in the city's time zone, not the browser's. Clear message when offline, on timeout or on API error, with the last saved data and its age.
- Import weather texts and formatting from `src/js/formato.js`. ANOTHER WORKER is writing that file and `tests/formato.test.mjs`: do not create, edit or commit them. Exports: descriviMeteo(code) -> {testo, icona}, direzioneVento(degrees) -> string, cInF(c) -> number. icona is one of: sole, poco-nuvoloso, nuvoloso, nebbia, pioggia, neve, temporale, sconosciuto. You draw these 8 SVG icons.
- Content-Security-Policy that allows only self and the Open-Meteo hosts.
#ACCEPT
- Tests on pure functions with recorded sample answers (no network in tests).

## COMMON RULES (all projects)
#CTX
- You work alone in this repository folder. Never read or write other folders. Portfolio project of a junior full stack developer; the code must be readable.
- Windows 11, Node 26. In PowerShell use `npm.cmd`, not `npm`. No Python. No Docker. No system MongoDB: use `mongodb-memory-server` ^12.1.0 (binary already cached).
#DO
- ESM JavaScript. UI texts, comments, README, commit messages: Italian. Comments few, only the why.
- Express 5, mongoose 9, helmet (strict CSP, no inline scripts), express-rate-limit on login/registration, bcryptjs, dotenv. Keep dependencies few and current.
- `src/app.js` exports the app without opening ports or connections; `src/index.js` starts it.
- Sessions: httpOnly, SameSite=Lax cookie (Secure in production). Every state-changing request protected against CSRF. In production the server refuses to start without SESSION_SECRET and MONGODB_URI.
- Authorization checked on the server for every resource (owner or admin). Validate types of every input: a body like {"email":{"$ne":null}} must give 400, never reach a query. Whitelist updatable fields. Escape user text used in RegExp.
- `npm run demo`: starts everything with an in-memory database and seeded fake data, prints the URL and the demo accounts. Refuses to run with NODE_ENV=production. Port from PORT, default given below.
- Tests with `node --test`: main flows, permissions, bad input, concurrency where stated. `npm test` must end by itself.
- Mobile first: no horizontal scroll at 390 px, touch targets >= 40 px, labels on inputs, visible focus, light and dark theme. Sober, polished design with its own identity; empty, loading and error states present.
- `.gitignore` (node_modules, dist, .env, uploads), `.env.example` with placeholders only, `README.md` (what it is, features, stack, commands, decisions and limits), `continue.md` (state, what is missing, next steps).
- Local git commits, small and clear.
#DONT
- No git push, no deploy, no accounts on external services, no paid APIs, no real secrets, no real people or copyrighted media.
- No claim of something you did not run. No skipped or fake tests.
#ACCEPT
- `npm test` 0 failures; `npm audit` 0 high/critical; `npm run demo` answers on its port (then stop it); git status clean.
#OUT report <= 12 lines
#STATUS OK|FAIL|BLOCKED / #TEST passed/failed counts / #NOT_VERIFIED what you did not try / #NOTE
