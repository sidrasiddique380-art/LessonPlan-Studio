# CLAUDE.md – Rules for all Smart Educational Solutions projects

Read PLAN.md for the full plan. Source requirements: Six_Educational_Technology_Projects.md.

## Project style
- Intern-level code: plain HTML, CSS, JavaScript (ES modules). No frameworks, no build step, no over-engineering.
- Bootstrap 5 via CDN for layout; custom CSS on top so the UI is charming, clean and consistent. UI/UX quality is the priority.
- Use the `frontend-design` skill for visual decisions. Mobile-friendly (responsive) on every page.
- Small files, clear names, short comments explaining *why*. One job per file.

## Folder structure (every site repo)
```
index.html            landing / login redirect
pages/                one html file per page
css/base.css          shared theme (copied from edu-common)
css/<page>.css        page-specific styles
js/firebase.js        firebase init (copied from edu-common)
js/auth.js            custom email/password auth (copied from edu-common)
js/db.js              small Firestore helper functions for this project
js/<page>.js          one script per page
assets/               images, icons
```

## Firebase (one shared Firebase project)
- Do NOT use Firebase Authentication. Auth is custom: users are documents in Firestore.
- Signup: email + password + role (where needed). Hash password in browser (SHA-256 + per-user salt via Web Crypto). Never store plain text.
- Session: keep the logged-in user id in `localStorage` only as a session token; all real data lives in Firestore.
- Each project has its own users collection and its own data collections (see PLAN.md). Paired projects share the same collections.
- Firestore rules live ONLY in the `edu-common` repo and are deployed from there. Never deploy rules from a site repo (it would overwrite the others).
- Never commit `firebase-credentials.txt` or any `.env`. Never commit secrets. Firebase web config is public by design but keep it in `js/firebase.js` only.

## Git rules
- No `Co-Authored-By` lines, no "Generated with Claude" or any Claude/AI references in commits, PRs or code.
- Commit messages: short, imperative, one line (e.g. `add login page`).
- One branch per project/feature (`feature/<name>`), work there, merge into `main` at the end.
- Separate GitHub repo per project (public, under awais-124). Do not commit `node_modules`, `.env`, or build junk.
- Never push, merge or create repos without the user saying so for that step.

## Working rules
- Don't assume: if a requirement is unclear, ask the user.
- Don't add features that are not in the requirements document.
- Report only what was actually built and tested.
