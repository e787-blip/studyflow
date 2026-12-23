# StudyFlow

An AI study-plan app: upload your notes, get a short session for every day until the test.

## How it works
- Plain HTML, CSS and JavaScript. No build step.
- `api/*.js` are Vercel serverless functions (AI calls, accounts, payments, classes).
- Sign-in is Firebase Auth. Plans are kept in the browser. Paid plans are checked on the server.

## Run it on your computer
    python3 -m http.server 8765
Then open http://localhost:8765. The `api/` functions only run on Vercel.

## Environment variables (set in Vercel, never in this repo)
`ANTHROPIC_API_KEY`, `FIREBASE_API_KEY`, `FIREBASE_SERVICE_ACCOUNT`, `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET`, `ALLOWED_ORIGIN` (optional).

## Tests
    bash .claude/skills/morning-check/scripts/run_all.sh /tmp/sf-morning
Needs Node and Playwright.

## Releasing and undoing
Pushing to `main` puts the site live. To undo a bad release, open the project in Vercel,
pick the last good deployment and choose **Promote to Production**.

## Where the detail is
`CLAUDE.md` explains every part of the app and the rules that must not be broken.
