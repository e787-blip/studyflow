# StudyFlow

AI study-plan app. A learner describes what they need to study; the app generates a
multi-day plan and runs each day as a card-by-card session (lesson → whiteboard →
practice questions → recap).

Built by a 7th grader at Punahou School. Prefer complete file edits over long
multi-step terminal workflows.

## Stack

| Piece | What |
|---|---|
| Frontend | Vanilla HTML/CSS/JS. No build step, no framework, no bundler. |
| Hosting | Vercel — `studyflow-ten-vert.vercel.app` (also pushed to GitHub Pages) |
| Backend | Vercel serverless, `api/*.js`, uses `module.exports` (not ESM) |
| AI | Anthropic API, `claude-haiku-4-5`, key in `ANTHROPIC_API_KEY` env var on Vercel. `api/generate.js` caps the prompt at 60 000 chars — the whole prompt must fit, because the JSON schema sits at the end of it. |
| Auth | Firebase Auth (`login.html`); the session is mirrored in `studyflow_user`. **The paid plan is the server's** (`api/account`), and the AI endpoints check the sign-in - see "Paid plans are the server's" |
| Storage | All plan data in localStorage, namespaced per account via `SFStore` |

There is no test runner, no `package.json` for the frontend, and no lint config.
Each HTML file is self-contained: markup, CSS and JS in one file.

## Files

| File | Size | Role |
|---|---|---|
| `index.html` | ~172 KB | Marketing / landing page. 3D hero, one `<script>` block |
| `login.html` | ~57 KB | Sign in, sign up, password reset. Firebase Auth (module script), one form for all three |
| `app.html` | ~292 KB | Plan builder: the lesson upload, one question per screen, then generation. Subject detection, AI prompt, question schemas, validators |
| `lesson.html` | ~1.3 MB | The session runtime. Card queue, all question renderers, the whiteboard. Redesigned Nov 2026: a Paper card with the Focus nav - see "The Paper session with the Focus nav (Nov 2026)" |
| `dashboard.html` | ~150 KB | Plan list and progress. Redesigned Oct 2026 - see "The dashboard" |
| `about.html` / `pricing.html` | ~52 / ~60 KB | "Our story" and the plans page, redesigned Oct 2026 in Liquid Glass to match `index.html` - see "Our story and Plans". Each carries its own copy of the shared glass CSS and footer; the nav is `sf-nav.js` |
| `sf-draw.js` | ~22 KB | **The drawing skill.** The picture prompts and the call that asks for a picture, loaded by `app.html` and `lesson.html` |
| `sf-icons.js` | ~90 KB | **Pictures for the diagrams.** 123 small two-tone icons (Phosphor, MIT) and the matcher that says which one a label names. Loaded before `sf-draw.js` on both pages - see "Pictures in the diagrams" |
| `sf-render.js` | ~30 KB | **Pictures drawn by code.** Charts, number lines and to-scale timelines from figures and dates the model wrote; the model never places a mark. Loaded after `sf-icons.js` on `app.html` and `lesson.html` - see "Pictures drawn by code"
| `sf-library.js` + `illustrations/` | ~11 KB + 16 SVGs | **Real illustrations** (leaf, heart, plant cell, animal cell, volcano, water cycle, lungs, digestive system, eye, neuron, mitosis, flower, rock cycle, plate boundaries, ear, skeleton) from Wikimedia Commons, each with its credit inside the picture. Shown when the lesson's TITLE names one; the model no longer draws lesson pictures - see "Real illustrations"
| `sf-illustrate.js` | ~22 KB | **Makes a real illustration ready for a phone** - the label re-setting, crop and credit, in an off-screen shadow root after a sanitise pass. ONE implementation for the offline pipeline (the 14 library files rebuild byte-identical through it) and for a picture found live - see "A real illustration for any lesson" |
| `api/illustration.js` | ~22 KB | **Finds a real illustration for any lesson on Wikimedia Commons**: search, language-copy collapsing, licence/size/shape/noise filters, then a model that SEES the 5 best and refuses the wrong ones. `?file=` returns a cleaned SVG. CDN-cached 30 days |
| `sf-nav.js` | ~19 KB | **The top bar of EVERY page.** The marketing pages that sit in the nav's own links (Help, Our story, Plans) get `index.html`'s nav in its light state; the app pages (`app`, `dashboard`, `teacher`, `teacher-build`) get the same bar in app mode, holding their own controls. **`lesson.html` no longer loads it** (Nov 2026, the Focus bar). `index.html` keeps its own copy - see "The site nav" |
| `sf-translate.js` / `api/translate.js` | ~17 / ~5 KB | **Translate** the dashboard or a lesson. See "Translate" |
| `sf-buttons.css` | ~5 KB | **The one button** (`.btn`, `.btn-primary`, `.btn-secondary`, `.btn-text`, `.btn-sm`...). Linked by every migrated page after `fonts/fonts.css`; see "ONE button" in the design system. Nov 2026 |
| `sf-smooth.js` | ~11 KB | **Smooth wheel scrolling** for `index.html`, `about.html`, `pricing.html` (window.`SFSmooth`). Off for touch and reduced motion - see "Smooth scroll and the two showcases" (now: the findings wall and the features sheet) |
| `sf-guide.js` | ~40 KB | **The guided walkthrough.** The Walkthrough button opens a sheet over the question just answered and asks its steps one at a time, written for THAT question by one model call; on a cell lesson a drawn cell shows the protein travelling. Loaded by `lesson.html` after `sf-questions.js` - see "The guided walkthrough" |
| `sf-auth.js` | ~8 KB | The signed-in Firebase user's ID token, for pages that do not load Firebase; `apiFetch` sends it with every AI call, and `refreshTier` writes the server's plan into `studyflow_user.tier` on every load. Loaded by `app.html`, `dashboard.html`, `lesson.html`, `teacher.html`, `teacher-build.html`, `pricing.html` — see "The classroom" and "Paid plans are the server's" |
| `api/_account.js` / `api/account.js` | ~16 / ~3 KB | **Who is calling and what they paid for.** `requireUser` (the Firebase token check, moved out of `class.js`), `tierOf` (Firestore `users/{email}`, else Stripe), the daily caps (`allow`), plans a month (`planCheck` / `planBuilt`), Stripe's Manage plan page (`portalUrl`), the price map and the owner list. `GET api/account` answers `{email, tier}`; `POST` takes `plan-check`, `plan-built`, `portal` |
| `teacher-login.html` / `teacher.html` | ~21 / ~60 KB | Teacher sign-in (Firebase Auth) and the class dashboard, whose first tab is now Assignments and their results - see "Assignments" |
| `teacher-build.html` | ~78 KB | **The assignment builder** - `app.html` for a teacher: one question per screen, one call writes the lesson and a fixed set of questions, the teacher edits every one, then publishes |
| `api/class.js` | ~35 KB | The classroom API. Checks a Firebase ID token on every call. Assignments and their submissions live here too |
| `api/_firestore.js` | ~8 KB | Firestore as the service account, shared by `class.js` and `webhook.js`. The underscore keeps Vercel from serving it |
| `sf-questions.js` | ~42 KB | **The question templates and validators** (`qtpl`, `buildQuestionSchema`, `tallyFor`, `sanitizeDayQuestions`, `repairJSON`), moved out of `app.html` byte for byte so the teacher builder uses the same ones, plus the **question lint** (`lintQuestion`, `lintDay`). Loaded by `app.html`, `teacher-build.html` and (for the top-up's lint) `lesson.html` - see "Question lint, spaced review and pitch" |
| `firestore.rules` | | Deny-all. Paste into the Firebase console; only the service account reaches Firestore |
| `sf-data.js` | ~30 KB | **A lesson's numbers** (Oct 2026): checks the table the model copied from the notes, draws its chart (line, bars, donut, scatter) and table, and BUILDS the data questions from it - Read the table, Complete the table, Spot the bad graph - so every answer key is arithmetic on the learner's figures. Loaded by `app.html` and `lesson.html` - see "Tables, charts and data questions" |
| `sf-shapes.js` | ~30 KB | **Shapes and graphs on maths cards**, drawn from the question's own words (geometry, points on a grid, fractions, percents, ratios, probability, some word problems). Loaded by `lesson.html` - see "Shapes and graphs on maths cards" at the end |
| `sf-mathgen.js` | ~45 KB | **The made-up maths questions, by topic** (Nov 2026): 94 equation shapes in 16 families and 22 word-problem scenarios, each computing its own answer, plus the prompt rule for each family. Loaded by `lesson.html` and `app.html` - see "Maths variety" at the end |
| `sf-topics.js` | ~38 KB | **The subtopic skill.** Reads the notes of ANY subject into parts, groups them to fit the days, and composes each day's question mix. Loaded by `app.html`. See "Subtopics made from the notes" |

`lesson.html` has **two `<script>` blocks**. Block 1 is the session runtime.
Block 2 is the whiteboard module (`window.SFWhiteboard`). Both must stay
syntactically valid — a break in either kills the session silently.

There are also two tiny **`<script data-sf-boot>`** tags (the spring curves in
`<head>`, the dark class at the top of `<body>`). They carry that attribute
on purpose: tools find "block 1" as the first script tag with NO attributes
(`preview_diagrams.py` takes `blocks[0]`), so a bare one up there would be
read as the session runtime. Never write the bare tag inside a comment on
this page either - the same regexes match it there.

**Block 1 must not use `window.SFWhiteboard` at parse time.** Block 2 has not run
yet. `init()` is therefore deferred to `DOMContentLoaded` at the end of block 1;
do not move it back inline. It was inline for a long time, and the effect was that
`buildOpeningBoard()` found no `SFWhiteboard`, caught the miss, returned null, and
the opening whiteboard card was dropped from every session ever built — silently,
while the module itself tested fine from the console.

## Design system

**This section overrides the design skills in `.claude/skills/`**
(`design-taste-frontend`, `redesign-existing-projects`). They are third-party
and written for greenfield React + Next.js + Tailwind sites, so several of
their defaults contradict decisions already made here: they discourage a blue accent, forbid linking Google Fonts, add hover motion
to buttons and ban em dashes in copy. Where they disagree with this section or
the stack table, this file wins. Use them in **Redesign – Preserve** mode, for
ideas about layout, spacing and copy, never as a reason to change the brand,
the fonts or the no-build-step stack.

- Brand blue `#4a7cf6`, ink `#1a1d2e`
- **Fonts: DM Sans for everything - headings at weight 650 (600 for a long
  question or quote), body at 400.** The owner banned Instrument Serif for
  headings (Dec 2026: "Didn't we ban that font? ... please don't") and chose
  where it may stay: **the logo word "StudyFlow"** (the nav, sign-in pages and
  the big footer word, `var(--logo)`) and **a slanted line** in Instrument
  Serif italic (`var(--display-italic)`: the landing hero's "Know them by test
  day.", the About pull quote, the landing marquee, an emphasised word in a
  lesson question). Every page's `--serif` variable now holds DM Sans, so old
  rules that say `var(--serif)` get DM Sans; a new heading should use
  `var(--sans)` or `var(--serif)` with weight 650, never Instrument Serif.
  **A heading that mixes the two is balanced** (the owner: "the balance
  between them should be equal"): measured, the two have the same x-height
  but the italic is 76% as wide with half the stroke, so a heading with an
  `<em>` drops to DM Sans 500 and the `em` is Instrument Serif italic at
  1.14em (`:is(h1,h2,h3,h4,#sf-mix):has(em)` in each page; the landing hero's
  `.hero-em` line likewise). Headings with no slanted word stay 650. The
  unslop pass's `em { font-style: normal }` overrides are gone. Diagram and chart titles are DM
  Sans 650 at 15 (`SFDiagramKit` `TITLE_SIZE`, `sf-render.js`).
- **Fonts are self-hosted (Nov 2026), never loaded from Google.** Every page
  links `/fonts/fonts.css` (19 woff2 files beside it, OFL): DM Sans
  variable 300-700 with optical size plus italic 400, Instrument Serif
  regular and italic, DM Mono 400/500, Inter 600-700. `sf-nav.js` adds the
  same file only if a page lacks it. Loading `fonts.googleapis.com` sent
  every visitor's IP address to Google (a GDPR fine in Munich), so **do not
  add a Google Fonts link to any page**. A new weight or family: fetch the
  css2 URL with a Chrome user agent, download each woff2 into `fonts/`, and
  add its `@font-face` to `fonts.css` with a local path.
- **The renewal terms sit under every paid button** on `pricing.html`
  (`.renew`, named by the button's `aria-describedby`) and beside Stripe's
  Subscribe button (`custom_text[submit]` in `api/checkout.js`): the price,
  that it renews monthly, and that it can be cancelled in Manage plan.
  California's auto-renewal law wants them next to the button. A price
  change is a change to the price, the `.renew` line and the Stripe price.
- **ONE button, `sf-buttons.css` (Nov 22, the owner: "get them to all be the
  same ... 12px corners, with .97").** Measured first: the main button was
  40, 47, 48, 49, 50, 52 and 54px tall on ten pages, with pill, 10, 12 and
  14px corners, three blues (`#3567e0`, `#3b6fe8`, `#4a7cf6`) and four
  press feels, and only two pages had a disabled or a focus style. Now:
  **`.btn` is 48px with 12px corners, DM Sans 15px 600, flat (no shadow, no
  glow)**; `.btn-sm` is 40px with 10px (corners are a quarter of the height;
  the top bar's buttons were already that); levels are `.btn-primary`
  (`#3567e0`, white on it is 5.0:1; the brand blue `#4a7cf6` is 3.8:1 and
  is NOT a button colour), `.btn-secondary`, `.btn-text`, and on a blue or
  navy section `.btn-light` / `.btn-glass` (flat, no blur). `.btn-blue` and
  `.btn-outline` are the old names, still accepted. **Pills are for tags
  and chips, rectangles are for things you press.** Hover changes colour
  only. **The press is the `scale` PROPERTY (.97, 150ms ease-out), never
  `transform`**: the landing page's floating button positions itself with
  transform and jumped the moment it was pressed. Only a real `:disabled`
  goes grey; `aria-disabled` (the plans page's "Current plan") keeps its
  look; `aria-busy="true"` keeps its colour. **Do not put height, padding,
  radius or a press on a page's own `.btn`**: link the file, use the
  classes, delete the local CSS. `test_buttons.js` (morning suite) loads the
  pages, measures `offsetHeight` (a card still scaling in reads small by
  `getBoundingClientRect`), and fails on any button that differs or any
  page rule that re-sizes one.
  **Migrated: every page, the lesson included (Nov 23).** In the lesson the
  class names stayed (the renderers and tests pin them) and each got
  `.btn` classes in its markup: `.btn-next`, `.write-submit`, `.sfd-check`,
  the standalone `.fill-submit` Checks, `.btn-recap-next` and `.btn-dashboard`
  are `.btn .btn-primary` (48px); the Check INSIDE the fill-in's answer box
  (`.fill-wrap .fill-submit`) is `.btn-sm` (40px, 10px corners) and keeps
  only its position; `.swp-go` and `.dict-play` are `.btn-primary .btn-sm`;
  `.lp-back`, `.dict-slow`, `.hear-btn` and `.btn-review-lesson` are
  `.btn-secondary .btn-sm` (the review button was amber; one blue now);
  `.hint-btn`, `.btn-flag` and `.nf-quiet` are `.btn-text .btn-sm`. The
  Next button still takes the verdict's colour (green after a right answer,
  red after a wrong one), now flat. **This replaced two lesson decisions
  (Nov 19)**: those buttons are no longer blue pills with a soft glow, and
  they shrink to .97 instead of sinking 2px. **The answer TILES, chips and
  keys keep the 2px sink and spring back** (a tile as wide as the card
  would shrink 19px at .97): `.q-option`, `.tf-btn`, `.seq-item`,
  `.match-item`, `.sb-word`, `.conf-btn` (Sure / Not sure), `.fc-arrow`,
  `.cm-chip`, `.accent-key`, `.mx-key`, `.sf-recall-btn`, `.sf-moment-btn`,
  `.chat-send`, `.fx-icon`. If the owner wants those to shrink too, it is
  one list in the "FOCUS PRESS" block.
  What the second batch changed, so it is not re-litigated: the dashboard,
  teacher and teacher-build `.btn-quiet` (outlined) is `.btn-secondary`; the
  plan builder's `.btn-quiet` (a muted text button) is `.btn-text`; its
  `.pill-btn` is `.btn-secondary .btn-sm`; its `.btn-next` keeps its name as
  a hook but is `.btn .btn-primary .btn-block`. **Dense places use `.btn-sm`**
  (rows, cards, the "Share progress" header action); page-level actions and
  wizard steps use the 48px default. **`aria-disabled` is the same grey as
  `:disabled`** (the plan builder disables Continue with it so a click can
  still say why), except `.is-current` (plans page) and a busy button
  (`aria-busy="true"`, which keeps its blue and takes no clicks). **Not
  buttons, left alone on purpose**: icon buttons (`.icon-btn`, round), the
  segmented controls, tabs (`.tab-btn`), filter chips and the nav bar's own
  `.nav-cta` / `.nav-dashboard` (10px blocks, part of the bar). Dark mode:
  `html.dark` and `body.dark` are both handled in `sf-buttons.css`.
  `test_buttons.js` cannot load `teacher` and `teacher-build` as a teacher
  (they send everyone else to sign-in, so a plain load would measure the
  sign-in page and pass for the wrong reason); it measures their own markup
  with the scripts stripped. Buttons their scripts write later are covered
  by the stray-rule check only. It also fails on any pill-shaped button or
  boxed link, with the class or without (chips, tabs, segmented controls and
  round icon buttons excepted). **A script's own style on a `.btn` beats
  `sf-buttons.css`** (same weight, added later): the chart cards' Check was a
  black pill that way, so give such a rule a place only, never a look.
- Card hover: blue border only. **No pop/scale transform** — this was a deliberate
  decision, don't reintroduce it.
- **The streak mark is monochrome**, sized and shaped like the score pill beside
  it. It was a 44px orange-to-red gradient flame with the count reversed out in
  white — the loudest thing on a page whose palette is one blue. At 14px the
  flame keeps its inner tongue on purpose: the simplified outline read as a
  water droplet.
- **No amber on either whiteboard** (the lesson-card `supply-demand` chart is
  the one deliberate exception: demand is red, supply is blue, and amber marks
  the equilibrium between them — recolouring it would collide with a curve).
- **No amber on either whiteboard.** It was in three places and only fixing all
  three worked: `SFBoard`'s accent (`ACCENT` was Accent Gold), the OUT column of
  `SFStepVisual.inOut`, and — the one that kept it coming back — the 4th entry
  of `SFDiagramKit`'s `PAL` rotation, which any diagram with 4+ items handed a
  node to. Amber stays where it *means* something: hints, flagged questions, the
  unsure button, the struggling header. Check by rendering and scanning output
  for hues 25–70°, never by grepping source.
- **Headings are a real DM Sans weight (650).** When they were Instrument
  Serif (one weight), pages that never set the weight got a browser-faked
  bold; DM Sans is variable 300-700, so 650 is drawn, not faked.
  `test_visuals.js` checks the card headings are 650. DM Sans italic is
  self-hosted at 400 only: a slanted heading in DM Sans would be faked, which
  is one more reason slanted lines are Instrument Serif italic.
- **One chip style for question types** (`.q-type-label`, blue tint) and a
  **neutral difficulty chip with a three-bar meter** (`.q-difficulty`). Each
  format used to set its own inline colour - eleven hues, red on "Find the
  error" - and difficulty was green / amber / red. Do not give a new format
  its own chip colour. Purple is not a UI colour here; the sorting card's
  second bucket is slate, as the diagram kit's `OTHER` is.
- **Anything that holds a drawing keeps a paper ground in dark mode**
  (`.art-paper`, `#f7f9fe`): the lesson card's picture, the labelling card,
  the walkthrough, the moment panel. On a dark ground the drawing's title
  vanished and its haloed labels smeared. Graded answers use `.sel-right` /
  `.sel-wrong`, never inline pastels - inline `#fef2f2` with `--ink` text was
  unreadable in dark mode on the labelling, matching, trace-table, highlight
  and estimate cards.
- **The equation card says each thing once** (`renderBigEquation`,
  `mxSplit`, `.mx-panel`, Oct 2026, by the `apple-design` skill). It put
  "Evaluate: 2x + 5 when x = 4" in the header AND in a 2.4rem Georgia-bold
  box that wrapped to two lines, with an instruction line repeating the
  header and an "x = ?" box on a question with nothing to solve. Now: the
  header is the instruction ("Evaluate", "Solve for y"), the panel is the
  maths in the body font at weight 500 with tight tracking, sized down for
  long expressions so it stays on one line at 320px, and a given value
  ("when x = 4") sits under it, muted. The placeholder asks for what the
  question asks for, an answer with letters gets a keyboard with letters,
  the calculus rules live in the hint, and every model string is escaped
  (the header and the panel were raw). One panel style for every shape -
  columns, division, fractions, functions - not one look per shape.
  `test_eqcard.js` covers it.
- **"Let's slow down a bit" is a moment, not a banner that stays.** It shows at
  the third miss in a row (then every third), is gone on the next card, never
  counts the pre-test (missing it is what it is for), and closing it is final.
  It used to fire off the pre-test and sit above the lesson for the rest of
  the session.

## Pricing

| Plan | Price | Limits |
|---|---|---|
| Free | $0 | 1 plan/month, 7-day max |
| Pro | $7.99/mo | 5 plans, 14 days |
| VIP | $14.99/mo | Unlimited + AI chat |
| Classroom | $79.99/mo | Teacher dashboard, assignments, **up to 30 students**. A teacher without it gets a free class of 5 (`api/class.js` `MAX_STUDENTS`, `CAP_BY_TIER`) |

The pricing page sells all four; its feature lists are copied from the
landing page's, so the two agree. **The student count is settled (Oct 2026,
the owner's decision): a paid Classroom holds 30**, a free class 5, as the
landing page's Schools section always said. The cap is read on `join` from
the teacher's `users/{email}.tier`, which `api/webhook.js` writes. The
price is **$79.99** on both pages (the owner's decision, Oct 2026; the
landing page said $79). The $299 School tier is sold on the landing page
only, with no button on the pricing page: **schools contact the owner** (the
owner's decision, Nov 2026). Its Stripe price stays in `api/checkout.js`'s
allowlist. The landing page says **up to 200 students**, which is
`CAP_BY_TIER.school` (it said "unlimited"; the roster is one Firestore
document). The Help page (`contact.html`) shows no email address, only the
form (the owner's decision, Nov 2026).

### Paid plans are the server's (Oct 2026)

Before this the plan lived only in `studyflow_user.tier`, which the pages
wrote themselves. Three holes, all closed, `test_account.js` (fails 17 ways
on the code before):

- **`dashboard.html?upgraded=vip` (and `pricing.html?upgraded=vip`) made any
  account VIP.** Stripe now returns a buyer to `dashboard.html?checkout=done`,
  which asks `api/account?fresh=1` (Stripe directly) every 2.5s, six times,
  until the plan shows. An old `?upgraded=` is cleared and ignored.
- **A paying learner was Free on a new device.** `sf-auth.js` asks
  `api/account` on every page load and writes the answer into
  `studyflow_user.tier`, firing `sf-tier` when it changed (the dashboard
  repaints, the lesson shows or hides the tutor, pricing reloads). Only with
  THIS account's own Firebase session; any failure keeps the stored tier.
- **`api/generate`, `api/extract` and `api/chat` answered anyone.** All three
  need a Firebase ID token now (`requireUser`, 401 `sign_in_required`; no
  `FIREBASE_API_KEY` = 503 for everyone), and `api/chat` needs VIP (403
  `vip_required`). The pages send the token through
  `(window.SFAuth ? SFAuth.apiFetch : fetch)(...)`. A page with no session
  still CALLS (the harness mocks need that) and shows "Sign in again" on a
  401: the plan builder's own card with no retries, the tutor's message, a
  photo source's message, the teacher builder's redirect to sign-in.

`tierOf` reads Firestore `users/{email}` (written by `api/webhook.js`); with
no record it asks Stripe (customers by email, then live subscriptions, the
highest wins) and writes the answer back, so someone who paid before the
webhook could write is found. Owners (`OWNERS` in `api/_account.js` AND
`sf-owner.js`) are always VIP. **`api/checkout` needs a sign-in too** and
sets `customer_email` from the token (a visitor is sent to sign up first):
the plan is read back by that email, so a different address typed at Stripe
meant paying for a plan nothing could find.

**The second round (Oct 2026), all in `api/_account.js`, `test_account.js`
(70+ checks, fails on the code before):**

- **A daily cap per account** (`DAILY`, counted in Firestore
  `usage/{email}` per UTC day, written with an `updateTime` precondition so
  two calls cannot both pass): `ai` - generate, extract and illustration -
  free 150, pro 300, VIP/classroom/school 600; `chat` - VIP 200. A 14-day
  plan with every retry is about 100 calls (a day is two), so a learner never meets it; a
  loop or a script does. Over it: 429 `daily_limit`, said in words by the
  plan builder (its own card, no retries), the tutor, a photo source and the
  teacher builder. Owners have no cap. **A broken counter lets the call
  through** - the cap is a cost ceiling, not a lock.
- **Plans a month and days a plan are counted on the server**
  (`PLAN_LIMITS`, `POST api/account` `plan-check` / `plan-built`).
  `app.html`'s `serverPlanCheck` asks before every build (the upgrade box on
  a "no"; anything but a clear no - offline, slow, 503 - lets the build go)
  and `saveAndGo` reports the saved plan (waits up to 1.5s, never counted
  twice). A build that fails costs nothing. Someone who rewrites the page
  could skip the report; the daily cap still holds them.
- **One plan at a time.** `api/checkout` answers 409 `already_subscribed`
  to an account with a live subscription and reuses a known Stripe customer.
  The pricing page then opens **Manage plan**: `POST api/account` `portal`
  -> Stripe's Customer Portal (switch or cancel), back to
  `dashboard.html?portal=done`, which asks the server again. The dashboard's
  account menu shows Manage plan for paid plans and Upgrade only for free;
  pricing's "Downgrade" opens it too. **The Customer Portal must be switched
  on in the Stripe dashboard**, with Pro and VIP as plans a customer may
  switch between; until it is, Manage plan says it is not available.
- **The webhook asks Stripe what is still live** (`stripeTier`) before it
  writes, so cancelling one of two subscriptions never writes free.
- **`api/illustration.js ?topic=` needs a sign-in and counts toward `ai`.**
  A request with a sign-in is not shared at the CDN, so judged picks are
  kept in Firestore (`illustrationPicks/<subject|topic|broad>`, 30 days):
  a topic is still judged once for everyone. `?file=` calls no model and
  stays open and CDN-cached. `lesson.html`'s `webFetchJson(url, signed)`.
- Checkout's success and cancel addresses use `ALLOWED_ORIGIN` when it is
  set, so a move to a custom domain is one Vercel variable.

---

## How a session is built

`buildQueue()` in `lesson.html` assembles `sessionCards` from `day.questions`.
This is the highest-risk function in the codebase. Read it fully before editing.

The flow:

1. Opening cards — welcome, lesson, flashcards, whiteboard **worked**
   (see "The opening, and what it stopped saying three times")
2. Pre-test (day 1 only) — 3 questions drawn from `simpleQuestions`
3. Main loop over `regularQuestions` (everything **not** in `SPECIAL_TYPES`)
4. Targeted injectors splice in each special type at fixed positions
5. `applyFeynmanOrder()` adds two "teach it back" write cards

### The SPECIAL_TYPES rule

```js
var SPECIAL_TYPES = { fill:1, bigequation:1, wordproblem:1, errorspot:1,
                      passage:1, sentence:1, write:1, classify:1,
                      scenario:1, sequence:1 };
```

**Any question type that has its own injector MUST be listed here**, and must also
be listed in `SPECIAL_TYPES_PRETEST`. Omitting one means the main loop queues it
*and* the injector splices it again — the learner sees the same question twice.
This is exactly how `sequence` got duplicated on every history and geography day.
Keep the two lists identical.

### Subject → question type matrix

15 subject types (the original 10 plus arts, health, business, social, practical - see "More subjects" below), **24 question types**. Schemas live in `sf-questions.js`
(moved out of `app.html` in Oct 2026; `app.html` calls them through wrappers
of the same names).

The original 12 are `mcq`, `truefalse`, `fill`, `write`, `classify`, `sequence`,
`sentence`, `passage`, `errorspot`, `scenario`, `wordproblem`, `bigequation`.
Six more were added for formats those could not express — see
**Extended formats** below.

| Subject | Types generated |
|---|---|
| math | bigequation ×6, errorspot, wordproblem |
| science | mcq ×2, truefalse ×2, fill ×2, classify, sequence, write |
| psychology | mcq ×3, truefalse ×2, scenario, fill ×2, write |
| geography | mcq ×3, truefalse ×2, classify, sequence, fill ×2 |
| economics | mcq ×3, truefalse ×2, scenario, wordproblem, fill ×2 |
| cs | mcq ×3, truefalse ×2, errorspot, classify, fill, write |
| history | passage ×3, mcq ×2, truefalse, classify, sequence, fill |
| english | passage ×3, mcq ×2, truefalse, write, fill ×2 |
| language | sentence ×2, mcq ×3, truefalse, fill ×3 |
| general | mcq ×3, truefalse ×2, fill ×2, write |

`dictation` (listen and type) is the 19th, language only - see "The
language cards" below. The 20th-24th are `recall`, `selfcheck`, `conceptmap`,
`whosright` and `readchart` - see "The five formats of Oct 2026" below. The
table above is the fallback mix; the per-subtopic mixes in `SUBTOPICS` are
what most days actually get.

Math carries no MCQ on purpose — see invariant 1. Science's `sequence` replaced a
third MCQ when the synthetic key-terms ordering card was removed (invariant 6).

Every type has a renderer (`renderFill`, `renderBigEquation`, `renderPassage`,
`renderErrorSpot`, `renderSentence`, `renderSequence`, `renderMatch`,
`renderWrite`, `renderClassify`, `renderScenario`, `renderWordProblem`,
`renderGraph`, `renderQuestion`) dispatched by `card.type` in `renderCardInner`.

**If you add a question type, you must touch eight places.** The old note said
four; four is what the compiler would catch if this had one. The full list:

1. `qtpl()` in `sf-questions.js` — the JSON fragment. Its shape must match the
   renderer field for field.
2. `QTYPE_NAME` in `sf-questions.js`, or the quota line prints a raw slug.
3. A branch in `sanitizeDayQuestions` in `sf-questions.js`. Without one the type falls
   through to the unknown-type catch-all, which only checks that question text
   exists — so a malformed card reaches a renderer intact.
4. `SPECIAL_TYPES` **and** `SPECIAL_TYPES_PRETEST` in `lesson.html`, identical.
5. `DIRECT` in `cardTypeFor`, or the card is served as a generic question.
6. An injector in `buildQueue` — ungated on subject.
7. A renderer plus its `renderCardInner` dispatch case.
8. A `feynmanConcept()` case, or the teach-it-back card prints the raw stem
   (invariant 4).

Anything with its own check button also belongs in `submitControl()`'s id list,
or Enter and Cmd-Enter will not reach it.

**And four more that no test caught until Oct 2026:** `correctAnswerText`
(the results list's "Correct:" line - and it must come BEFORE the generic
options line if the type has options, or a two-part card loses its first
part), `MOMENT_NEVER` / `RECALL_WHOLE` / `RECALL_NEVER` (which pictures the
card may show), a `typedWalkthrough` branch in block 2 (or the walkthrough
is the generic "What was asked / The answer"), and `sf-topics.js`'s `KNOWN`
(plus `PRODUCE`, `NEEDS`, `CAP` - see the subtopics skill) with the same
name in `check_topics.js` and `test_mix.js`. Without `KNOWN`, every made
subtopic "like" a premade one silently drops the type.

**A type can ride the main loop instead of an injector** - `whosright` does,
so items 4 and 6 do not apply to it. It is then a pre-test candidate like
mcq and truefalse, which is the point for a misconception probe. Only a type
that renders whole on its own card, with no splicing, may do this.

### Extended formats

Six formats, each a distinct interaction rather than a relabelled MCQ, and each
reused across every subject whose material has that shape. That is why there are
six rather than one per subject — two-tier diagnostics (science) and
evidence-based selected response (English) are the same card.

| Type | Interaction | Used by |
|---|---|---|
| `twopart` | Part A answer, then Part B reason or text evidence; Part B is hidden until A is committed, and credit needs both | science, english, history, psychology, economics, geography, cs, language, general |
| `corroborate` | two short sources side by side, asked what they disagree about | history, english, science, psychology |
| `highlight` | pick the one sentence that carries the evidence | english, history, geography, cs, language, general |
| `tracetable` | run a procedure by hand, filling one column of a table | cs, science, economics |
| `matchpairs` | model-authored matching, one `<select>` per row | every subject except math |
| `estimate` | a number judged inside a tolerance band | math-adjacent subjects: science, geography, economics, cs, psychology |

**Math deliberately uses none of them.** Its mix is governed by `MATH_MIX` and
the synthesis floor, and adding a non-core type lowers the solving share — the
same reason invariant 1 forbids adding to `MATH_CORE_TYPES`.

Two gotchas already paid for:

- **Option lists need `<div class="q-options">` around them.** A bare `<button
  class="q-option">` sizes to its text; the full-width look comes from that
  wrapper being a column flexbox.
- **`esc()` in block 1 replaces newlines with spaces** — it is written for
  attribute and JS-string contexts. It collapsed a whole procedure onto one line
  inside `tracetable`'s `<pre>`. Escape line by line and rejoin.

### Subtopics

**Since Sept 2026 the subtopics are made from the notes by `sf-topics.js` —
see the next section.** What follows is the premade table, which is now two
things: the **fallback** when that call fails, and the set of **known shapes**
a made subtopic can be generalised under (`like`).

A subject is not one kind of knowledge, so the matrix above is the **fallback**,
not the whole story. `SUBTOPICS` in `app.html` splits the nine non-maths
subjects into 40 subtopics (25 for the original nine, 15 for the five added Nov 2026), each with its own mix, its own "ask this / avoid
that" guidance, and the diagram shape that suits the material:

| Subject | Subtopics |
|---|---|
| science | life · physical · earth |
| english | reading · grammar · literature |
| history | civics · social · era |
| geography | physical · human · maps |
| psychology | methods · bioCog · social |
| economics | personal · macro · micro |
| cs | programming · algorithms · systems |
| language | grammar · reading · vocab |
| general | study |

`resolveSubtopics(subjectType, subjectText, notes)` returns the subtopics a
plan actually covers, best first. Each subtopic scores its `terms` against the
subject line (counted triple — it is what the learner meant) and the first 3000
characters of the notes. A runner-up joins the list only with a score of 2+ and
at least half the leader's, so one stray word cannot split a plan that is
really about one thing. Ties break on declaration order, so **the narrower
subtopic is listed first** — the same ordering trap as the humanities and
language classifiers below. An entry marked `fallback:true` is used only when
nothing matches.

**Days are dealt round-robin across that list.** All days generate in parallel
from `subjectType` alone and no day knows its own title yet, so this is how a
plan covering both reading comprehension and comma splices teaches each on its
own days instead of averaging them. `generateDay` picks
`subtopics[(dayNum - 1) % subtopics.length]` and uses that subtopic's guide.

`terms` are regex fragments, not literals. A term of five characters or more
matches any suffix (`variable` catches `variables`, `develop` catches
`developmental`); shorter ones stay exact, or `map` would match `maple`.

The evidence these mixes rest on, and the three things it does **not**
establish, are in [docs/question-design.md](docs/question-design.md).

Maths has no subtopics on purpose: its mix is governed by `MATH_MIX` and the
synthesis floor, and `picked.subtopic` is forced null for it.

Two things follow from how mixes are written:

- A mix is a **list of type names** (`['passage:inference', 'fill', ...]`) and
  `buildQuestionSchema` generates the JSON from it. Only the twelve types with
  renderers are valid; a name with no renderer is queued and silently skipped.
- The quota line the model reads is counted by `tallyFor()` from that same
  list, so the tally and the schema cannot drift apart. They were two
  hand-maintained strings, and a tally disagreeing with the schema reads to
  the model as permission to improvise.

Adding a subtopic is a `SUBTOPICS` entry and nothing else — the map prompt
lists `SUBTOPICS` itself, so a new entry is offered to the model as a `like`
target automatically. Adding a question *type* is still the eight-place job
described above, plus the mix tables in `sf-topics.js` if made subtopics should
ever ask for it (`.claude/skills/subtopics/SKILL.md` §6).

### More subjects (Nov 23, 2026)

The classifier knew 10 broad types and the titler 29 named topics, so music,
nursing, accounting, law and a driving test all fell into `general` and got the
same 3 MCQ + 2 true/false day. Now:

- **15 broad types.** New: `arts` (music, art, film, theatre, dance, design),
  `health` (nutrition, fitness, first aid, nursing, pharmacology, wellbeing),
  `business` (accounting, marketing, management, starting a business), `social`
  (law, philosophy and ethics, sociology, anthropology, religion) and
  `practical` (licence tests, cooking and food safety, trades and tools). Each
  has terms in `SUBJECT_TERMS`, three premade subtopics in `SUBTOPICS` (one is
  the `fallback`), a question guide, a strategy, a `PALETTE_FALLBACK` row, a
  Feynman tip and `SUBJECT_ALIASES` / `resolveSubjectType` patterns in
  `lesson.html`, a family in `sf-topics.js` `FAMILIES`, `api/class.js`
  `SUBJECT_TYPES`, and a mix plus `FIELDS` entry in `teacher-build.html`. A type
  with a made subtopic (the notes map) keeps the family the local classifier
  chose, so these five now stand where `general` used to be upgraded.
  `general` still answers a hobby, a game or a one-off topic.
- **245 named topics in `detectSubject`** (was 29), in the same
  `[label, weight, terms]` shape. **A term of 4 letters or fewer must stand
  alone as a word, and every term must start at a word start (`termIn`)**:
  with 245 topics, `tip` matched "multiple" and `dom` matched "kingdom".
  `check_detect.js` (JSC or Node, no page) fails if a topic loses to another on
  its own terms, a label repeats, or any of 39 realistic notes gets the wrong
  label; it reads the list straight out of `app.html`.
- More language names (`LANG_NAMES`, `LANG_TABLE`: Ukrainian, Czech, Swedish,
  Norwegian, Danish, Finnish, Hungarian, Romanian, Samoan, Tongan, Maori,
  Nepali, Tamil, Telugu, Punjabi, Malay, Serbian, Croatian, Afrikaans,
  Catalan, Welsh, Irish, Esperanto, ASL).
- `test_mix.js` has a case for every new subtopic; `check_topics.js` now
  expects 41 premade mixes. `test_topics.js` used "Music theory" as its
  unknown subject and now uses "Intervals and triads", which stays `general`.
- **Not seen from a real model**: the five new families' mixes and guides have
  been tested only against mocked replies. Generate one nursing, one cooking
  and one music-theory plan and read the questions before trusting them. Health
  plans carry "this is a study aid, never medical advice" in their guide; check
  that the questions honour it.

### Subtopics made from the notes — `sf-topics.js`

**The premade list could only recognise what someone thought to type into
it.** Measured on ten subjects before this: **eight fell through to
`general`** — music theory, contract law, nursing pharmacology, cooking,
ethics, accounting, a driving test and *astronomy* — and every one got the same
`3 MCQ, 2 True/False, 2 Fill, 1 Write` day, prompted as "a study day for a
General student" under a content lock reading "a person who knows no GENERAL
at all". The two that matched were not safe either: photosynthesis was split
between life and physical science because the notes said "light".

Now `startGeneration` makes **one call before day 1** (`mapTopicsThen`): the
model reads the notes and describes them, and `SFTopics.judge` decides what to
do with the description.

| The model says | The code decides |
|---|---|
| the subject and its broad **field** ("Music") | the **family** it is held to (policy below) |
| its **parts**, in teaching order, each under a **parent** | how parts group when days are short |
| each part's **kind** (mechanism, procedure, facts, interpretation, application, language) | the question **mix** (`compose`) |
| the **material** in each part (order, dates, parts, numbers, calculation, procedure, code, sources, text, sentences, categories, cases, places) | which formats that material can carry (`NEEDS`) |
| what a good question asks / avoids, a picture, a teach-it-back tip | passed through, capped, one line, no `<>` |
| optionally, the premade subtopic it is `like` | whether that inherited mix still fits the material |

**The model never picks a question type.** It says what is in the notes, and a
format is only let in when the material can carry it: an ordering card needs a
real order (invariant 6), a labelling card a thing with parts, a word problem an
economics plan (invariant 8), a Parsons problem code. A model that under-reports
material costs a plainer day, never a broken one. Every mix keeps at least 3
producing formats of 9 — or, when inherited, the premade list's own count, so
cs/algorithms keeps its deliberate no-prose mix. With full material, all 41
premade mixes come back byte-identical: that is a test.

**Generalising, in both directions:**

- **Parts up to a parent, then the field.** More parts than days → siblings
  merge into their shared parent ("Intervals" + "Triads" + "Chord progressions"
  → "Harmony"); only unrelated parts become "A and B", once, and the field's
  name after that. A merged part's covers name every part it absorbed, so
  nothing in the notes loses its day — tested for every parts × days pair.
  Two bugs already paid for: a merged "Harmony" stopped matching its third
  child (whose parent was still "Harmony"), and two half-merged "Harmony"
  nodes were treated as siblings and generalised to "Music". `related()`
  handles both.
- **A subject up to a family — asymmetric on purpose.** Maths never reaches
  the skill (invariant 1). A family the local classifier chose stands. Only
  `general` is upgraded, and **never to maths**: a false maths upgrade turns a
  driving test into ten equations a day, while a missed one costs a composed
  mix that still produces answers.

**What each day now gets:** `TODAY'S PART OF THE NOTES: <part> (part of
<parent>): <covers>` (every day in the first pass through the parts; after
that the final day is left whole), the part's quota and schema, its own
guide and **mandate** (`KIND_RULE`, the rule for its kind of knowledge,
followed by the exact tally `mixMandate` writes from the day's own schema -
the two were written in parallel branches and the merge keeps both), its
picture hint, and the **field** where the prompt used to print `GENERAL`.
sf-topics.js knows main's later formats too: `dictation` is offered only on
a language day and true/false never on history (`ONLY_FAMILY`,
`NEVER_FAMILY`), and an inherited premade list keeps its own counts, so
history/era's three passage cards survive.

**A family's own cards come first (`FAMILY_FIRST`, Oct 2026).** A part the
model describes without naming a premade shape is composed from its kind's
core, and the cores know nothing about history or language. Walked end to end
- plan builder, then every day in the lesson page - a French Revolution plan
mapped that way asked for **none** of "Make your case", "Then and now" or
the historical perspective, and a Spanish plan lost its dictation on every
day (it sat last in the language core and was crowded out) and, on a
vocabulary part the model listed as `categories`, its sentence builder too.
Now every history day asks for `write:claim`, plus `passage:perspective` when
the notes give sources and `classify:change` when they give dates or two
groups (`NEEDS['classify:change']`: its own two groups are given, so a
stretch of time is enough); every language day asks for a `sentence` and a
`dictation`, and **every part of a language course has `sentences`**
(`build()`), whatever the model listed. They spend the material's earned
slots, or a day with sources, dates and parts kept 2 of 9 producing.
`test_e2e_cards.js` walks it three ways (map composes / names a shape /
fails) and fails 8 ways on the code before.
`day.allowedTypes` admits the day's own mix; `day.subtopic` and `plan.topics`
are saved. The build screen says "Your notes cover: A · B · C".

**It never blocks a plan.** Capped at `TOPICS_TIMEOUT_MS` (20 s). No reply, a
502, prose, a refused map, `sf-topics.js` failing to load — all leave the plan
built exactly as before, and a reply after the cap is ignored (day 2 must not be
planned from a different map than day 1).

`lesson.html` reads it back in two places: `generateMoreQuestions` adds "Part
of the course: …" and the part's guide, and `getFeynmanTip` uses the model's
tip on a `general` plan — **escaped**, because it goes into `innerHTML`.

Full guide, change checklists and tests: `.claude/skills/subtopics/SKILL.md`.

### `concepts[].visual` — a picture per main idea

The main-ideas card draws one row per concept and asks each for its own
diagram spec. Shape, and the only layouts kept:

```json
"concepts": [{ "name":"", "definition":"", "why":"", "misconception":"",
               "visual": { "layout":"flow|timeline|compare|parts",
                           "items":["",""], "center":"" } }]
```

The validator drops anything else: a layout outside that set, fewer than two
items, or a `parts` with no `center`. Dropping it is the right outcome — the
row then falls back to what `lesson.html` can infer from the words, which beats
a spec the kit would decline anyway.

`why` is folded into the row's detail text as well as displayed, because the
visual chooser reads that same text: "Demand / Quantity buyers purchase at each
price" has no relationship in it, and the `why` that follows — "It falls as
price rises" — is exactly what `trendGraph` needs. Dropping `why` meant the
economics ideas could never be drawn.

### `workedExample` — generated with the lesson

`app.html`'s prompt asks for one on every day, and its validator keeps it only
when at least two steps carry a real line:

```json
"workedExample": { "problem": "", "steps": [ {"title":"", "line":"", "why":""} ] }
```

`line` is printed large, so it is capped at 40 characters in the prompt -
and the validator enforces it where it can: a line over 40 with a clause
break (comma, semicolon, dash, colon) keeps its first clause as the line and
moves the rest to the front of `why` (with a leading "…" when it continues
the sentence). Equations are never cut. The prompt also states the rule the whole feature rests on: **the example must not
be any of the day's questions, or share their numbers or answers.**

Three files move together here: the prompt text, the output schema string, and
the validator. Add the field to the prompt but not the schema string and the
model never returns it — silently, because `workedFor` just falls through to
the day's steps and the board still looks fine.

### Subject classification

`resolveSubjectType(plan, day)` is the single source of truth. It honours a saved
`plan.subjectType` first, then falls back to text patterns over the subject and
day title.

Two rules that are easy to break:

- **The humanities patterns are tested BEFORE the language pattern, deliberately.**
  The language pattern matches bare nationality words, so while it sat first,
  "Causes of the French Revolution" resolved to `language`, not `history`. Same for
  the German invasion of Poland, the Spanish conquest of the Americas, the Japanese
  occupation of China.
- **Earth/space science and study skills need their own words in
  `SUBJECT_TERMS`.** Without them "Earth science: the rock cycle" went to
  geography (off "erosion", "sediment") and "Study skills" to psychology (off
  "recall"), so `science/earth` and `general/study` were close to
  unreachable. Volcano and earthquake stay out of science on purpose -
  physical geography teaches them too.
- **`buildQueue`'s `isMath` / `isScience` / `isHistory` / `isEnglish` / `isLanguage`
  flags defer to `qType`**, and only fall back to their own text patterns when
  `qType` is `general`. Those patterns recognise far more arithmetic than the
  classifier does ("Order of Operations", "Long Division", "Rounding"), which is
  why they are kept — but when they were the *only* signal they contradicted
  `qType`. Computer Science matched `isScience` off the word "Science", which is
  the only reason its errorspot was ever queued.

---

### What each subject asks, and why — the evidence is in the palettes

The mixes were written subject by subject and never compared. Put side by
side they ran from **14% producing an answer (history) to 48% (economics)**,
a 3.4× spread nothing decided, with six subtopics containing no written
production at all. The research and the measurement are in
[docs/question-design.md §7](docs/question-design.md). What changed:

| Subject | Was | Now | Change |
|---|---|---|---|
| language | 38% | **50%** | vocab was 5-of-9 recognition; one matchpairs and one mcq became a second `sentence` and a `write` |
| english | 25% | **33%** | `reading` and `literature` had no writing at all |
| history | 14% | **21%** | `civics` and `era` had no writing at all |

- **Language vocabulary is production-first now.** Productive retrieval
  builds productive knowledge and receptive builds receptive; recall beats
  recognition for being able to *use* a word. A vocab mix that is mostly
  matching trains the half the learner is not tested on.
- **`sequence:parsons` is a Parsons problem** — reorder given lines of code.
  Same pre-to-post gains as writing the equivalent code, faster, lower load,
  and StudyFlow already had the format: a `sequence` over code lines IS one.
  **No distractor lines** — they reduce learning efficiency for young
  novices, which is this app's entire audience.
- **Science's twopart leads with a PREDICTION where the topic allows.**
  Predict-Observe-Explain: committing before seeing the outcome is what
  shifts a misconception; being told the right answer does not.
- **`passage:context` is contextualization**, the fourth Reading Like a
  Historian skill and the one the history palettes never asked for. Sourcing,
  corroboration and close reading were all covered. It renders as "Putting
  It In Context" and is badged a primary source.

`cs/algorithms` still has no prose writing. That is deliberate — it produces
through `tracetable` and `estimate`, and every session already ends with two
Feynman write cards.

### The language cards (Oct 2026) — `targetLang`, accents, sentence, dictation

Evidence and sources: [docs/question-design.md §8](docs/question-design.md).

- **`targetLang()`** reads the language off the plan's subject and the day's
  title, and ONLY on a `language` day - "Causes of the French Revolution" is
  not French. It gives a code (accent keys) and a BCP-47 tag (speech).
- **Accent keys** (`accentBarHtml`, `ACCENT_KEYS`) under every language
  answer box, typed at the caret. A school keyboard has no ñ.
- **Accents are part of the answer, and an accent-only miss is a prompt.**
  `answerFill` gives ONE "Almost - look at the accents" (answer withheld,
  `accentRetryUsed`, reset per card); the second is graded. hablo ≠ habló.
  Leading ¿/¡ and closing punctuation never count (`langTrim`).
- **`sentence` is a word bank**, tap to place, tap to send back
  (`renderSentence`, `sbPaint`, `checkSentence`). It was the ordering list.
  The first wrong check marks the words in place and hands the line back;
  the second reveals. Grades by word, so a repeated word placed either way
  round is fine. "Hear it" afterwards when the device has a voice.
- **`dictation`** - `{text, blank, translation}`: the sentence on screen with
  one gap, played by `speechSynthesis` at 0.9 or 0.62 rate, the learner types
  the gap. It reuses the fill grader (accents included). **Only a voice for
  that language** (`langVoice`) - none, and the card says so and becomes a
  reading gap-fill. The validator drops a blank that is not one whole word of
  the sentence. Never in `MOMENT_NEVER`'s drawings or the recall picture.
- Every language mix traded its true/false for a dictation; conversation
  has two. `test_language.js` covers all of it, and fails on the code before.
- **Every language, not just Spanish (Oct 2026)** - `test_languages.js` runs
  17 (Spanish, French, German, Italian, Portuguese, Latin, Japanese with and
  without spaces, Chinese, Korean, Arabic, Russian, Hawaiian, Turkish, Greek,
  Hindi) through the plan builder and the lesson. What it found, all fixed:
  **Chinese and Japanese lost every fill-in and dictation** - the fill-in
  needed 15 characters round the blank ("我___学生。" has 4; three CJK
  characters are enough now), the dictation 8 characters and a blank between
  spaces (a run of a no-space sentence is a blank now, in the validator and
  `dictationGap`); **a French dictation on an elided word** ("à l'école",
  blank "école") was dropped (the word after an apostrophe counts, and the
  "l'" stays on screen); **a missed ゛ was graded wrong** where a missed
  accent gets one prompt (`stripMarks` drops U+3099/U+309A); and **Russian,
  Hawaiian, Hindi, Mandarin, Turkish, Dutch... plans were filed `general`** -
  no keys, no voice, no language mix. `classifySubject` now takes those
  names only when the TITLE leads with them (`LANG_TITLE`: "Hawaiian:",
  "Mandarin tones", "Hebrew 1"; `LANG_LEARN`: "learning Turkish"), never as
  a scored word - scored, "Native Hawaiian culture", "The Swahili coast" and
  "The Dutch East India Company" went to language. `LANG_TABLE` has a voice
  for each; Turkish and Dutch have keys. Arabic, Hebrew, Urdu and Persian
  fill-ins and dictations are laid out right to left (`langDir`): left to
  right, the full stop sat at the wrong end of the sentence.
- **Not solved: typing a whole other script.** Accent keys cover marks, not
  alphabets - a Russian, Arabic, Greek, Hindi, Korean, Japanese or Chinese
  fill-in needs the device's own keyboard for that script (Chromebooks,
  iPads and phones have them built in; a school may not switch them on).

### The history cards (Oct 2026) — claim, change, perspective

Evidence and sources: [docs/question-design.md §9](docs/question-design.md).
No new question TYPE - three variants of existing ones, so the eight-place
list does not apply, but each variant has a template in `qtpl`, a line of
guidance in the prompt, and a renderer branch.

- **`write:claim` - "Make your case"** (`"mode":"claim"`, optional `source`,
  `modelAnswer`). `renderWrite` hands it to `renderClaim`: the question, the
  source, and three boxes - claim, evidence, why it proves it. `submitClaim`
  sends them through `submitWrite(model, question, {kind:'claim'})`, whose
  rubric grades the argument, not agreement. Not in the percentage.
  **It is never a teach-it-back pass**: `applyFeynmanOrder` leaves claim
  cards where they are, and moves one that landed just before the closing
  pass to mid-practice (two long writing cards in a row was the finish).
  The validator drops the mode when there is no `modelAnswer` and clears any
  unknown mode - a bad mode is just a teach-it-back card.
- **`classify:change` - "Then and now"**: Changed / Stayed the same.
- **`passage:perspective`**: a source from the time, why THEY saw it so;
  one option is always the presentist reading, named in the explanation.
- **True/false is out of all three history mixes.** `test_history.js`
  covers the cards, the queue, the escaping and the prompt.
- **`history/era` has terms now.** It was `fallback:true` with none, so the
  premade match reached it only when the notes named nothing civic or social
  - and real notes always do: "History: the French Revolution" went to
  civics off the one word "rights", on every day, and never got "Then and
  now", the chronology or the context card. `resolveSubtopics` scores a
  fallback that has terms like any other; one with none (micro, systems,
  vocab) is still only the answer when nothing matched. A tie still goes to
  the narrower subtopic, so "the American Revolution and the Constitution"
  is era + civics. Matters when the notes-map call fails; when it works the
  model picks the shape.

### Reading days (Oct 2026) — the method first, then the passages

The owner: for reading comprehension, teach the method in the first part of the
lesson, then go to the reading passages, several of them, "with a little bit of
mix up in between". `test_reading_run.js` (fails on the code before).

- **Which subtopics (the research decides, not the subject name).** A strategy
  is learned from explicit instruction with a modelled example, then applying
  ONE method to many different texts (NRP 2000; Shanahan et al. 2010, IES
  practice guide), and blocked practice of one skill is better when the cases
  share a method; interleaving earns its place where the cases are confusable
  (question-design.md §3). So: `english/reading` (three reading sets),
  `english/literature` and `language/reading` (two each). **Not**
  `english/grammar` (comma splice vs fragment vs run-on ARE confusable, so it
  stays mixed) and not the history mixes (sourcing, corroboration and context
  are different skills, and are meant to alternate).
- **The method is the lesson card.** A subtopic's `method` string (SUBTOPICS in
  `app.html`) is printed under rule 4 of the day prompt: `steps` become the 3-4
  moves of the strategy, `content` shows it on one sentence thought aloud, no
  quizzing. The lesson card's "How it works" part prints them. A subtopic with
  no `method` is prompted exactly as before. Mixes dropped their plain `mcq`
  (english/reading, language/reading) because each passage already carries
  three questions.
- **The run** (`buildQueue`, where the reading sets are placed): two or more
  `readingset` questions make a READING DAY. The sets go one after another,
  passage then its own questions, with ONE other card between neighbours - never
  a plain multiple-choice - and the remaining formats after the last passage.
  Due-review cards follow the first passage; the labelling card (built on
  arrival) stays last. Content-driven, so a made subtopic with two sets gets
  it too; **one set keeps the old spread**. Pre-test and review blocks sit
  before `practiceStart` and are untouched. Card type for a multiple-choice is
  `'question'`, not `'mcq'` (a first draft sorted on `'mcq'` and put one in
  the gap).
- **Output cost:** a third set adds ~2k characters to the questions call
  (the day is two calls, ~20s each, so it has room). Not seen from a real model.
- Made subtopics (`sf-topics.js`) still compose ONE reading set for text
  material, so a made reading part has no run yet.

### The five formats of Oct 2026 — recall, selfcheck, conceptmap, whosright, readchart

Evidence, design reasons and what was rejected:
[docs/question-design.md §11](docs/question-design.md). Every one grades
itself on the device - no model call at answer time - and ends in
`handleResult`, so the walkthrough button, spaced repetition, the results
list and "Draw it for me" all work as for multiple choice. The third argument
there is the learner's own answer as WORDS: `handleResult` accepts a string.

- **`recall` - name them all.** Cued free recall: the set is named, one slot
  per answer (`need`, capped by the number of answers; "Name three..." in the
  stem wins over the JSON), first letters in the hint. Any order. `rcMatch`
  forgives a plural and a one- or two-letter slip **except on a language
  day** (`targetLang()`), where marks count and an accent-only miss gets the
  fill-in's one prompt. A repeat says "already named". Items are strings with
  alternatives split by " / ". **Enter moves to the next empty slot**
  (`data-sf-enter="next"`, honoured in `handleEnterKey`) - it used to check
  the list from slot one. The accent bar targets whichever slot has focus
  (`accentBarHtml('*')`).
- **`selfcheck` - explain it, then check yourself.** Write (three words
  minimum, or "I don't remember"), then the full answer, then a yes/no per
  idea; the score is the ideas you had, and it IS in the percentage. A "yes"
  to an idea whose content words are less than half in the answer gets a note
  naming the missing words - it asks, never decides. One shared word is not
  enough: "blood" is in every heart answer. `selfcheck:code` shows a snippet
  (escaped line by line - `esc()` flattens newlines) and asks what it is FOR.
- **`conceptmap` - complete the map.** Node 0 is the hub and is never blank.
  Laid out top-down by distance from it, 3 a row at 380px+, 2 below, drawn
  **1:1 at the card's real width** (`nfFigWidth`, which subtracts the card
  body's padding: `clientWidth` includes it, and laying out at that width
  shrank 11.5px labels to 10.3px on a phone). Blanks are all the size of the
  LARGEST word in the bank, so a box's size never says which word goes in it.
  Link labels are placed by a scored search (overlap with every box, every
  placed label, and the strip under each blank where a "not ..." correction
  will be written); first-fit put two labels on top of each other where links
  leave the same box. Tap a blank, then a word. A wrong blank is corrected in
  place. The validator refuses disconnected maps, blanks with no shown
  neighbour, two blanks with identical links, and a blank's words anywhere
  else on the map.
- **`whosright` - who's right?** Two to four classmates, one right; after the
  choice every bubble shows its refutation. **Rides the main loop** (not in
  `SPECIAL_TYPES`) so it can be in the pre-test, and it replaced true/false in
  five mixes that would otherwise have lost theirs. Names come from
  `WHO_NAMES` via `wrNames` - one per claim, every initial different, stable
  per question - and the validator strips any the model wrote ("Maya: ...").
  Shown starting at a claim picked by the question, so the right one is not
  always first. Keeps the confidence tap (hypercorrection).
- **`readchart` - read the chart.** One series, bar or line, drawn 1:1 on
  paper. Part A taps a bar or point; Part B (hidden until A is answered) asks
  what the pattern means; credit needs both; either part may be absent. No
  values are printed until the tap. The validator re-points a "most/least"
  tap at the real maximum or minimum, drops a tap about a change ("rose the
  most" has no single point), and refuses a flat series. `"data":"example"`
  prints "Example data - not taken from your notes" on the card.

Shared plumbing (block 1, "THE FIVE FORMATS OF OCT 2026"): `nfShell` builds
the header from the card exactly as `renderQuestion` does (invariant 9 -
retry, pre-test re-ask, review); `nfUsable` skips a card that cannot be
graded, as the labelling card skips without a picture; model text goes in
through `escHtml` only, never `esc()`. The concept map and the chart count
against the picture budget like the labelling card, and are in
`MOMENT_NEVER` and `RECALL_NEVER` (one picture a card). `recall` is in
`RECALL_WHOLE`: the lesson picture is withheld before answering if it
shares any word with the set. **`handleEnterKey` honours `data-sf-enter`**:
`"self"` for an element that handles its own Enter (a map blank, a chart
bar), `"next"` for answer slots.

Where they went in the mixes, and why each slot: the comment above
`SUBTOPICS`. `test_newtypes.js` covers all of it (60+ checks, including
hostile text, malformed cards, dark mode, legibility at 375px, and the
validators off the plan builder's real page).

### `labeldiagram` — the learner acts on the picture

**No model-drawn labelling card since Oct 2026** (the owner: "none of that
drawing"). The model's drawings came out as circles with pins on top of each
other. `noDrawn()` in `sf-questions.js` turns any `labeldiagram` in a mix into
`recall` (or `fill` when the day already has a recall) before the schema and
the tally, so the two still agree; the drawing instructions and the
atmosphere example left the day prompt (~39k to ~27k characters on a cell
day); and `labelDiagramOk` refuses a saved plan's model drawing, so the
labelling card built from the lesson's REAL picture (`lessonLabelQuestion`)
takes its place. What follows describes the model-drawn card as it was.

A drawing with numbered pins and a menu per pin. It is the only format in
the app where the learner does something TO an image rather than reading
one, and it exists because drawing-to-learn is the largest effect in the
visual-learning literature (g ≈ 0.69) with one caveat: unsupported "draw
something" does little, the gain comes from scaffolded work against a given
structure. Labelling is exactly that.

- **The drawing goes through `SFSceneKit`** like every other model-authored
  picture, so the same guards apply. **The pins are drawn by us**, over the
  kit's output, from coordinates — the model never supplies markup for them.
- **`labelDiagramOk` runs at QUEUE time and actually renders the drawing.**
  A labelling card whose picture the kit refuses is unanswerable, so it never
  reaches the queue rather than arriving as pins floating over nothing. This
  is the one injector with a filter, and that is why.
- **Two pins may never share an answer** — ungradeable whichever the learner
  picks. `sanitizeDayQuestions` refuses those, and pins outside the canvas.
- **Pins are sized to the drawing** (radius 3% of its width, 10-12 units):
  a fixed r=10 / 10.5pt pin came out as an 8px numeral on a phone.
- **A wrong pin is corrected in place**, not just reddened: the select is
  given the right answer and set to it. A wrong label left on screen teaches
  the wrong label twice.
- In the palettes of `science/life`, `science/earth`, `geography/physical`
  and `psychology/bioCog` — the subtopics whose material has things with
  parts. **Not maths.**

### Symbol keys under answer boxes — `mathKeysFor` (Oct 2026, branch `symbol-keys`)

The owner: "have buttons that are not on the keyboard ... that are necessary for
equations or questions". A learner solving `-3x ≥ 12` could not type `x ≤ -4`:
no ≥ on a keyboard, and the number pad a phone opens for a numeric box has no
minus, slash or percent either.

- **The ANSWER decides which keys** (`mathKeysFor(question, answer, opts)`),
  never the topic. A first version guessed from the topic (a quadratic got
  ± and √, a circle got π) and put keys under questions whose answer was
  "2, 3". Now: an inequality in the question or answer gets all four signs
  (the learner picks the direction); then one key per symbol the answer
  contains - ± √ ² ³ π ° θ ∫ ′ ∞ ∪ × ÷ ≠ - in either spelling (the model writes
  `x >= 4` and `3x^2` as often as `x ≥ 4` and `3x²`); then ANY other
  non-keyboard character in the answer ("36 °C", "H₂O", an arrow). On a
  touch screen with a number pad, minus / slash / percent when the answer
  has them. No keys at all for "5" or "mitochondrion".
- **Where**: the equation card (`renderBigEquation`) and the fill card
  (`renderFill`). Never on a language day (that day's keys are the accent
  bar). Class `mx-key`, not `accent-key`, so a test counting accent keys is
  unaffected. `insertAccent` inserts `data-v` when a key's label is not what
  it types (the `x²` key types `²`). Mousedown is cancelled so the box keeps
  focus and its caret.
- **The input mode is the number pad only for a plain number** (the old rule
  was "no letters"). A comparison, a root or a fraction needs the full
  keyboard, and `3/4` had a pad with no slash.
- **Grading reads a key and a keyboard as one answer** (`sfCanon`, step 1 of
  `answerFill`): real minus and dashes, × ÷, ≤ ≥ ≠ as `<=` `>=` `!=`, ±,
  superscripts, subscripts, √ π θ µ, →, spaces. So `x ≤ −4` = `x<=-4`,
  `3x²` = `3x^2`, `CO₂` = `co2`, `25π` = `25pi`.
- **A real bug found on the way, and the reason this is a grading change too:
  an inequality was graded on its DIGITS ALONE.** `x ≥ -4` was marked right
  against `x ≤ -4`, twice over: the numeric fallback strips everything but
  digits and `-`, and the word-match step drops one-character "words" (the
  sign itself). Both now leave any answer containing a comparison to the
  exact check. Tested on the real card, 28 typed-vs-correct pairs.
- **Not done**: the word-problem step boxes and the estimate box (numbers
  only; they strip everything but digits, so a minus key there would need
  their graders changed too), and the build-a-graph card.

### The CONTENT lock — because locking the type was not enough

`holdToPalette` stops a science day returning `{"type":"wordproblem"}`. It
does **not** stop the same day returning an `mcq` or an `estimate` whose
content is a maths word problem in a lab coat — *"a plant absorbs 12 photons
per second for 5 seconds, how many photons?"* typed as an estimate is still
a maths question, and that is what was actually reaching learners.

So the prompt now carries a CONTENT LOCK alongside the type lock, and the
test it states is mechanical: **strip the subject words out, and if the
question still has one right answer, it was never about the subject.**
Numbers are welcome when the subject is what makes them mean anything.

### The subject palette — enforced, not requested

`app.html` builds a per-subtopic JSON schema, a quota line and a QUESTION
TYPE LOCK. All of it is **asking**. A model that returned a `wordproblem` on
a biology day broke no rule the code checked, and nothing downstream looked:
the card rendered, and a learner studying photosynthesis got a maths word
problem.

Two sources, and the second was self-inflicted:

1. The plan, where the model ignored the schema.
2. **`generateMoreQuestions`, the mid-session top-up, which literally asked
   science for word problems** — "at least 2 wordproblem wherever the topic
   carries a quantity, formula or rate", which describes most of science.
   That rule now asks for `estimate` instead, which is the science palette's
   own quantitative format, and says NEVER wordproblem in as many words.

`holdToPalette(questions, qType, day)` is the enforcement, and **every
question passes through it** — the plan's and the top-up's.

- **The palette travels with the day.** `subjectPalette()` in `app.html`
  computes the union of that subject's subtopic `types` and stores it as
  `day.allowedTypes`. Computed, not hand-listed, so it cannot drift from
  `SUBTOPICS` the way two copies of a list always do.
- `PALETTE_FALLBACK` in `lesson.html` covers plans saved before that field
  existed. It is the only mirrored copy, and it exists solely for old plans.
- **The palette also takes whatever the day's own schema asked for.** A
  subject whose notes match no subtopic gets its older fallback mix, and
  English's asks for three `passage` cards - a type no English subtopic
  uses - so all three were dropped and those days arrived six questions
  long.
- **The format quota is written from the schema too** (`mixMandate`). It was
  `SUBJECT_FORMAT_MANDATE`, a paragraph per subject older than the subtopic
  mixes, still in the prompt and contradicting nearly every one ("AT LEAST 2
  wordproblem" on science, "errorspot" on every language day). Only maths
  keeps a hand-written mandate.
- **No two subtopics may share a mix.** `psychology/bioCog` and
  `geography/physical` were identical type for type, and so were
  `cs/systems` and `geography/maps`; bioCog's classify became a scenario and
  systems' estimate a trace table. `test_mix.js` in the morning suite
  captures the real prompt for every subject and subtopic and fails on a
  shared mix, an off-palette type, a quota that contradicts the mix, or a
  test topic that classifies to the wrong subject.
- **A thin session is worse than an off-type question**, so if holding the
  line would leave fewer than 4 questions the strays are kept and a warning
  is logged. **Maths is exempt from that mercy** — its mix IS the point
  (invariant 1), and `buildFallbackQuestions` can synthesise equations, so
  dropping costs it nothing.

## Invariants — do not break these

### 1. Math must stay ~90% equations, and must not be one shape repeated

```js
var MATH_MIX = { bigequation: 0.90, wordproblem: 0.05 };
var MATH_DAY_QUESTIONS = 20;      // denominator, and the floor on day length
var MATH_CORE_TYPES   = { bigequation: 1, wordproblem: 1 };
```

**Oct 2026, the owner: "90% equations, a lot of equations for repetition".**
It was 80% of 12 (10 equations a day). A maths day is now **18 equations,
1 word problem, 1 error spot** (20 questions): the plan builder asks the
model for 12 equations in a rotation of forms (solve, simplify, evaluate,
expand or factor, easy first and hard last) and `enforceFormatMix` generates
the rest. The repetition comes from volume and from ORDER, not from research
copy on the card: the queue puts easy equations first, spreads the generated
equations among the model's instead of tacking them on the end, and puts the
word problem near the middle; the top-up asks for 9 equations in 10; and the
review cards on a maths day are plain ("Let's try them again") - no
"science-backed" line. Interleaving forms and spaced returns are what
question-design.md §3 supports for maths; nothing about it is printed.
`test_math_day.js` (fails 8 ways on the code before). The session timer
still ends the day, so a learner may not reach all 20 in a short session.

**Do NOT add `errorspot` or `sequence` to `MATH_CORE_TYPES`.** It looks like a
reasonable idea — error-spotting is solving practice — but `MATH_CORE_TYPES`
drives the *synthesis floor*, not just measurement. Counting more types makes
`enforceFormatMix` think the quota is already met and it generates fewer real
equations. This was tried and reverted.

**Target the two core formats separately.** A single combined floor is what
produced the one-shape day: it counted equations and word problems together, and
the generator only produced a word problem on every third item, so a day short by
one or two got equations and nothing else — always 7 equations, always exactly 1
word problem, whatever the model sent.

A math day should produce **18 bigequation, 1 wordproblem, 1 errorspot**
(90% / 5% / 5%), **0 vocabulary match cards, 0 definition sequence cards, 0 fill
cards**. Use that as a regression check. `MATH_DAY_QUESTIONS` is the one number to
change if sessions should be longer or shorter.

### 2. Vocabulary cards must not appear on math days

`match` is gated with `!isMath`. Math has a solving mandate; a "match each term to
its definition" card directly violates it. The gate previously checked only
`keyTerms.length >= 4`, which let math through.

### 3. Every generated question must reach the learner

Fill / bigequation / wordproblem are excluded from the main loop, so they depend
entirely on their injector. That injector was once gated behind `if (isMath)`,
which silently discarded 1–2 fill questions per session on seven subjects and
**every economics word problem, permanently**. The errorspot injector was gated on
`isMath || isScience` and dropped every CS errorspot the moment the subject flags
stopped false-matching. **Injectors should not be gated on subject at all** — a
question of type X exists only because a schema asked for it.

### 4. Feynman prompts must be concepts, not instructions

`renderWrite` shows a "Teach it back" card. It must never print `q.question`
raw — most stems are instructions ("Solve for x", "Sort:", "Find the mistake:")
or fill sentences still carrying blanks. `feynmanConcept()` converts each type:

- bigequation → `Walk through a sample problem: 2x + 3 = 11`
- wordproblem → `Walk through this problem: <scenario>`
- fill → `Explain the definition of: <key term>` (never reveal the answer)
- classify → `The difference between <A> and <B>`
- errorspot → `The most common mistake in <topic>, and how to avoid it`

Also: **don't interpolate raw `day.title` into a sentence.** Titles arrive as
chapter headings ("Algebra: Variables, Expressions, and Equations") and produce
broken grammar. Use `feynmanTopic(dayObj)`, which strips the prefix and truncates
on a word boundary. `applyFeynmanOrder` printed the raw title for a long time.

**`feynmanTopic` also has to split the breadcrumb.** `microTopic` is preferred
over `title` and arrives as a path — `Algebra › Equation solving › Isolating the
variable` — so every prompt spliced the chevrons into the middle of its own
sentence: *"explain Algebra › Equation solving › Isolating the variable in your
own words"*. It now keeps the **last** segment, which is the specific thing the
path narrows to and the only part that reads as English. The welcome card still
shows the whole path: `buildTopicPath` draws it as a stepped trail, which is
what a breadcrumb is for.

`getFeynmanTip()` must have an entry for all 10 subjects.

### 5. Injected cards go in the practice run, never the opening block

`practiceStart` is captured **before** the main loop and every injector places
relative to it via `injectAt` / `injectSpread`. Capture it after the loop and it
points at the end of the question run, which silently disables the spreading.

Injectors used fixed absolute indices for a long time, which assumed the queue
began with question cards. It never does. On day 0 a passage card was spliced
into the middle of the pre-test and the welcome, whiteboard and lesson cards
were pushed to positions 10, 12 and 13 — a learner's first session asked them to
sort and match vocabulary before being taught anything.

`applyFeynmanOrder` shares the trap: pre-test cards are ordinary question cards,
so its scan for "where practice begins" must skip `isPretest` / `isReview` or the
explain-first card lands inside the pre-test.

Fixed offsets also do not survive a short day — three passage offsets all clamp
to the end and the learner reads three passages back to back. Use `injectSpread`
for any group of more than one.

### 6. An ordering card needs content that has a real order

`checkSequence` grades by comparing the learner's order against `q.items`
verbatim — so whatever the card was built from **is** the answer key.

`buildSequenceQuestion` built its items from `day.keyTerms.slice(0, 4)`, meaning
the "correct" order was nothing more than the order the model happened to list the
vocabulary in. It shipped cards like *Chloroplast, Mitochondrion, Glucose,
Stomata* — four terms with no order between them — and marked the learner wrong
for 23 of the 24 arrangements. It was reaching eight of the ten subjects.

That injector is gone. `buildSequenceQuestion` is kept, unused, with a note.
**Ordering cards come only from a model-generated `sequence` question**, which
arrives with a real order and an explanation. To give a subject one, add
`sequence` to its schema in `app.html` — do not re-wire the builder.

### 7. Never leak an answer onto the opening whiteboard

`briefFor` builds the board shown *before* any practice. Its math branch pulls
real equations out of the day's own `bigequation` questions — that is intended,
it is a preview of the shape of the work — but it must not draw the answers. It
used to push `'= ' + q.answer` after each equation, so the opening card displayed
worked solutions to the first two questions the learner was about to be asked.

Worked lines with answers belong on `fromWrongAnswer`, where the learner has
already committed to an answer.

**The opening board now works a full solution, answer and all — and the
invariant still holds, because the problem is not one of theirs.**
`buildParallelMath` synthesises a problem of the same form with different
numbers. The learner sees the whole method; none of their own questions are
spent. See "The parallel maths example" below.

Where the line sits, so this is not re-litigated: the invariant is about a
**computed result** the learner is about to produce, not about vocabulary. A
photosynthesis lesson says "glucose" and one of its fill questions has "glucose"
as the answer — the lesson card and the key-terms card print it too. Teaching
the thing the day is about is the app, not a leak. What must never appear is a
question's stem next to its own answer, or the worked result of a problem in the
queue.

### 8. A question belongs to its subject, and must be framed as its subject

Two things used to drag questions out of their own subject:

- **The fill/bigequation/wordproblem injector re-cast on every subject.** Any
  fill question carrying a number and the words "how many" became a word
  problem, so a science fill about ATP and NADPH counts was served as one. Only
  `QUANTITATIVE_SUBJECTS` (math, economics) may be re-cast now — those are the
  only schemas that ask for these formats.
- **`renderWordProblem` hard-coded the heading "Real world math"**, on every
  subject that produced a word problem. `wordProblemHeading()` names the card
  after the resolved subject instead.

`app.html`'s prompt also carries a QUESTION TYPE LOCK: the per-subject tally
("3 MCQ, 2 True/False...") reads as a suggestion on its own, and the model would
reach for a word problem the moment the notes contained numbers.

### 9. Question badges are chosen in `renderQuestion`, from the card

Pass the card: `renderQuestion(card.q, !!card.isReview, card)`.

Badges used to be patched in afterwards by string-replacing `class="card-tag"` on
the rendered HTML — and `renderQuestion` has never emitted a `card-tag`, only a
`card-badge`. All three replacements silently matched nothing, so the
spaced-repeat, review and pre-test badges were invisible for as long as they
existed. `isReview` was also hard-coded to `false` at the call site.

Current states: plain practice, `isReview` → "Review Question" (amber header),
`isSpacedRepeat` → "Try again", `isRetest` → "You saw this in the pre-test"
(green `retest-header`).

---

## Diagrams

Two separate systems, often confused:

| | Where | Drawn by |
|---|---|---|
| `day.diagram` | the **lesson card**, above the stepped board | `generateDiagramSVG` → `curatedDiagramSVG`, else `SFDiagramKit` |
| the opening board | card 2 of the session | `SFWhiteboard.briefFor` → `SFBoard` scenes |

**Every lesson gets a diagram, built from that lesson.** `diagramForDay(day)`
is the single entry point for the lesson card, and it tries four sources in
order of how specific they are:

1. `day.diagram` — what the model chose deliberately
2. `day.visual` — the second spec the prompt asks for. Nothing read it before:
   its only consumer was the dormant `fromDay`, so a whole diagram spec was
   generated, validated in `app.html`, and thrown away on every day of every
   plan.
3. **the day's own structure** — `steps`, `concepts`, `keyTerms`, `pillars`,
   with the layout chosen from the day's own words (cycle / timeline / parts /
   hierarchy / flow / concept). This is the workhorse: it is drawn from *this*
   lesson's material, so two lessons never get the same picture.
   **Except (3a) where all it can build is a hub** - a web of three or four
   names round the topic, the weakest thing the kit draws. Then a curated
   picture the lesson's TITLE names wins, on the subjects the templates were
   drawn for (`DG_CURATED_SUBJECTS`): "Supply and demand" gets the graph,
   "Parts of a cell" the cell. Same for a named cycle that has a drawing (the
   water cycle, the rock cycle). Ordered steps are never overruled - a
   lesson's own steps are specific in a way stock art is not - and a history
   lesson called "The Market Revolution" never gets supply and demand.
4. the curated matcher, against the topic text

### Who owns the lesson card

`LESSON_CARD_STEPPED` (block 1, near `buildOpeningBoard`) — **`false`**.

Three things could replace that card, and all three did: `SFWhiteboard.fromDay`
(a stepped `SFBoard` scene, fires on the *first* view of a topic),
`whiteboard.js` (a stepped beat-by-beat board, fires always), and the static
card. The session already opens on two stepped boards — the main-ideas card and
the sideways worked example — so a third directly after them meant **three
stepped boards in a row before a single question**, and the third was the
weakest: `whiteboard.js`'s beats are generic kit strips, not the hand-drawn
picture the day actually has.

So the lesson card is the lesson: the picture, then the prose, the steps and
the concepts. Teaching by beats happens on the two cards before it. Set the
flag to `true` to hand the card back — both branches read it and nothing else
needs changing.

### The lesson card is PAGED — `.lp-*` and `sfLessonJump`

Being the lesson does not mean being a column. The card used to append every
block to one body — picture, prose, every step, every concept, every trap, the
case study — which came to **~2 200px on an ordinary algebra day**: half a
minute of scrolling before the first question. Nothing was wrong with any one
block; there were eight of them stacked.

It is now a **spread**: one part at a time, moving sideways, with a rail across
the top saying how many there are and where you are. The longest part of that
same day is **609px**. Deliberately *not* the whiteboard — same prose, same
cards, same picture, no SVG board and no beats. The motion is the only thing
borrowed: a 170ms slide out, the new part rising in on a staggered fade, and
the viewport's height animated between the two.

```
The idea | How it works | Core concepts | More concepts | Common traps | In the real world
```

- **The footer button turns the page.** On every part but the last it reads
  the *next* part's name and advances the pager; only on the last does it say
  "Got it" and leave the card. `sfLessonChrome()` rebinds it after
  `sc.innerHTML` is committed — `buildCard` still hardcodes `showNextCard()`,
  so every other card's footer is untouched.
- **A section longer than a screen becomes two short parts, evenly split.**
  `per` in `lpSection` is a ceiling, not a stride: five steps are 3+2, never
  4+1. A part carrying a single item is a page turn that buys nothing.
- **The rail label IS the section heading.** It was printed twice — once in
  the rail, again as the first line of the part. The label takes the part's
  own tone, which is the only reason a page of traps still reads amber.
- **One part means no pager at all.** A prose-only day renders exactly as it
  always did, with the ordinary footer.
- **A height of zero means nothing is being laid out** — background tab, or a
  `display:none` ancestor (the 10-minute recap overlay does this). Animating
  to it collapses the card to a line, so `sfLessonJump` hands the height
  straight back to `auto` instead.
- **`lpLive()`, not `sfLesson`, is the guard.** The whiteboard cards render
  through `SFWhiteboard`'s own `renderCard` branch, which returns *before*
  `renderCardInner` and so never clears `sfLesson`. "Is there a viewport in
  the document" is the honest test; without it the arrow keys stay bound to a
  lesson the learner walked past two cards ago.

**Three things compete for the lesson card, and all three must keep the
picture.** `SFWhiteboard.fromDay` (block 2's integration layer), `whiteboard.js`,
and the static card. Each replaced the card wholesale, so `diagramForDay` was
computed and discarded by whichever won. `fromDay` is the worst to lose it on:
`shouldTrigger` keys off `firstOpen`, so it fires on the **first** view of a
topic — exactly when the learner has never seen the thing before. There is a
test for all three paths.

**The lesson card keeps its picture even when `whiteboard.js` takes over.**
That branch wins on every subject — `Whiteboard.deriveBeats` returns beats for
all ten — so for a long time `diagramForDay` was called, returned a picture,
and had it dropped on the floor of every lesson ever rendered. The board's own
first beat draws a 558x68 strip from the kit, which is not the same thing and
is not what the hand-drawn templates are for. The diagram is now rendered
above the mount: look at the thing, then step through the explanation of it.

Before this, the lesson card tested `day.diagram.type !== 'none'` — and
`app.html` defaults that field to `'none'`. Any day where the model omitted the
field showed no diagram at all, and nothing reported it, because "no diagram"
looks exactly like "this topic did not need one".

On a hub layout (`concept`, `parts`) pass the topic as `center` and leave
`title` empty — passing both prints the topic twice, once above the drawing and
once inside it. The card captions the diagram underneath anyway.

### Two more label guards, both from looking at live output

- **Keep the whole WORD on the canvas, not just the anchor point.** `x` was
  clamped to 0..W, which lets a middle-anchored label hang half off the edge.
  Live output had "Lumen" and "Stroma" sliced down the middle by the left
  border. Width is estimated from the glyph count — there is no measuring
  context inside the kit — and the anchor decides which side needs the room.
- **Labels stay below the title band.** The kit draws its own caption at
  y=16; a model label at y=14 printed straight through it. Anything above
  y=30 is pushed down when a title is present.

### What generated art still is not

The exemplar took the light-reactions drawing from **0 paths** to **14 paths
and polys out of 32 shapes** — a real membrane, real pump arrows, an ATP
synthase built from triangles. It is a genuine schematic now rather than a
flowchart.

It is still **not textbook anatomical art**, and two runs suggest a shape
vocabulary plus one prompt will not get there reliably: complexes still come
out as circles with "PSII" in them, and composition is hit and miss. The 23
curated templates ARE that quality where they match.

There is a real tension here and it has not been settled: bespoke-but-schematic
(generated, always on topic) versus stock-but-beautiful (curated, only 23
topics). The order today is **model drawing → the day's own material →
curated last**, chosen deliberately — see "Who owns the lesson card". If the
pictures still disappoint, that ordering is the lever, not the prompt.

### The model copies the EXAMPLE, not the instructions

Asked for the light reactions, the lesson-entry art prompt returned circles
with "PSII", "PSI" and "ATP" written in them joined by arrows — a flowchart
with biology words, which the prompt forbids in so many words.

The cause was not the instructions. **`artPromptFor` had no example at all**,
and the only example in `app.html` was "layers of the atmosphere" drawn as
four rectangles. The model was being shown boxes and told not to draw boxes.

The lesson-entry art prompt carries **a leaf in cross-section** — a curved outline,
palisade columns, spongy cells, a vascular bundle, guard cells, every label
outside on a leader line. It was rendered and looked at before being pasted
in. Three checkable rules sit beside it:

- **At least 6 shapes must be `path` or `poly`.** A picture made only of
  rects, circles and text is a flowchart.
- **Never an acronym inside a circle.** That is a label pretending to be a
  drawing; draw the structure and put its name outside on a leader line.
- **Draw it the way a textbook would** — cross-section, cutaway or side
  view, real proportions.

If drawings go back to being boxes, check the example first. It is the part
the model actually obeys.

**The leaf itself was redrawn (Oct 2026).** The first one was a green slab
with three rods, three circles and labels well clear of what they named - and
since the model copies the example, that was the ceiling. The new one
(`.claude/skills/diagram/references/exemplar-leaf.json`, audited clean) has
the real layers in order - cuticle, a row of palisade cells drawn as ONE path
with a subpath per cell, spongy cells with air between them, a vein split into
xylem and phloem, a stoma between guard cells - with sunlight coming from a
sun ICON beside the leaf and CO2 in / O2 out at the stoma. Ten drawn parts.

**And a drawing that is still a flowchart is not shown** (`artWorthShowing`,
next to `requestLessonArt`). Fewer than 3 drawn parts (paths and polygons that
are not arrows; an icon counts half) and 2+ rects or circles = boxes with words
in them, and the lesson's own diagram - which draws that shape better, with a
picture per step - is shown instead. Judged when the drawing is USED, never
when stored: the spec stays in the plan, so the rule can change without asking
the model again.

**The DAY prompt in `app.html` still showed boxes until Sept 2026.** This file
said both prompts carried the leaf; only `artPromptFor` did. `app.html`'s
worked example was the atmosphere as four rectangles in four hues with a noun
in each, directly under "do not draw a box and write a noun in it" - which is
the whole explanation for "the plan-time drawing was boxes with nouns in them"
in Open items. It now carries the audited atmosphere drawing, generated from
`.claude/skills/diagram/references/exemplar-atmosphere.json`, and both prompts
now say it in numbers: **w at most 400, text size 11 or more.**

### The diagram kit's visual language, and the guards behind it

The kit (`SFDiagramKit`) used to hand out six hues in rotation (`PAL`), draw at
up to 620 units wide with 9-11pt type, and every curated template set its
annotations at 8px. Rendered on a phone, the smallest labels were 4.5-7px and
every flow chart was a rainbow. What replaced it:

- **One hue.** `pal(i, n)` is a tint ramp used only where items have an order;
  `pal()` one flat tint; `FOCAL` (solid `#3563e9`, white type) the one node a
  diagram is about; `OTHER` (slate) the second set of a compare or venn. No
  amber anywhere in the kit, so nothing it draws can put amber on a board.
- **`MAX_W = 400`**, node type 12, secondary 10.5, titles in DM Sans 650 (Instrument Serif until Dec 2026).
- **`legible(svg)` - the phone floor.** Raises any font-size that would land
  under 9px on a 375px phone, per SVG, from its own viewBox and max-width. Runs
  in `generateDiagramSVG` and on `diagramForDay`'s direct template path (which
  used to skip `polish()` too). `SFSceneKit` applies the same floor to model
  drawings. It only raises.
- **`uniqIds(svg)`.** Every marker id was fixed (`sfdkArrow`, `wvA`...), and
  `url(#id)` resolves to the first in the DOCUMENT - so a hidden first diagram
  took every later arrowhead with it. Ids are renamed per SVG at the exit.
- **No word on a picture is ever cut (Nov 2026, the owner: "make sure the
  words aren't cut off halfway ANYMORE").** The lesson card printed
  "American Revolution begins at Le…". Every layout now passes a line limit
  it can grow to (the box is as tall as its words), a word wider than the
  box is broken with a hyphen, and nothing chops a label by letter count
  first (the old 28 / 46 / 80-letter cuts are gone). `wrap()` still cuts
  with an ellipsis past `maxLines` - that is how `whole()` tells a layout
  (the ring, the flow across) to choose a roomier shape - so a new caller
  must give room for every word or test `whole()`. A long hub topic wraps
  narrower and taller, and the ring turns so no idea sits beside it. Same
  in block 2's walkthrough boards. `test_no_cut.js` renders every layout
  with long labels and fails on any "…", lost word or label touching the
  hub.
- **A step is made shorter at the source, not cut at the edge.** Steps arrive
  as sentences, and three layers each cut them - `dgLabels` at 38 chars,
  `fromSpec` at 44, then the node's own `wrap` - so a heart lesson's cycle
  read "The right ventricle pump…", "Oxygen-rich blood enters th…". Now
  `dgLabels` drops a leading article and a trailing ROUTE phrase ("through
  the veins", "via …") when a label runs past 34 chars - never the agent,
  the cause or a condition - and both caps are 80. Cycle nodes wrap to three
  lines like flow nodes, and a vertical flow **widens** (170 → up to 320)
  until every step fits whole. Five representative days went from 11 cut
  labels to 0. The audit still reports `dropped-words` when the route phrase
  goes; that one is deliberate.
- **A wrapped kit title gets 1.26em leading** (one line stays 1.12). At
  1.12 the two lines' boxes overlapped and failed `label-overlap`.
- **A caption is not printed twice.** Every titled kit layout, every hub and
  every drawing already prints its name inside the SVG, and the lesson card,
  `applyLessonArt`, `recallPanel` and block 2's lesson path all captioned it
  again underneath ("How blood moves" / "HOW BLOOD MOVES"). They all go
  through `diagramCaption(svg, caption)` now, which returns '' when the
  caption's words are already in the SVG's text. **And it is escaped with
  `escHtml`**: those captions went into `innerHTML` through `esc()`, which
  leaves `<` and `>` alone, so a model-written drawing title was live
  markup on the lesson card.
- **Rotated labels carry their own `transform`** (`T(..., {rotate:-90})`).
  Inside a rotated `<g>`, `polish()` read them as text at (0,0) and grew the
  viewBox 35 units left.
- Layout changes: `hierarchy` is a real pyramid; `parts` labels on leader
  lines instead of pills; `concept` a focal hub; `timeline` runs down the card
  with rows spaced by elapsed time (three or fewer short events still run
  across); `graph` places each label by testing positions against the sampled
  curve.

**Three curated templates were factually wrong**, and correct-looking: the atom
(2 protons, 8 electrons, shell 2 half-full beneath shell 3 - now carbon), the
brain (cerebellum under the FRONT of the brain - now a lateral view with it at
the back), and every plant-cell request (an animal cell captioned "no wall":
the type match passed only "cell" to the matcher, so the plant test never
fired - `curatedDiagramSVG(name, hint)` now takes variant words separately, and
`cellType` is honoured). Also redrawn: neuron, memory model (vertical),
photosynthesis labels, rock cycle (textured rocks), mitosis, water cycle (a
landscape), plate tectonics (subduction, or the Earth's layers when the lesson
is about the core), fractions, and the energy pyramid in one green.
The wave's amplitude sub-line is "rest to crest" (it mirrors "crest to
crest"), 16 units under its label: once `legible()` raised it to phone size,
"height above rest" touched the label and reached both trough curves, and its
one-line footnote ran past both ends of its pill - now two lines.

### Labels get a halo, because placement is what the model gets wrong

Two live runs produced good anatomy and bad label placement: "Stroma"
written across the thylakoid's own edge, "Chlorophyll" over a cluster of
circles, "ATP Synthase" in `fill:"paper"` inside a filled box — white text,
invisible. The prompt already demanded "at least 12 units clear, never on
top"; tightening it moved the problem rather than fixing it. Placing text
in a space it cannot measure is not something a language model is good at.

Two renderer guards, and they are worth more than any amount of prompt:

- **Every label is drawn with a paper-coloured stroke behind the glyphs**
  (`paint-order="stroke"`). It is what maps do with place names over
  terrain: the label stays readable over any fill, and it cannot make a
  well-placed label worse.
- **A near-white text fill is coerced to ink.** `paper`, `faint` and `rule`
  are invisible on this card and against the halo. The model asked for
  white text expecting a dark box; this palette has no dark fills.

### `sf-draw.js` — the drawing skill, and when it draws

One file knows how to ask the model for a picture: `SFDraw.lessonPrompt(day)`,
`SFDraw.momentPrompt(facts)`, `SFDraw.request(prompt, ms)` (resolves `{spec}`
or `{none}`, **rejects** on a failed call) and `SFDraw.looksDrawable(spec)`.
Both pages load it with `<script src="/sf-draw.js">` before their own script.
The prompts used to live inside `lesson.html`, so the plan page could not ask
for a picture without a second copy; both were moved **byte-identical**
(checked against the prompt captured off the wire before the move).

It draws at three moments, and each reads the one before's cache
(`day.generatedArt` - a spec, `null` for "nothing to draw", absent if never
asked or the call failed):

| When | Where | What |
|---|---|---|
| **while the plan is made** | `app.html`, `predrawFirstLesson` | day 1 only, capped at 25s, "Drawing a picture for your first lesson…" |
| **during a lesson** | `lesson.html`, `predrawNextDay` | the NEXT day, in the background, chained after today's picture settles - never two in flight |
| **when a lesson opens** | `lesson.html`, `requestLessonArt` | only if neither of the above got there |

So day 1 opens drawn, and every later day was drawn during the lesson before
it. Cost is unchanged - one call per day, just earlier - and plan creation is
one call longer, not fourteen.

**Rendering is not in `sf-draw.js`.** `SFSceneKit` in `lesson.html` stays the
security boundary and judges every spec when it is drawn; `looksDrawable` is
only a structural check for `app.html`, which has no renderer. If
`sf-draw.js` fails to load, every caller checks `window.SFDraw` and the lesson
keeps its locally built diagram - tested by aborting the file.

Adding a new "draw X on demand": write its prompt in `sf-draw.js` next to the
other two (copy the shape of `momentPrompt`, with an audited example), call
`SFDraw.request`, judge with `SFSceneKit.fromSpec`, cache `null` for `{none}`
and nothing on a rejection. The diagram skill has the checklist.

### The illustration is drawn WHEN THE LESSON IS OPENED

`requestLessonArt(day)` fires from `init()`, on the same `api/generate`
endpoint the question top-up already uses — no new backend, no new key.

Everything else about a day is generated days in advance. The picture used
to be too: the model named one of 23 stock templates or described a
box-and-arrow layout, and whatever it chose was frozen into localStorage.
A lesson on the light reactions got the same leaf as a lesson on C4
plants, because the leaf is the only leaf there is.

Three properties make a runtime call safe here, and all three must stay:

1. **It never blocks.** `diagramForDay` has already drawn something from
   the day's own material before this is asked for, so the card is whole on
   arrival. The drawing replaces it when it lands; if it never lands,
   nothing is missing. There is no spinner because there is nothing to wait
   for.
2. **`SFSceneKit` is the judge**, exactly as it is for a stored spec —
   fixed shape vocabulary, colours by name, coordinates clamped, path data
   grammar-checked. A hostile or malformed response returns null and the
   local diagram stays. Tested with `{"s":"script"}` and with `<script>` in
   a path.
3. **The answer is cached onto the day** (`day.generatedArt`, persisted into
   the plan). A revisit spends nothing. `null` is cached too — a lesson the
   model says has nothing drawable must not be asked about on every open.

`applyLessonArt` rewrites **both** the DOM node `#lesson-art` and
`sfLesson.panes[0].html`. Only the DOM and the drawing vanishes the moment
the learner turns to another part of the lesson and back.

Cost is one extra call per lesson, first visit only; the prompt is ~5,800
characters, measured off the wire.

### `SFSceneKit` — drawing anything, from a spec written with the lesson

The 23 curated templates are hand-drawn and keyword-matched, so they cover 23
topics. A lesson on a trebuchet, the layers of the atmosphere, a sarcomere or
the plot of *Macbeth* gets whichever generic box-and-arrow layout fits least
badly. `SFSceneKit` is the other half: a small drawing vocabulary the **model**
fills in at generation time.

```json
{"type":"drawing","title":"","w":440,"h":250,"shapes":[
  {"s":"rect","x":,"y":,"w":,"h":,"r":8,"fill":"blueFill","stroke":"blue"},
  {"s":"circle"|"ellipse"|"line"|"path"|"poly"|"text", ...},
  {"s":"icon","name":"sun","x":,"y":,"size":36,"color":"amber"}]}
```

`icon` is a ready-drawn object from `sf-icons.js`, for things AROUND the
subject - the sun over a leaf, a person at a lever - never instead of drawing
it. The guard is the same as everything else here: the name is checked
against the list (`^[a-z-]{2,24}$` and `SFIcons.has`), x/y/size are clamped,
the colour is a hue name resolved to that hue's ink and pale fill, and the
markup comes from our file - nothing the model wrote reaches the SVG but a
name. Tested with `<script>`, an `onload` smuggled into the name, `__proto__`,
`constructor` and `url(#evil)` as a colour.

**It is deliberately not raw SVG.** Raw SVG from a model is unbounded — script
elements, external references, arbitrary colour, text off the canvas — and none
of that is cheap to check. A fixed vocabulary is:

| Guard | What it stops |
|---|---|
| shape kinds are a whitelist | `<script>`, `<image href>`, `<foreignObject>` |
| colours are **names** from a palette | off-brand or invisible drawings, `url(#…)` |
| every number clamped to the canvas | shapes landing off-screen |
| path `d` grammar-checked (`M L H V Q C A Z` + numbers) | anything that is not a path |
| text escaped and length-capped | markup injected through a label |
| floor of 3 shapes and 1 label | a "drawing" nobody can read |

A spec that fails any of it returns **null** and the caller falls back exactly
as for any other missing diagram. `app.html` validates the same shape before
storing, so a rejected drawing never reaches localStorage — but **the renderer
is the security boundary**, because a plan can be loaded from storage that the
validator never saw. Both must stay.

A drawing **wins over the curated matcher**: a picture made for this lesson
beats a template matched on a keyword.

### Custom layouts

`SFDiagramKit.fromSpec` draws 11, from `{layout, title, items, ...}`:

| Layout | Needs | Falls back to |
|---|---|---|
| `flow` `cycle` `timeline` `hierarchy` | 2+ items | — |
| `parts` `concept` | items + `center` | — |
| `compare` | `left` + `right` | — |
| `graph` | `xLabel`, `yLabel`, `shape`, 1-3 items | always draws |
| `bars` | every item ending in a number | `flow` |
| `venn` | `left` + `right` (+ `shared`) | `compare` |
| `matrix` | exactly 4 items | `concept` |

The last four each **decline** when their data is missing rather than drawing an
empty frame — a bar chart with no numbers is not a bar chart. Keep that: a wrong
layout choice should cost a plainer diagram, never a broken one.

`venn` is model-driven only. `specFromDayStructure` will never pick it from a
flat list of labels, because deciding which side each item belongs on would
state something the notes never said.

Two ordering traps in `dgLayoutFor`, both already fixed, both easy to reintroduce:

- **`matrix` is tested before `graph`.** "two axes" matches both patterns, and
  while graph came first every two-by-two classification was drawn as a line
  chart.
- **`dgLabels` must not cut a trailing number.** It trims a label at its first
  clause, and cutting `"Nitrogen: 78"` at the colon threw the value away — which
  left `buildBars` with nothing to measure, so it declined and every chart came
  out as a row of plain boxes. It now only trims when the clause contains
  letters.

### `SFStepVisual` — a picture for ONE step

`diagramForDay` draws the lesson. `SFStepVisual.forStep(step, ctx)` draws a
single step of a worked example, so a four-step walkthrough gets four different
pictures rather than the same diagram four times.

Four parametric builders, chosen from what the step actually contains:

| Builder | When | Built from |
|---|---|---|
| `balance` | an equation, on a quantitative subject | the two sides, drawn as scales that stay level |
| `jumpLine` | one arithmetic move | the two numbers, as a jump along a line |
| `angleArc` | a named angle | its real measure |
| `inOut` | the step names what goes in and what comes out | the nouns either side of the verb |
| `areaModel` | a step about expanding `a(b + c)` | the bracket, as a partitioned rectangle |
| `trendGraph` | the step claims one quantity moves with another | both axis names, read out of the sentence |
| `bothSidesRule` | a rule naming an operation applied to both sides | the operation, arriving at both pans of a level beam |
| `progressStrip` | anything else | the real step labels, with this one lit |

All of them return null rather than draw an empty frame.

Two ordering rules inside the quantitative branch, both paid for:

- **`areaModel` is tried BEFORE `balance`, but only when the step's TITLE says
  it is expanding.** `2x + 10 = 18` splits into two sides perfectly well, so
  the balance answered first and the one step whose whole point is the
  distribution was drawn as a pair of pans — true, and silent about what just
  happened. Matching the *reason* text instead of the title was worse: a
  distribute problem mentions brackets on nearly every line ("until it is
  expanded", "inside the bracket is 9"), so three steps of five got the area
  model, including the two that want the balance.
- **The bracket comes from `ctx.prevLine` when the step's own line no longer
  has one.** An expand step prints the *result* of the expansion, so the
  bracket it is explaining is the row above.

`trendGraph` names both axes from the sentence — the driver after
*as/when/with*, and the quantity from the step's own title — and declines when
either is missing or the direction is ambiguous. An axis with a guessed name
states something the notes never said.

`bothSidesRule` draws its pans **empty**, and that is deliberate. "Subtract the
constant from both sides" is a rule about an equation nobody has written down
yet, so there is nothing to put in them; the picture asserts exactly what the
sentence asserts — same operation, both sides, balance kept — and nothing more.
Each operation carries its own preposition (`OP_WORD[...].say`), because
building the caption from the matched verb alone produced "Divide **from** both
sides".

### A model-authored picture per main idea

`forStep` prefers `step.visual` over everything it can infer, so the shortest
path to a real picture on every idea is to have the model write one with the
lesson. `app.html` asks for a `visual` on each concept and validates it.

Four things had to line up, and the middle two are the ones that silently
swallow it:

1. the prompt asks for it, and the **output schema string** shows it — a field
   named in the prompt but missing from the schema is never returned;
2. `pair()` in block 2 carries `v.visual` through — it used to flatten every
   item to `{a, b}`, one call before the only thing that reads it;
3. `itemsFromSteps` and `outlineFor` carry it onto the item;
4. the validator keeps only layouts the row can draw legibly — `flow`,
   `timeline`, `compare`, `parts`. `cycle`, `concept` and `hierarchy` are drawn
   tall, so the card's own guard would drop them anyway; rejecting them in
   `app.html` makes that explicit instead of silent, and the prompt says so.

**The 21 curated templates are deliberately NOT in this chain.** Their patterns
are written to match a whole day's topic string, so against one sentence they
fire on a stray word: "it excites electrons and starts the chain" matched the
atom template, and a step about chlorophyll absorbing light was illustrated with
a Bohr model of carbon. It read as a plausible science picture, which is exactly
what made it wrong. They are also drawn 420 units wide with 8px labels, and the
panel slot is half that. They still reach the learner on the lesson card, via
`diagramForDay` — which is where a topic-level drawing belongs.

Two traps already fixed in these builders:

- **`angleArc` fits its viewBox to the geometry**, rather than shrinking the ray
  to fit a fixed frame. The fixed-frame version squeezed an obtuse angle's
  second ray to a stub and pushed its label off the left edge, where it was
  simply invisible — the picture still drew, it was just missing a label.
- **`jumpLine`'s arrowhead follows the curve's tangent** (`P1 - C` on a
  quadratic), and its control point is solved from the peak height wanted
  (`cy = 2*peak - AX`), not eyeballed. Same family as the wave-crest bug below.

`ecosystem` is **an energy pyramid with the creatures in it** — hawk, fox,
rabbit, grass — not four stacked boxes. The shape is the lesson: each level is
narrower because only about a tenth of the energy is passed on, and equal-width
rectangles say the opposite. Every role label is anchored to **its own level's**
edge; one right-hand column printed "secondary consumer" across the pyramid,
because the column has to clear the widest level, not the narrowest.

`curatedDiagramSVG` holds 24 hand-drawn templates (the 24th, `coordinate-plane`, Nov 2026: a grid with both axes, the origin and the point (3, 2) reached across then up - the lesson "The Coordinate Plane" used to get a hub with an AIRPLANE icon, because the bare word "plane" matched one; it no longer names any icon, and `test_icons.js` covers both): brain, neuron, atom,
**cell**, supply-demand, dna, ecosystem, water-cycle, mitosis, memory-model,
plate-tectonics, photosynthesis, forces, wave, circuit, number-line, fractions,
place-value, area-model, triangle, states-of-matter, solar-system,
rock-cycle.

`cell` draws an animal cell, or a plant one when the text mentions plant /
wall / vacuole / chloroplast. `app.html` had offered `{"type":"cell",...}` for
a long time with nothing to draw it: a cell spec carries no `items`, so
`specFromDayVisual` returned null and the curated matcher had no branch to
catch it.

`photosynthesis` is **an actual leaf** — blade, midrib, veins, stem, roots,
with light, CO2 and water going in and oxygen and glucose coming out, and a
zoomed callout on one chloroplast. It was a green ellipse with the word
"Chloroplast" printed in it: a box-and-arrow diagram wearing a leaf's colour.
The blade is two quadratics mirrored about the midrib (control points at 2x
the wanted bulge, since a quadratic only reaches half way to its control), and
every arrow is anchored to a **computed** point on that curve rather than
eyeballed — the first draft had light rays and gas arrows terminating inside
the blade.

**Three rules:**

0. **The `type` is matched BEFORE the `label`.** `generateDiagramSVG` builds
   its `desc` label-first (that string also names the diagram in a `polish`
   warning), and it used to hand *that* to the curated matcher — so the
   CAPTION was searched and the template NAME ignored. `app.html` asks the
   model for exactly `{"type":"water-cycle","label":"short caption"}`, so
   `{type:'photosynthesis', label:'Inside a leaf'}` searched for "Inside a
   leaf", matched nothing, fell through `fromSpec` (no items) and `forTopic`
   (no keywords), and returned **null**. The same spec without a label drew
   perfectly. Every curated template was reachable only when the model's
   caption happened to repeat that template's own keywords. A `custom` spec
   still bypasses the matcher entirely, or a flow titled "cell phone adoption"
   gets answered with a biology cell.
1. **Names are matched with hyphens flattened to spaces.** The prompt asks for
   templates by hyphenated name (`water-cycle`), every pattern is written with
   spaces (`water cycle`), and without the normalisation at the top of
   `curatedDiagramSVG` the documented name matches nothing and silently falls
   through to a generic auto-diagram. `water-cycle` and `plate-tectonics` failed
   this way for a long time — invisibly, because the fallback always draws
   *something*.
2. **Every name in `app.html`'s template list must exist in
   `curatedDiagramSVG`.** Listing one that does not is not an error; it just
   quietly loses the picture.

When adding a template, check the geometry by rendering it, not by reading the
path data. On a quadratic `Q(p0, c, p1)` the curve peaks at
`0.25*p0y + 0.5*cy + 0.25*p1y`, not at the control point — the wave template's
crest and trough markers were first placed on the zero crossings because of
exactly this.

## The whiteboard (`window.SFWhiteboard`, script block 2)

Three entry points:

| Entry | Function | Status |
|---|---|---|
| Opening board (after the lesson) | **`workedInstanceFor(day, subject)`** → `sfwb-brief` card. A real example or nothing; `briefFor` is no longer what the opening calls | Active |
| Lesson-card replacement | `fromDay(day)` | **Gated off** by `LESSON_CARD_STEPPED`. It was never actually dormant — it builds from `day.steps` and fired on the first view of every topic, which is where the lesson card kept losing its diagram. |
| Wrong-answer walkthrough | `fromWrongAnswer(q, day)` | Active |

12 scenes: `hero`, `brief`, `map`, `chart`, `pyramid`, `steps`, `cycle`,
`compare`, `timeline`, `parts`, **`worked`**, **`ideas`**.

`equation` is **gone** — deleted, not parked. It drew the numbered column
running down the card, and leaving it in place "in case" was wrong twice over:
`briefFor`'s maths branch and `autoScene` could both still route into it, so
the card the sideways board replaced was still reachable. `equation`, `math`
and `formula` now alias to `worked`.

`briefFor` picks a scene by subject and topic keywords. Two things are required
for a scene to build: the right `type` **and** the data that scene reads. Setting
the type alone is not enough — `Scene.map` with no places fails, `autoScene`
substitutes, and you get the generic card back. Always populate `items` plus the
scene-specific field (`places`, `lines`, `center`).

`Scene.map` needs real geographic names — it does a gazetteer coordinate lookup
and returns null if under ~60% resolve. That's correct; the fallback handles it.

**Critical:** the card handler skips to the next card when `render()` returns
falsy. A scene that builds but returns false shows the learner *nothing*, with no
error. Always verify `render()` returns true, not just that `build()` works.

### The opening, and what it stopped saying three times

```
welcome  ->  lesson  ->  flashcards  ->  sfwb-brief  ->  practice
(topic)      (teach)     (words+traps)   (maths only)
```

**UPDATE, later the same day: the worked-example card is gone from maths too**,
and so are the "See the diagram" buttons (the one before an answer on a
question card, and the toggle under a board). `buildOpeningBoard` always
returns nothing, `sfRecallAttach` and `sfRecallBoard` add no button, and no
subject is asked for a `workedExample`. The code is left in place, unreached.
The picture still opens by itself after a wrong answer ("Look at it again").
What follows is the earlier state, kept for the reasoning.

**The worked-example card was MATHS ONLY (Oct 2026, the owner's call).** On
every other subject it walked one "real instance" of the topic and the owner
saw it ("Ribosomes on rough ER synthesize the protein" behind a "Why does
this work?" button) and said it was not helping anyone learn the topic.
`buildOpeningBoard` returns nothing unless `resolveSubjectType` says `math`,
and `app.html` no longer asks any other subject's day for a `workedExample`
(rule 4d and its schema line are maths-only), which also shortens the day's
output. Maths keeps it: working a problem step by step is the method, and the
parallel example is not one of the learner's questions (invariant 7). A
stored non-maths plan that still carries `workedExample` simply never shows it.

It used to be `welcome -> sfwb-outline -> sfwb-brief -> lesson -> terms`,
and it was **fourteen screens before the first question** with the same
material on three of them. `outlineFor` built a numbered list from
`day.steps`; `briefFor` fell through to `procedureWorked`, which builds
from `day.steps`; and the lesson card's "How it works" part prints
`day.steps`. On the photosynthesis day a learner met "Chlorophyll in the
thylakoid absorbs photons" three times before answering anything.

The second board was worse than redundant. Re-plated as a solution, its
header read **"HOW IT WORKS" over an empty problem line** — `spec.problem`
is `''` on any day with no `workedExample` — and each panel blew one
sentence up to headline size and asked "Why does this work?" about a fact.
It called itself a worked example on nine subjects where no example was
being worked.

What changed:

- **`sfwb-outline` is gone.** `Scene.ideas` and `outlineFor` are still
  there and still work; nothing queues them. The steps live once, on the
  lesson card.
- **The opening board is `workedInstanceFor`, not `briefFor`.** It returns
  a board ONLY for `day.workedExample` or the synthesised parallel maths
  problem — `opts.instanceOnly` refuses `procedureWorked` and
  `conceptWorked`. A day with no real example gets **no board**, which is
  the honest outcome: a walkthrough with nothing to walk through is not
  worth a screen. `briefFor` keeps its old fall-through behaviour for any
  other caller; it is simply not what the opening asks.
- **The board moved to AFTER the lesson.** An example comes after the
  thing it is an example of.
- **The key-terms card and the lesson's "Common traps" part became one
  deck of flashcards.** See below.

### The lesson's picture comes back during practice — `sfRecallAttach`

The lesson card's picture used to appear once, before any question, and never
again. Now `recallFor(card)` compares a practice question's words with the
picture's own labels (`lessonPicture()`: the entry illustration if it landed,
else `diagramForDay`, the same precedence as the lesson card):

- **Relevant or absent.** One shared term of 6+ letters, or two shorter ones,
  or there is no control at all. A button that shows up on unrelated
  questions teaches the learner to ignore it.
- **Before answering, never the answer (invariant 7).** "See the diagram" is
  withheld when the ANSWER's words are on the drawing - a cell diagram labelled
  "mitochondrion" beside "the powerhouse of the cell is the ___" is the answer
  next to its stem. For sequence, classify, match, errorspot, tracetable and
  sentence cards the whole structure is the answer, so any overlap withholds
  it; true/false never gets it (the picture confirms or refutes the claim);
  pre-test cards never do.
- **After a wrong answer, it opens by itself ONCE a session** under the
  explanation, headed "Look at it again", and only when the picture budget
  picks it (see "The picture budget"). It used to open on every miss it was
  relevant to, so the same lesson drawing sat under question after question. `sfRecallOnMiss()` is called from `handleResult` AND
  `recordMiss`, so the six self-grading cards get it too. Correct answers do
  nothing. The answer's words count here, under the **same** one-strong-or-
  two-short rule, counted once across stem and answer. It used to be any ONE
  answer word, so "blood" in *to stop blood flowing backwards* opened the
  heart's four-chamber cycle under a question about vein valves.
- The panel keeps a light ground in dark mode: every diagram is drawn in ink
  for paper.

**Every place a drawing sits keeps a paper ground in dark mode** - the recall
and moment panels, the walkthrough's figure, and (since Oct 2026) the lesson
card's `#lesson-art` frame and the labelling card's `.ld-fig`. Those two were
`var(--soft)` and `#1e2336`, both near-black in dark mode, so a drawing's
title and its thin black lines (a vein's walls) vanished into the card. Use a
fixed colour (`#f4f6fb`), never a theme token: the tokens are what flip.
Anything drawn on top of a picture - the "Draw it again" chip, the caption -
takes fixed colours for the same reason.

Tested on a real page load with a seeded cell day: the ribosome question got
the button, the three questions whose answers are labels did not, true/false
did not, an unrelated question got nothing before or after a miss, a wrong
answer opened the panel, a correct one did not, and a sequence miss through
`recordMiss` opened it.

**It is on the whiteboard cards too** (`sfRecallBoard`, called from block 2's
`renderCard` after the board mounts - those cards never reach
`renderCardInner`). Under the worked-example board (`sfwb-brief`) it is a
"See the diagram" toggle: the same picture the lesson card just showed, so
nothing new is revealed. Under a wrong-answer walkthrough (`sfwb-explain`) it
opens by itself when it covers the missed question, which the explain card now
carries as `missedQ` - NOT `q`, because a card with `.q` is counted as a
question elsewhere.

### A labelling card built from the lesson's own picture — `lessonLabelQuestion`

`buildQueue` queues one placeholder `{type:'labeldiagram', lessonLabel:true}`
late in the practice run, unless the day is maths (invariant 1) or already
brought its own labelling question. The question is built **when the card is
reached**, not at queue time: the entry illustration can land after
`buildQueue`, and the card must label the picture the learner actually saw.

- Part NAMES are lifted off the SVG and a numbered pin goes exactly where each
  name was, so every leader line now runs from a pin to its part. Sub-lines
  ("hearing, memory") stay - recall with a reason to reason from.
- Names are bold text, 3-28 chars, not the title/caption, not rotated, not
  serif, no numbers or equations; up to 5; pins closer than 24x22 units drop
  the later one; fewer than 3 names and the card skips itself.
- **Kit layouts are refused** (`id="sfdkArrow` in the SVG): on a concept web or
  a flow, where a label sits is not knowledge, so a pin there cannot be graded
  honestly. Drawings and hand-drawn templates only - position IS anatomy.
- Distractors come from `day.keyTerms`, compared on `recallWords` keys so
  "Ribosome" is never offered beside the answer "ribosomes".
- `renderLabelDiagram` takes `q.svg` (pre-built) as well as `q.drawing`.

Tested on a real page load (cell day): five organelle pins over the lesson's
own cell, graded 4/5 with the wrong pin corrected in place; the atmosphere
exemplar labels its four layers + ozone; a concept web is refused; across all
10 subjects 0 dropped, 0 duplicated, opening unchanged, maths gets no card and
still 18 bigequation / 1 wordproblem.

### Drawn on the spot, for the question just answered — `requestMomentArt`

**OFF since Oct 2026 (the owner: "just get rid of that drawing, it just keeps
popping up").** `MOMENT_ON = false` beside `momentCanDraw` turns off every
place below - the automatic drawing after a miss, "Draw it for me", the
walkthrough's and the results screen's - and no drawing call is made. The code
is kept; flip that one line to bring it back. What follows describes it as it
was.

The lesson draws one picture a day. A learner who has just missed a question
needs a different one: the ONE thing this answer is about, drawn big, with
that thing in blue. After a miss the card offers **Draw it for me**; a tap
asks the model for exactly that picture, and it lands in a panel headed
"Drawn for this question".

```
miss -> [Draw it for me] -tap-> sketching placeholder -> drawing | "no picture" | "Couldn't draw it" + Try again
```

Where it is offered, and where it is not:

- **Question cards, after a miss** — `sfMomentOnMiss`, called from
  `handleResult` and `recordMiss` right after `sfRecallOnMiss`, so it sits
  under "Look at it again" when that shows.
- **The walkthrough** — the picture is walked through ON the walkthrough
  card (`sfwb-picwalk`, see "The walkthrough of a picture"). The old board
  (`sfwb-explain`) keeps `sfMomentBoard` only when no lesson picture is
  under it: one picture per card. Offered after a correct answer too: the
  learner asked for the walkthrough, and has already answered.
- **The results screen** — each "What to study more" item carries a slot
  (`momentSlotHtml`). A picture drawn during the session arrives **folded**
  ("See the picture you asked for") so the list stays a list; one asked for
  right there opens.
- **Never before an answer** (invariant 7). The prompt carries the right
  answer — a picture that shows why an answer is right has to know it — so
  the picture IS the answer. The spaced-repeat retry of the same question
  shows nothing until it is answered, then the cached picture at once.
- **Never on the pre-test.** Three quick questions before any teaching, with
  the lesson one card away; the retest later is where a miss offers it.
- **Never on** `write`, `bigequation` (the walkthrough's balance does that),
  `sentence`, `labeldiagram`, `graph`, `tracetable`, `match`, `matchpairs`,
  `readingset` — `MOMENT_NEVER`. Everything else is offered, maths word
  problems included.
- **Drawn on the spot, without a tap, when the picture budget picks it**, up
  to `MOMENT_AUTO_MAX` (10) calls a session - a cost ceiling; the budget is
  what sets how often. The call starts the instant the answer is marked
  wrong, so the picture usually lands while the explanation is being read.
  Past either limit the button is still there. An automatic drawing that comes
  back "nothing to draw" shows nothing (`data-auto`), and one that fails just
  offers the button - the learner did not ask, so nothing apologises.

How it works — built from the lesson art's parts, not beside them:

- **Its own prompt**, `momentPromptFor`: lesson, subject, the question, the
  right answer, what they answered, the explanation. ~5.3k chars. It shares
  the shape vocabulary with `artPromptFor` through **`SCENE_SHAPES_DOC`** —
  one copy, because a shape the model is shown and the kit does not know is
  silently dropped. The lesson prompt was checked byte-identical after that
  refactor.
- **The blue part is the answer.** The one rule this prompt adds: draw the
  part the answer is about in blue with a bold `blueInk` label, everything
  else neutral or its meaningful colour. The palette offered leaves amber
  out, since the picture also appears under the whiteboard.
- **Its example is a lever** — "why does a small push lift a big rock", the
  long arm in blue. Rendered, audited clean (21 shapes, every one a path or a
  poly) and looked at before it was pasted in. Not a leaf, deliberately: the
  lesson prompt already shows a leaf, and the habit to copy here is the one
  blue part, not the botany.
- **`SFSceneKit` is the judge**, as for every model drawing; `uniqIds` runs
  on the result, because every scene names its arrowhead `skArrow`.
- **Cached on the day** in `day.visuals[key]`, keyed on the question AND its
  answer (`momentKey`), persisted into the saved plan, last 16 kept. `null`
  is cached for a "none" or a refused drawing. A **failed call is not** —
  no reply, an error payload, prose with no JSON, or slower than
  `MOMENT_TIMEOUT_MS` (40s) — and offers Try again. A late reply after the
  timeout is ignored, not painted.
- **Every host of a key repaints together** (`paintMoment`), so a picture
  requested on the card and still drawing when the learner opens the
  walkthrough lands in both.
- The panel says **"Sketched by AI for this question — if it disagrees with
  your notes, trust your notes."** Three curated templates in this file were
  plausible and wrong; a drawing made in ten seconds can be too.
- The wait is a **pencil line drawn and undrawn on dotted paper**, in the
  drawing's own proportions so nothing jumps when it lands; static under
  `prefers-reduced-motion`.

Tested on real page loads with `api/generate` mocked (there is no API key in
the cloud environment and the live site is not reachable from it): no offer
before answering or on the pre-test; one call per tap even when tapped twice;
the prompt carries the answer and what they answered; cached on the day and
in the saved plan; the board and the results screen reuse it with no second
call; network failure, a 502, prose, a timeout with a late reply, and a
hostile spec (`script` shape, markup in the title and a label, an `onload`
smuggled into path data, `url(#evil)` as a colour) all end safely; a sequence
miss through `recordMiss` offers it; a full wrong-answer walk of science,
maths, history and language sessions throws nothing and offers it on no
excluded card. **What has NOT been seen is a real model's drawing** — see
Open items.

### The picture budget — `picChoice`, `PIC_SHARE`, `PIC_GAP`

A struggling learner who missed everything got a picture on **44%** of
question cards, and the SAME picture over and over: the lesson's drawing under
every question it touched, and each question's own drawing again on its
retry, its retest and every later repeat - cached, so identical each time.
The user's words: "not every question is a drawing, maybe 20-30 percent".

- **At most `PIC_SHARE` (25%) of question cards carry a picture**, and never
  two within `PIC_GAP` (3) cards. Pre-test and teach-it-back cards are not
  counted. The labelling card IS a picture and spends from the same budget.
- **Each picture shows itself once a session** - the lesson's picture once,
  each question's drawing once. After that it is a chip, "See the picture
  again" (`data-hold` on the moment host), never pushed.
- **One picture per card.** The question's own drawing wins; the lesson's
  picture stands in only when no drawing is coming.
- An automatic drawing that comes back with nothing is refunded
  (`picRefund`) - it showed nothing.
- Buttons are not pictures: "See the diagram" before answering and "Draw it
  for me" after a miss are unaffected.
- **The labelling card is never re-asked** as a spaced-repeat retry (its
  wrong pins were already corrected in place, so the retry asked for what
  had just been shown), and one built from the lesson's picture is not saved
  for next-day review.

Measured with a 16-question science day, every answer wrong: **24% of
question cards with a picture, 0 repeated** (was 44%, with the same drawings
five times each). The session order is shuffled per run, so the census reads
24% or 27% depending on it - under a seeded `Math.random` two versions match
card for card; compare that way before calling a change.
`sfRecallOnMiss` and `sfMomentOnMiss` both ask `picChoice()`, decided once per showing of a card; `picCount` runs from
`sfRecallAttach` on every render.

### The guided walkthrough — `sf-guide.js` (Oct 2026, branch `guided-walkthrough`)

The owner's ask: the Walkthrough button should open a walkthrough "custom-tailored
to the question that was just asked", animated with the `apple-design` skill. It
replaced the passive worked-example card they had removed ("it isn't helping them
learn the topic").

- **Both walkthroughs stay (the owner's call, after seeing both).** A question
  with a picture (`sfPicWalkFor`) keeps the picture walk on its main button
  ("Show walkthrough" opens `sfwb-picwalk`, the version the owner liked) and
  gets a second button, **"Work it out step by step"** (`.sfwb-guide`,
  `sfwbExplain(..., 'guide')`), for the guided sheet. Without a picture there
  is one button and it opens the guided sheet. `SFGuide.can(q)` decides
  whether the second button is offered.
- **The guided steps open a sheet**, not a queued card. `sfwbExplain(explanation,
  wasCorrect, btn)` (block 2) calls `SFGuide.open`; if that declines or its call
  fails, the old walkthroughs (`sfwb-picwalk`, `sfwb-explain`) run as before -
  they are the fallback, never lost. Declined: `write` (no answer to walk to) and
  `labeldiagram` (its pin-by-pin walk is on the picture).
- **One call per question** (`api/generate`, ~1.5-2k chars, 4-7s measured live),
  cached on `day.guides` (last 16) and in the saved plan; a reopen costs nothing.
  The prompt carries the question, the right answer, what the learner answered
  (`wrongItems`), the explanation and the grade; one step must meet the
  learner's own slip. Steps: 3-4 (maths 3-5), three options each.
- **Each option carries its own note** (`{text, right, note}`). The first shape
  was a parallel `wrong` array, and a real reply put its `""` LAST instead of
  beside the right answer, so every "why not" sat one option off. `clean()`
  still realigns that older shape. A reply with no usable steps is a failure
  (offers "Show the quick walkthrough" / "Try again"), never cached.
- **The cell map** only on a cell lesson (`isCellTopic`, never maths), and only
  when 3+ distinct parts are named: a walk that names two (what mitochondria do,
  then the Golgi) is not a journey, and a real reply tagged exactly that. The
  prompt asks for `place` only where the moving thing IS. Labels only for the
  parts this walk visits, outside the cell, 15.5 units (~10px on a phone).
  The map is sticky at the top of the sheet; `seat()` puts each new question
  just under it.
- **Motion** (apple-design): the sheet rises from the bottom on a critically
  damped spring (JS, so it can be caught mid-flight), the page behind scales to
  .965 and dims; drag the blue head 1:1 with rubber-band upward, and release
  projects the flick (`project`, d=0.998) - past 35% closes at the finger's
  velocity, else springs home (damping .8 only after a flick). Same path out.
  Options rise staggered, a right pick pops, draws a tick, sparks and lights the
  rail; a wrong one shakes and draws a cross. The protein eases along the route,
  rings each part it reaches, rides a vesicle to the membrane and spills out.
  Reduced motion: cross-fades only. Reduced transparency: no backdrop blur.
- **Timers back up every frame-driven step** (close 900ms, travel 2.2s): a
  background tab runs no frames, and the sheet used to stay up after Escape.
- **Keys belong to the sheet while it is up** (window capture, before
  `handleEnterKey`): Escape closes, 1-4 / A-D pick, Enter never advances the
  session behind, Tab is trapped. Focus returns to the Walkthrough button.
- Layer 10000/10001 (the chat button is 300). Never scored: no correctCount,
  SM-2 or answer-log writes. All model text through `esc()`.
- **`window.SF_GUIDE_OFF = true` turns it off.** `test_moment.js`,
  `walk_pic.js`, `walk_model.js` and `test_visuals.js` set it, because they test
  the old walkthroughs, which are still the fallback.
- **Not covered by the morning suite yet** - checked by hand on real page loads
  (mocked and with three live replies: a journey, a lookup, a maths problem)
  at 1024 and 375px, light and dark. A `test_guide.js` is the next thing to write.

### The walkthrough of a picture — `sfPicWalkFor`, `sfPicWalkRender`

The walkthrough used to be a whiteboard of text rows sized for all of them
and showing one - a single line over a screen of empty card - with the
drawing (sometimes two) hung underneath the Next arrow, where nothing on the
board referred to it. Now, for any question with a picture, `sfwbExplain`
queues a `sfwb-picwalk` card instead:

- **The picture on top, the steps under it, one tap each** (`#btn-next`, so
  Enter works). Past steps stay, dimmed; later ones are not shown.
- **Each step lights up the labels it names** and dims the rest. The step
  "In the picture" lights the blue part - the moment prompt draws the answer
  in blue.
- **The labelling card walks pin by pin**, "Part 2: To heart - you chose
  Atrium." A pin from the lesson's picture turns back into the lesson's own
  label at its step (`pins[].orig`), so by the last step the drawing is
  exactly as the lesson showed it. A model-authored card's names are placed
  beside their pins, in the least crowded of four spots, clear of the
  drawing's own words.
- The picture is the question's drawing (made or on its way), else the
  lesson's when it covers the question, else "Draw it for me" in its place.
- **Worked calculations keep the sideways board** - the balance is their
  picture. A format with nothing to picture (match, matchpairs, sentence,
  trace table) gets the same step walk with no picture (`kind:'text'`), and
  every walk carries a "The answer" step (`correctAnswerText`) - the sentence
  walkthrough used to go "What was asked", "Why" and never say the sentence.
- **"In the picture" names the blue part** in the drawing's own words
  ("Find "Valve" in the picture"), read off the SVG at paint time.
- The walkthrough now reads the question from `currentCard.q` first. The
  labelling card builds its question after `currentQuestion` is set, so its
  walkthrough was explaining the PREVIOUS question.

### The labelling card draws its picture on the spot — `labelCanWait`

Labelling is the session's one visual QUESTION, and it is built from the
lesson's own drawing. It used to skip itself whenever that drawing was not
there yet - still on its way, or its call had failed - so the research-backed
visual question often never appeared. Now, when the card is reached:

| The drawing is… | The card |
|---|---|
| there, with 3+ labels | builds at once (the usual case: drawn at plan time or the day before) |
| still being drawn | shows a sketching placeholder and builds itself when it lands (`sfLabelWaitCheck`, called when `requestLessonArt` settles) |
| never asked for / call failed | asks again **right then**, and waits |
| "nothing to draw" (`null` cached), or `sf-draw.js` missing | skips - nothing to label is the honest outcome |
| not there after `LABEL_WAIT_MS` (30s) | moves on by itself; Skip works at any time |

### Every model drawing is cleaned before it is shown — `drawSpec`

`drawSpec(spec)` is `SFSceneKit.fromSpec` then `SFDiagramKit.polish`: labels
that landed on each other are pulled apart and the viewBox is widened for any
word still off an edge. Used wherever a model drawing is displayed (lesson
card, `applyLessonArt`, `lessonPicture`, the moment panel). NOT on the
model's own `labeldiagram` questions - their pins are the model's
coordinates. Tested on a volcano with "Magma rises" printed over "Conduit":
`label-overlap` fail before, gone after.

### Pictures draw themselves — `SFDrawOn` (block 1, right after `drawSpec`)

A picture used to arrive whole, in one fade. Now the first time it is shown
it is drawn the way a teacher draws on a board, in about two seconds:

1. the title is written first (left to right, `sfdWrite` - a `clip-path`
   inset sweep);
2. each shape is traced along its own length (`sfdTrace`, stroke-dash) and
   its colour washes in behind the line (`sfdWash`, fill-opacity). Words
   wholly inside a modest closed shape are written as soon as that shape is
   drawn, so a chart builds box by box;
3. **an arrow that leaves a box is drawn right after that box** - box, arrow,
   box, arrow. The kit writes every connector before every node, and drawn
   in document order a cycle was four arrows joining nothing. An arrow that
   starts in the open (blood moving up a vein, light on a leaf) is movement
   and comes after the structure. Its arrowhead lands when the line arrives;
4. labels outside the drawing are written last, each after its leader line
   has been drawn out to it;
5. a labelling card's pins pop in, 1, 2, 3 (`sfdPin`);
6. then every arrow sends a spark along itself twice (`sfdFlow`): a glow of
   its own colour with a white core, on clones that remove themselves. The
   glow alone was invisible on a red arrow in a red-tinted vein.

**A pen rides each long line while it is drawn** (`nib`): a bead of ink on
the tip, moved by the Web Animations API with the trace's own easing over
keyframes evenly spaced along the path, so it stays on the tip. Our own
element beside the line, never the line; the 14 longest lines get one, so a
busy drawing does not get thirty. It is what makes a line read as being DRAWN
rather than uncovered.

Three more, added after the first round was looked at:

- **"Draw it for me" draws the answer last.** In a moment picture the blue
  part IS the answer (`momentPrompt`'s one rule), so `opts.answer` holds every
  blue part (`BLUE`: computed blue / blueFill / blueInk) to the end of the
  shape run, writes its label as the last word, then rings it once
  (`sfdHalo`, a blue clone behind it that widens and fades) before the
  sparks. **The ring's fill-mode is `forwards`, not `both`**: `both` held its
  first, brightest keyframe through the delay, and the answer sat outlined in
  blue from the moment the picture appeared. Seen in a frame capture, not by
  any assertion - there is one now.
- **The worked example's step pictures draw themselves** as their panel
  arrives (`SFDrawOn.drawStep`, called from `Scene.worked`'s `onPaint`),
  once per picture, quicker (speed 1.4, 0.18s in so the slide lands first). A
  withheld closing line keeps its picture back too and draws on the tap. The
  board paints panel 1 BEFORE it is mounted, so `drawStep` waits a frame at a
  time until the picture is laid out - marking it done on that first paint is
  how panel 1 never drew.
- **"Draw it again"** (`.sfd-replay`): a quiet round chip, offered once the
  drawing - sparks included - has stopped, and on every later showing. In the
  lesson picture's corner; in a moment panel's header row instead, because
  those drawings use their corners. Not under reduced motion.

`PICTURE_SEL` matches **direct children only** (`#lesson-art > svg`): the
chip's own icon is an `<svg>` inside the same container.

Measured with the CPU throttled 6x: frames hold 17ms (60fps) through the
drawing, none over 50ms; opening the card costs ~35ms more than without it
(three runs each; `play()`'s own measuring is 9ms for a 31-part drawing).

Where: anything in `#lesson-art`, `.sf-moment-art`, `.sf-recall`, `.pw-art`,
`.ld-fig` (`PICTURE_SEL`), caught by ONE MutationObserver on `document.body`
- no renderer was changed. Its callback is a microtask, so it runs before the
paint: nothing flashes up whole and then vanishes to be drawn.

Rules that keep it out of the way, all tested (`test_drawon.js`):

- **Once per picture per session.** When the lesson's picture comes back
  under a question it is simply there. The key is the viewBox, the part count
  and the words - NOT the markup, because `uniqIds` renames every id each
  time a picture is shown.
- **Only when it can be seen.** Below the fold it is held (`.sfd-hold`,
  opacity 0) until an IntersectionObserver sees it, and released after 15s
  regardless; in a closed fold it is shown still. `prefers-reduced-motion`:
  nothing moves, nothing waits.
- **It never touches the SVG string**, only the live DOM, so the diagram
  baseline, the audit and the labelling card (which lifts names out of the
  markup) see exactly what they saw before. **And it hands the DOM back
  byte-identical** when the drawing ends - asserted with `outerHTML`.
- **Fill-mode `backwards` only, and no `to` keyframe on opacity.** A part is
  hidden until its turn and is exactly the renderer's afterwards, and the
  implicit end keyframe animates TO whatever the element already is - so the
  walkthrough's dimming, a pin's `is-dim` and a label's own opacity still
  work during and after. `both` would freeze the end value over all of them.
- **No `transform` in any keyframe except the pin's** (a `<g>` the pin code
  owns): a CSS transform replaces a rotated label's `transform` attribute
  for as long as it runs.
- **Arrowheads are hidden with inline `marker-*: none`**, never by removing
  the attribute: re-adding an attribute moves it to the end of the list and
  the markup no longer matches.
- **Read `style` before removing it.** Chrome writes inline style back to the
  attribute lazily; an attribute removed while that write is still owed comes
  back as `style=""` when the element is next serialised. Every part of every
  drawing ended with an empty style until `finish()` read it first.

To look at it frame by frame: pause `document.getAnimations()` and seek every
one to the same `currentTime` - each frame is then exactly what a learner sees
t ms in. Hold the page's `setTimeout`s back while you do, or `finish()` hands
the DOM back mid-capture.

### Real illustrations — `sf-library.js`, `illustrations/` (Oct 2026)

**The model no longer draws the lesson picture.** Every drawing it made from
coordinates (`SFSceneKit`) looked like a guess - the owner's screenshot of a
"Five Key Events" labelling card was triangles, tiny red boxes and pins on
top of each other - and no prompt fixed it. Shown real textbook drawings
from Wikimedia Commons, the owner said "OMG. so much better" and chose:
**show a credit**, and **when nothing matches, the kit's own diagram**.

A lesson's picture is now, first that applies:

1. drawn by code from its figures or dates (`sf-render.js`, `dataPicture`);
2. a real illustration its TITLE or micro-topic names (`SFLibrary.match`);
3. the diagram the kit builds from the day's own steps (`diagramForDay`).

- **`modelArtOn()`** (block 1, beside `lessonArt`) is the switch for the old
  path: `studyflow_model_art = '1'` in the learner's store. Off, nothing asks
  the model for a lesson picture - not on entry, not `predrawNextDay`, not
  `app.html`'s `predrawFirstLesson` (a plan builds one call and up to 25s
  faster). Kept, not deleted, because "Draw it for me" shares its parts and
  the tests of that path turn it on.
- **Truth first**, as `SFIcons.match`: the title or micro-topic must name the
  thing; prose never counts; a subject list keeps "The heart of the
  Industrial Revolution" out. "Evaporation and condensation" is not the water
  cycle.
- **Fetched, then never trusted**: `SFLibrary.load` fetches
  `/illustrations/<id>.svg` once per session and `sanitize()` keeps only
  drawing elements, local `#` references and no `on*`, `javascript:`,
  `data:` or outside `url()`. `uniqIds` runs on it (`lessonArt.svg`), as on
  every picture. Until it lands the card shows the kit's diagram;
  `applyLessonArt` swaps it in. A failed load is not cached.
- **The credit is inside the SVG** (`text.sf-credit`), so it is wherever the
  picture is - lesson card, recall panel, walkthrough, labelling card.
  CC BY-SA requires credit and that an *adapted image* stays CC BY-SA; the
  app's code is not an adaptation. The owner should read the licences once.
- **The labelling card works unchanged.** The pipeline re-sets every label in
  DM Sans at phone size with the catalogue's KEY labels bold and first, which
  is exactly what `lessonLabelQuestion` lifts into pins.
- `SFDrawOn` does not trace them (`data-sf-lib`): hundreds of hand-drawn parts
  traced one by one read as a machine. They arrive with the card's fade.
- Every `lessonArt.spec` reader goes through `lessonArtSvg()` /
  `lessonArtTitle()` now; a new reader must too.

**Adding one** (about 15 minutes): a Commons file with REAL text labels (not
labels converted to outlines - those cannot be re-set), an entry in
`.claude/skills/diagram/references/illustrations.json` (`key` labels for the
pins, `translate` for another language, `leave` for text that is part of the
drawing like the leaf's CO₂ arrows), then

```bash
python3 -I .claude/skills/diagram/scripts/prep_illustration.py <id>
```

(harness server on 8766 and Chrome needed). It reads licence and author from
Commons, never by hand; cleans editor cruft; picks the English child of a
`<switch>` (the heart file holds eight languages); merges split labels
("CO" + "2" -> CO₂); crops; bakes the credit; rounds to 1 decimal (never
whole numbers: relative path steps drift and the drawing scatters); and
writes the credit block in `sf-library.js`. Then add the id and its words to
`ITEMS`, and LOOK at it on a lesson card at 375px. Two bugs already paid
for: an attribute filter without a colon stripped `id`, `x`, `x1`, `x2` and
scattered the leaf; and labels grown to phone size were cut until the crop
was measured again after them.

**The catalogue's other keys** (Oct 2026, the second batch), each because a
real file needed it - all in the `_about` line of `illustrations.json`:

| Key | What | First needed by |
|---|---|---|
| `add` | labels WE place, `{text, x, y, anchor, to}` in the file's units, with a leader line and dot to `to` | the animal cell (Kelvinsong's unlabelled drawing, named from his own numbered version's legend), the lungs (Patrick Lynch), mitosis's "Interphase" |
| `drop` + `hide` | a label and, by CSS selector, its leader line or box | the eye's posterior chamber and hyaloid canal, crowding at 375px |
| `keep` | these labels and no others | mitosis: stage names kept, the paragraphs under them dropped |
| `join` | stacked one-word texts that are one label ("Small" / "intestine") | the digestive system |
| `nudge` | move a label `[dx, dy]` | the leaf (its left labels touched), the flower, the rock cycle, the plates |
| `page` | keep only what is on the file's own canvas, clipped there | the plates file keeps an old draft under its page |

`add` makes US responsible for the label being true: name parts only from
the author's own labelled version or a legend, look at every leader dot, and
leave out a part you are not sure of (the animal cell's orange blob is a
second mitochondrion in the legend - it is simply not labelled).

Three more prep bugs, paid for on this batch: **the number rounding glued
numbers together** - Illustrator writes `1.12.04` (1.12 then .04), the old
pattern restarted INSIDE `-9.9.03` and read `9.03`, and a value rounded to
`0` ran into the next `.25`; the rock cycle's strata scattered across the
picture. `shrink()` is a left-to-right tokenizer now, property-tested on
random paths. **`clip-path` and `mask` were not baked** from a `<style>`
block, so the rock cycle's inset circle came out unclipped. And **a filter
built from lighting primitives** (the eye's) was refused outright; it is
removed with every reference to it, because the page's sanitiser would empty
it and an element under an empty filter is not drawn. Unreferenced `id`s are
stripped (the lungs went from 81 to 79 KB gzipped) and a credit wider than
its picture wraps to two lines.

Left out on purpose: LadyofHats' animal cell - its labels sit in stacked
columns that collide at phone size; **the solar system** - every Commons file
tried (Beinahegut's, Planets2013) is a wide strip of planets with moons and
data in 6px type, and is 130px tall on a phone, or is photographs; and
LadyofHats' row of six mitosis cells (45px each on a phone - the cycle
diagram is used instead). Not changed: "Draw it for me" still draws with the
model.

**Promoting a found picture into the library (Nov 2026: the ear and the
skeleton).** `api/illustration.js` finds a picture for any lesson, but a
hand-checked file is instant, free, never depends on a judge's mood, and is
looked at on a phone. When the search keeps picking the same good file for a
common topic, add it to `illustrations.json` and the `ITEMS` list in
`sf-library.js` and run `prep_illustration.py <id>` as for any other. Two
catalogue options came from the skeleton (27 labels, 862 KB, 171 KB gzipped):
**`integer_paths`** rounds every path coordinate to a whole number - safe ONLY
when every path is absolute (the script refuses a relative one) and applied to
the `d` attributes alone, never to a stroke width - and took it to 92 KB with
no visible change; **`drop_fills`** removes the paths whose whole style is one
shading colour, and took it to 48 KB (under the 80 KB rule, which
`test_library.js` enforces) at the cost of a flatter skull and joints, nothing
missing. The skeleton also drops its two blue group headers (`drop` + `hide`
the pale bars) and the Roman numerals on the three vertebra labels
(`translate`); every leader line stays, so none dangles.

**A bug found on the way, in `sf-illustrate.js`:** a label whose second line
holds a small inner tspan (`Vertebrae <tspan>(I-VII)</tspan>`) counted that inner
tspan as another line, so the suffix printed twice and the labels collided. Only
a text's DIRECT tspans are lines now. The other 15 files rebuild byte-identical
with and without the change.

**Matching words** are the risk with common nouns: the ear refuses "a court
hearing", "an ear of corn" and "early"; the skeleton refuses "skeleton key" and
"an essay skeleton"; both are tested (`test_library.js`).

### A real illustration for any lesson — `api/illustration.js`, `sf-illustrate.js` (Oct 2026)

The 14 checked pictures cover 14 topics; the owner wanted every lesson to get
a real one, chosen for that lesson, at the same bar, never drawn by a model.
A lesson's picture is now, first that applies:

1. drawn by code from its figures/dates (`sf-render.js`, `dataPicture`);
2. one of the 14 checked illustrations (`SFLibrary.match`);
3. **the best Commons illustration for this lesson** (`webArtFor`), picked once;
4. the kit's diagram from the day's steps.

Not for `math` or `language` days (`WEB_ART_SKIP`), and off when the old
`studyflow_model_art` switch is on (that path is left exactly as it was).

**The server** (`GET ?topic=&broad=&subject=`, CDN-cached 30 days, so a topic
is judged once for every learner; errors are `no-store`). Every rule came from
a survey of 15 real lesson topics run against the real Commons
(`.web-probe/run.html`-style dry run, judge stubbed) and LOOKED at:

- **Language copies swamp results** (the nitrogen cycle came back in seven
  languages before English). `langOf` reads codes AND names at the end of a
  title ("-eu", " no", " it", " as", "(mul)", "uz cyrl", "(Hrvatski)",
  "-espanol", "nan") - English-word codes are NOT exempt, the survey met all of
  them - and a title written in another language by its small words ("Ciclo
  de Krebs"). One file per family; a family that came back only in other
  languages is asked for its English copy BY NAME in one `titles=` query
  ("Map Europe alliances 1914-en" came back that way).
- **Relevance**: a topic word must be in the title, or two in the description
  ("Map Europe alliances 1914" names World War I only in its description); two
  words when the topic has three or more ("Causes of World War I" matched a
  Vietnam War poster and a white-power fist on "war" alone); short words whole
  ("ear" is not "early"/"earth"). Noise words (flags, insignia, sleeves,
  medals, hate symbols...) are out unless the topic names them. One file per
  series ("DNA infographic-1, -2, -3" took four of five slots).
- **Too few by those words**: topped up from Commons' own top-6 ranking,
  through every other filter, AFTER the broad topic was tried.
- **Hard filters**: SVG, 3 KB-1.2 MB, free licence (public domain, CC0, CC BY,
  CC BY-SA, ports; never NC/ND/GFDL-only), aspect 0.45-2.4 (a 1:5 solar-system
  strip is 130px tall on a phone), not two+ labels in another SCRIPT (counted
  per label: a Cyrillic nitrogen cycle's NO₃/NH₄ formulas diluted a per-letter
  share), not numbers-only labels.
- **The judge SEES them**: Haiku with Commons' own 500px PNG renders of up to
  5, each named, plus its text labels, under five strict rules (this topic not
  a neighbour, accurate, readable at 340px for 12-15 year olds, English only,
  teaches). Up to 3, best first, or none - "a wrong picture is worse than none".
  An answer with no JSON is a failure (503), never cached.
- `?file=` re-checks the licence, size and type itself (the caller is never
  trusted), refuses any name that is not a plain `File:...svg`, and cleans the
  SVG (`cleanSvg`: scripts, handlers, foreignObject, images, outside URLs,
  @import, editor cruft; the file's own `<style>` and `#` references kept).

**The page** (`webArtFor`, block 1 beside `cacheLessonArt`): tries the picks
in order through `SFIllustrate.prepare` and its **legibility gate** (labels
piling up at phone size reject the pick for the next); saves the choice on the
day (`day.webArt = {file, credit}`, or `null` for "nothing fits" - never asked
again); a failure saves nothing; a saved file Commons has lost is forgotten.
Key terms printed on the picture are made bold, so the labelling card pins
them. `predrawNextDay` picks tomorrow's during today's lesson.

**`sf-illustrate.js` is the safety boundary for these files**, not the
server: it parses in an INERT document, removes what does not draw before the
file touches the page, lays it out in an off-screen **shadow root** (a file's
`<style>` - `.session-card{display:none}` in the test - cannot reach the
page), and runs the allowlist again on the result. Three bugs this caught
while being built, each worth knowing:

- **The stage was `visibility:hidden`**, which children inherit, and the
  style-baking step wrote `visibility="hidden"` onto the drawing: invisible
  pictures. It is `all:initial` + `opacity:0` now. Caught only because the 14
  library files were rebuilt through it and compared byte for byte.
- **`url\(\s*['"]?(?!#)` treats `url("#id")` as outside** - the optional
  quote backs off. All three sanitisers (`sf-illustrate.js`, `sf-library.js`,
  `api/illustration.js`) use `url\(\s*(?!['"]?\s*#)` now.
- **Removing filter primitives before the filter step** left an emptied filter
  on the eye (an element under an empty filter is not drawn). Primitives stay
  until `run()` drops the whole filter, except `feImage`, which can fetch.

Tests: `test_webart_api.js` (the real endpoint with Commons and the judge
answered from survey-shaped fixtures, 50+ checks) and `test_webart.js` (22
page checks: the pick shown and credited, the illegible pick skipped, saved,
reopen spends nothing, null remembered, failure not, library/sf-render/maths
first, tomorrow picked, labelling pins, a hostile file touching nothing, dark
mode paper). Both were broken on purpose to prove they fail without the code.

**The real judge, 2026-10-20.** `api/illustration.js` alone is on `main`
(nothing on the live site calls it yet); 15 real topics were run against it
and every pick LOOKED at. The first run picked the Atom text editor's logo
for "Parts of an atom", an unlabelled brain, a chart labelled in Czech for
the atmosphere, a pharmacology nephron for "The kidney", the 1793
constitution for "The French Revolution", and credited files to a file name
and to a Commons style sheet. Fixed, each with a test:

- **Under 3 word labels is out** (`fewWords`): logos, unlabelled drawings,
  and files whose words are outlines (the old nitrogen-cycle pick).
- **Labels in another Latin-alphabet language are out** (`foreignLatin`:
  accents on 30% of word labels, under two English small words).
- **The judge answers true/false per rule for every candidate, and the CODE
  keeps only a picture passing all five** (`JUDGE_RULES`). Given the rules
  and asked for a list, Haiku read them and picked against them anyway.
- **Credits**: a translation chain names the person ("Johann Dréo and
  others"), a notice box's `<style>` is dropped, "Credits go to X" is read.
- **`sf-illustrate.js` read bare text + positioned tspans wrong** (the ear:
  "Stapes" lost, "Semicircularcanals", and H₂O as "2/O"). A tspan with its
  own x and y starts a line now; the 14 library files rebuild identical.

After: 9 of 15 get a picture, 6 get none (atom, kidney, French Revolution,
atmosphere, and the Silk Road and ocean-current maps - 35-60 labels, refused
as unreadable at 340px). Still through: a brainstem labelled partly in Latin
for "The brain", and German spellings in a Krebs cycle. A redeploy clears the
CDN cache (each topic is judged again); to probe a build, add any extra query
parameter.

### Pictures drawn by code — `sf-render.js` (Oct 2026)

The owner's verdict on every model drawing was blunt, and it is the reason
for this file: a model placing coordinates is guessing, and it looks like a
guess. For anything that is only NUMBERS or DATES there is nothing to guess.
The model writes the facts (`[[0,0],[4,3],[8,10]]`, `"1914: ..."`) and code
scales the axis, places every mark and lays the labels out. Three pictures:

| `type` | What | From |
|---|---|---|
| `chart` (and the old `bars`) | line or bar chart with real ticks; bars start at zero; one highlighted point labelled with its value; more than 5 bars or long names go horizontal | `points:[[x,y]]`, or `items:["Oxygen: 21"]` / `[{label,value}]` |
| `numberline` | integers, decimals or quarters/thirds (stacked fractions), marks and hops | `min`, `max`, `step` or `denominator`, `marks`, `jumps` |
| `timeline` | events placed IN PROPORTION to their dates, on a rail with round years down the side; BCE understood; each event gets its `SFIcons` picture under the kit's all-or-nothing rule | `items:["1914: ...", "44 BCE: ..."]` or `[{year,label}]` |

- **It declines rather than drawing a dishonest picture** - fewer than 3
  points, a non-number, a flat series, a repeated x, a mark off the line,
  undated events. The caller then draws exactly what it drew before.
  `SFRender.check(spec)` is that judgement, shared by the plan builder (which
  drops a `chart`/`numberline` visual it would decline) and the renderer
  (which checks again: a stored plan may predate the validator).
- **Invented numbers say so.** The prompt asks for figures from the notes;
  where an illustration needs numbers the notes do not give, the model adds
  `"example":true` and the picture prints "Example numbers - not taken from
  your notes" (the `readchart` convention).
- **`highlight` names a point in the model's order** - it is marked before a
  line's points are sorted by x, or a line written out of order lit the
  wrong dot (caught by the test).
- **Where it plugs in** (`dgRender` in `diagramForDay`): `day.diagram` with
  one of the four types (or `custom` + `layout:"bars"|"timeline"`), then
  `day.visual`, then the day's own structure when it would be bars or a
  timeline - **or when every step opens with a year** (3-4 digits or an era:
  "1: Preheat the oven" is a step number). Output gets the same
  `legible` / `polish` / `uniqIds` exit as every diagram.
- **The labelling card refuses it** (`data-sf-render` on the root): where a
  dot sits on a chart is data, not anatomy, so a pin there is not knowledge.
- Nothing the model wrote reaches the SVG except clamped numbers and escaped,
  capped text; the root carries `role="img"` and an `aria-label` summary.
- `SFDrawOn` draws it like any picture (axes, line, dots) and hands it back
  byte-identical. A short timeline's canvas is as wide as its words, so it is
  drawn bigger on a phone instead of leaving a blank right half.
- Look at it: `.claude/skills/diagram/scripts/render-preview.html` on the
  harness server draws ten fixtures at phone width with the real fonts and
  SFAudit under each (all ten clean). `test_render.js` is the test.

**Not this file's job:** cells, hearts, leaves - anything whose shape is the
lesson. That needs real illustrations (a licensed library such as Servier
Medical Art, CC BY, with pins placed from stored anchor points) and is a
separate decision. Maps (Natural Earth outlines), function plots and
geometry with computed angles are the natural next renderers here.

### Pictures in the diagrams — `sf-icons.js`

The kit's layouts were rounded boxes with the words inside and looked it - the
user's words: "it looks really bad". Every step, stage, idea and event is now
a disc, and the disc carries the picture its own words name.

- **The library**: 120 Phosphor duotone icons (MIT - the notice is in the
  file's header) plus three drawn to match (`cell`, `lungs`, `volcano`). Every
  icon is two paths in a 256 box, a pale layer and an outline - no ids, nothing
  that can collide with another picture. Coordinates are rounded to 0.1 of 256
  by a tokenizer that keeps a separator wherever two numbers would merge
  (`-3` then `.1` is `-3.1`); every icon was checked against its source.
- **Truth first.** `SFIcons.match(text, subject)` answers only when a word in
  the label names the picture - whole words, or stems marked `*`. Priority
  picks between two matches ("condenses into clouds" is the cloud, not the
  water). Words that mean two things are left out: `nucleus`, `current`,
  `power`, nationality words. `memory` is a chip in CS and a brain elsewhere.
- **`SFIcons.depicts(term)` is stricter**, for a card naming ONE thing: only a
  picture OF that thing. The rules above say what a sentence is ABOUT - a
  heart beside "blood returns to the right atrium" is right - but a heart above
  the word "Artery" says that is what an artery looks like.
- **All or nothing per diagram** (`iconsFor` in the kit): pictures on at least
  half the nodes and at least half of them different, or none. A stage the
  words name nothing for gets a dot, never a guess; a diagram with no pictures
  uses small solid nodes, not empty circles.

The layouts, redrawn around it:

| Layout | Now |
|---|---|
| `flow` | 2-3 short steps across as discs; otherwise `stackRows` - a disc per step on a rail of arrows, the whole sentence beside it in a card at 13pt |
| `cycle` | a RING when every label fits whole beside it (the stage on the ring, an arrow along it, the title's picture in the hole); sentences are stacked like a flow with one arrow from the last back to the first |
| `concept` / `parts` | `buildHub`: the topic as a solid pill, each idea a disc on a spoke, its name under it - ABOVE it for ideas above the hub, or the spoke strikes the name. Two ideas sit in one row with names outside. The canvas is the content's own size |
| `timeline` | each event's picture on the rail (a war, a tax, a treaty) |
| `converge` | each cause a row with its picture, the outcome a solid block with its own |

Three bugs found while looking at real days, all fixed:

- **A dated step lost its event.** `dgLabels` cuts a label at its first
  clause, and "1763: The French and Indian War ends..." became "1763" - a
  timeline of four bare years. It no longer cuts when the part before the
  separator is only a date.
- **"cycle" anywhere in the prose made a loop.** "...the Calvin cycle then
  uses them" drew the light reactions as a cycle. `dgLayoutFor` now takes a
  loop from the title and micro-topic, or from prose that says the process
  comes round again - never from a named thing in passing.
- **The curated pictures lost to hubs** - see 3a under "Diagrams".

**The flashcards carry the picture too** (`deckIcon`), above the term, when
`depicts` says the picture is of that very thing - "Heart", "Volcanoes",
"The lungs". Dual coding: a word learnt with an image of what it names is
remembered better. Never on a trap card.

**Icons arrive whole** in `SFDrawOn`: `g.sf-ico` is popped (`sfdPop`) as one
piece, straight after the disc it sits in - its outline is a filled shape, and
tracing that draws its edge twice. One standing free (the sun over a leaf)
arrives with the structure, before the arrows that start from it.

### The flashcard deck — `deckItems`, `sfDeckGo`, `sfDeckFlip`

Vocabulary and the day's misconceptions on one card, turned one at a time.
Traps come first: a misconception names something the learner probably
believes right now, and putting them after six definitions is where
attention has already gone.

- **A term and its trap belong together** — the trap is usually *about*
  the term. They were on different cards, one read as a glossary and one
  as prose.
- **Turning a card is retrieval; reading a list is not.** The old
  `terms` card printed every term next to its definition.
- **The `match` question stays** in the practice run. The deck is the
  study pass, the match card is the test.
- **Dark mode needs its own rules.** A trap card is cream, and cream with
  `--ink` text on it in dark mode is light type on a light card. Both
  faces get a dark ground — there are `body.dark .fc-*` rules for this.
- `renderCardInner` skips straight past the card when `deckItems` is empty,
  and `buildQueue` does not queue it in the first place.
- **Every card turns, not just the first.** `sfDeckGo` replays `fadeUp` on
  the new card, and with fill-mode `both` the finished animation pinned
  `transform` at `translateY(0)` over `.is-flipped`'s `rotateY` - card 1
  turned and no other card ever did (Oct 2026). It is `backwards` now, the
  same rule as `SFDrawOn` and the landing nav: a finished animation must not
  stay in effect over a property something else changes. `test_deck.js`.

### `Scene.worked` — the sideways worked example

The opening board, and the wrong-answer walkthrough. It runs **across, not
down**: the active step sits in the middle, the previous one stays half-visible
at the left edge, the next waits as an empty ghost card at the right, and
advancing slides the whole track.

Every panel carries its own picture, built by `SFStepVisual` from that step's
own words.

What it replaced, and why not to go back:

- `Scene.equation` laid a solution out as a numbered column running **down** the
  card. Every line was visible at once, so nothing arrived, and a four-step
  solution had scrolled its first line off the top by the end. It is a printed
  answer, not a walkthrough. `Scene.equation` still exists but nothing reaches
  it — `working`/`solve`/`math` all alias to `worked` now.
- The board is **`manual: true`** — no autoplay. Every other scene reveals on a
  1.5s timer, which for a worked solution walks off the answer before the
  learner has read the line. `render()` honours `scene.manual` by showing beat 1
  and waiting.

**One progress signal, not four.** A panel used to carry a numbered disc in
its top-left corner while the board's own chrome printed "2 / 5" above the
card, a row of tappable dots below it, and the scene drew a filling rail of
its own — four answers to "where am I", three of them not even clickable.
The disc is also the loudest mark available on a card whose content is a line
of type, and it was spent on the row's index. What is left: the count, the
dots (they are tap targets), and the arrows between panels. The step's own
NAME now sits where the disc was, set as a small muted kicker — that is the
half of the badge that was carrying information.

**`ctx.labels` is passed EMPTY here, exactly as on the ideas card.**
`forStep`'s last resort is `progressStrip`, a little diagram of the list of
steps — and on this board the learner is standing in that list. It was drawing
a picture of the furniture. On maths it was worse than redundant: the strip
prints every label it is handed, so panel one of `x + 7 = 15` displayed the
whole solution, `x = 8` included, in 10px boxes before the learner had read
the problem. A walkthrough that opens by showing the answer is not a
walkthrough.

**The panels size themselves.** Height was a flat 320 units whatever they
held, so a step reading "x = 8" with one line of reason got the same card as
a step with a balance drawn in it, and the difference came out as a hole. It
is now the tallest panel's real need, plus a picture slot only when some step
on this board actually has a picture. And where a panel has no picture, the
line and its reason are centred **as one block** — pinned to the top and
bottom of an empty card they were two things either side of a gap.

**The reason arrives behind a prompt.** Studying a worked example beats
solving one unaided — but only if the learner processes it, and most learners
do not self-explain unless asked. So each panel's `why` waits behind "Why does
this work?", one tap away. It is an invitation, not a gate: `onPaint` reveals
every panel the learner has moved past, so a reason can never be lost by not
tapping.

**The closing line of the parallel maths example is withheld** — "Work it out
— then tap to check". This is backward fading in its smallest honest form,
and it is set by `spec.predict`, which `workedFor` sets **only** for
`buildParallelMath`. None of the day's questions are spent on that problem
(invariant 7), which is what makes asking for its last line free. A
walkthrough opened after a wrong answer never gets it — that learner is here
for the answer, and hiding it would be a punishment.

The reveal state rides in **`data-sfb-cls`**, not on the element: `paint()`
rewrites the whole class attribute on every beat change, so anything set
directly is wiped on the first advance. Same trap as the scene classes.

Three pieces of plumbing that are easy to break:

- **`onPaint`.** The track slide and the rail fill depend on *which* beat, not
  on whether a beat has been reached, so they cannot be CSS classes. The scene
  returns an `onPaint(wrapEl, at)` hook; `build()` must pass it through and
  `paint()` must call it. Drop it anywhere along that chain and the board still
  renders — it just silently stops sliding.
- **`data-sfb-cls`.** `paint()` rewrites each beat element's whole `class`
  attribute, so a scene-specific class set in `g()` is wiped on the first
  advance. `g()` stashes it in `data-sfb-cls` and `paint()` puts it back.
- **`transform-box: fill-box`** on anything scaled. An SVG element's
  `transform-origin` is the origin of the user space, not its own box, so
  `scale(.94)` on a panel 700 units to the right throws it off the board instead
  of shrinking it in place.

Sizing is in viewBox units at `width:100%`, so **W sets the scale**. It is 480
wide on purpose: at 640 the board was 1:1 on desktop and shrank every label to
54% on a phone — the reason line came out at 6px. A narrower board scales *up*
where there is room. Nothing is rasterised, so scaling up is free.

**480 was still not enough, and one width cannot be.** The board is drawn at
the session card's width - 293px on a 320 phone, 348 at 375, ~632 on a
desktop - so at 480 a unit is 0.72px on the phone and 1.32px on the desktop.
Measured at 375 before the fix: step names 6.9px, "Why does this work?"
8.6px, and every word of the question walkthrough (`Scene.steps`, then a flat
560) **6.8px**. Two different fixes, because the scenes are different:

- `Scene.steps` is a vertical stack with nothing tied to its width, so it is
  laid out **as wide as the card** - `boardPx()`, clamped 320-560 - and a
  phone draws it near 1:1 (body 11px at 375, 10px at 320). Desktop is
  unchanged at 560. Body text may take four lines, or the "Why" row of every
  walkthrough was cut at the narrower width.
- `Scene.worked` keeps its tuned 480 geometry - headline, panels, slide -
  and holds its small type to **`floorU(W)`**: the size, in units of a
  W-wide board, that lands at 9.5px on this screen. The reason, its prompt
  and both kickers use it. On a desktop the floor is below all of them.
- **A step picture the screen cannot read is dropped, not shrunk.** It is
  nested twice (into its slot, then onto the screen), and the slot was a flat
  124 units, so the balance was height-bound and its note printed at 4.6px.
  The slot is now as tall as the picture needs to fill the panel's width (up
  to 190), and `picReadable` drops any picture whose smallest label would
  still land under 8.5px - checked at planning and again at draw time with
  the slot the panel really got. On phones that keeps the maths balance (notes
  now 14 units, 9.1px at 375) and drops the three-column `inOut` strip, which
  stays on desktop.

`boardPx()` reads `#session-card`'s width **at build time**, which works
because the board is built while the card it replaces is still on screen. A
harness that builds boards into a detached div gets the card's width, not
the div's.

### The walkthrough button — what it must never do

`fromWrongAnswer(q, day)` builds the board the **Walkthrough** button opens.
For a calculation it goes through `derivedWorking`, which does not compute
anything: it **scrapes** equation-shaped substrings out of `q.equation`, the
stem and the explanation. Four rules paid for in a board that taught a
falsehood:

- **`EQ_CHARS` must contain the typographic operators** (`−`, `×`, `÷`), not just
  the ASCII hyphen. A model writes "x + 7 − 7 = 15 − 7" with a real minus. The
  left-walk from the `=` stopped dead at that character, so the scraper pulled
  **"7 = 15"** out of the middle of a correct sentence — and `SFStepVisual`
  then drew that as a **level balance**, asserting in a picture that seven
  equals fifteen. It read as a plausible maths card, which is what made it
  bad.
- **`contradicts()` is the second lock on the same door.** Both sides pure
  arithmetic and not equal → drop the line. It is a tiny recursive-descent
  parser, deliberately not `eval` or `Function`: the string came out of model
  prose, and the argument for `SFSceneKit`'s fixed vocabulary applies here
  too. Anything with a letter in it passes — unknowns are what a solution is
  made of.
- **Dedupe on a normalised key, and cut at the sentence end.** "That leaves
  x = 8. Check: 8 + 7 = 15" was kept whole as "x = 8. Check", which then
  failed to match the plain "x = 8" the answer field supplies, so the same
  step arrived twice, once mangled.
- **Cap the panels.** A one-step equation was coming back as **seven**: a
  ceremonial "Goal" card, the equation, the scraped falsehood, the answer, the
  check, the answer again under "Almost there", and a second check. The goal
  now rides on the first line's reason rather than taking a panel — "Goal" set
  in 27px with "Find x." underneath is a title card, where the label is the
  biggest thing on the panel and the content the smallest.

`x + 7 = 15` now yields three panels: the equation, `x = 8`, and the
substitution that checks it. Use that as the regression.

### Numbering says there is an order — `Scene.steps`'s `ordered` flag

`Scene.steps` draws two different things: a procedure, and a set of labelled
notes. It used to number every row identically — a numeral inside a filled
disc inside a halo, three marks for one fact. On a procedure that is at least
true. On the walkthrough of a multiple-choice question — *What was asked / The
answer / Why / Why not the others* — those rows have no order, and numbering
them tells the learner to do them in turn.

So the caller declares it, and **the default is unordered**: `ordered: true`
on the sequence walkthrough, on `fromDay`'s `day.steps` procedure and on a
cause-and-effect chain; nothing else. Unordered rows get no numeral and no
disc — the row's own label is the marker, and the text reclaims the 30 units
the disc column was holding. The connector line between rows is drawn only
when there is a sequence to connect.

Where a number IS drawn it is **plain type**, on this scene and on `ideas`.
The disc and its halo were the component asserting itself over the content.

### Where the worked example comes from — `workedFor(day, subject, opts)`

Most specific first:

1. `day.workedExample` — what the model generated with the lesson. **This is
   the main path in production**; everything below is the safety net for a day
   where the model omitted it.
2. **maths: a synthesised parallel problem** — see below.
3. `day.steps` — the day's own teaching procedure.
4. `day.concepts` / `pillars` / `keyTerms`, but **only when `opts.concepts`**.

`briefFor` asks for (1–3) first, then tries its own subject scenes (map,
timeline, cycle, compare…), and only then asks for (4). That ordering matters: a
geography day is better served by the map its pillars can actually fill than by
three concept panels, and a dated history day by the timeline. Ask for concepts
too early and those subjects lose their diagrams.

### The parallel maths example — how invariant 7 survives a worked solution

A worked example that stops before the answer teaches nothing. So the maths
example is **not one of the day's questions**: `buildParallelMath` reads the
*form* of the day's `bigequation` questions (`twostep`, `onestep`, `bothsides`,
`distribute`, `combine`), picks a seed of different numbers, and works that to
the answer and checks it. `collidesWithDay` rejects any candidate that restates
something the day is going to ask, and walks to the next seed.

Seeds are chosen so every intermediate value is a whole number. An example that
lands on 3.4285 teaches arithmetic frustration, not the method.

The pick is stable per day (`hashOf` the title), so the same lesson always opens
on the same example rather than a different one on every render.

**A regression check that matters:** a maths day must yield four panels whose
equations appear nowhere in `day.questions`.

---

## Testing

There's no test runner. Node is not installed on the dev machine - but macOS
ships JavaScriptCore, which is enough to **parse-check every script block**:

```bash
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -e "new Function(readFile('block.js'))"
```

Run it on `app.html` as well as `lesson.html`. `app.html` went to production
with a stray quote in `qtpl()`'s `readingset` line (commit `898c181`) and its
one script block failed to parse - the plan-generation page was dead on the
live site, `SyntaxError: Unexpected token ':'` in the console, and nothing here
checked it. **The approach that works for behaviour is a real browser**, which is also more faithful than a mock DOM —
`getBBox` and `getComputedTextLength` are real, so whiteboard scenes that look
broken under a mock render correctly.

```bash
python3 -m http.server 8765     # from the repo root
```

Then open `http://localhost:8765/lesson.html`, seed `localStorage` with a
`studyflow_user` and a `studyflow_plan` (namespaced `sfu:<email>|<key>`), and call
`buildQueue()` directly with fixture days. `plan`, `day`, `dayIndex` and
`sessionCards` are all script-block-1 globals, so a harness can set them and
re-run the queue as many times as it likes.

Serving the harness itself from a second port and injecting it with a `<script>`
tag keeps test fixtures out of the repo.

**The whole suite is one command now** (it used to live in scratch folders
that vanished with each session):

```bash
bash .claude/skills/morning-check/scripts/run_all.sh /tmp/sf-morning
```

27 checks (plus the classroom suite, see "Assignments") on real page loads with `api/generate` mocked - parse, every card
type answered wrong, walkthroughs, the picture budget, the labelling card,
plan-time drawing, board text sizes, pictures drawing themselves, the icons
and the layouts built on them, the subtopic skill (its rules exhaustively,
then the plan builder and the top-up), and every diagram against an audited
baseline, plus `test_mix.js` (every subtopic's real prompt) and
`test_visuals.js` (the visual pass of 2026-09-30: heading weight, one chip
colour, paper under drawings in dark mode, the banner, the results list; it
fails 12 ways on the code before it), and `test_newtypes.js` (the five
formats of Oct 2026). Proven to catch a syntax error and a broken picture budget. The
morning routine runs it daily (`.claude/skills/morning-check/SKILL.md`), and
`LOG.md` beside it holds the visual backlog.

**No Node here?** The same suite runs, unmodified, in the desktop app's
browser pane (`.claude/skills/morning-check/browser/`), and the parse checks
and subtopic rules under macOS's own JavaScriptCore - the skill says how,
and what that route cannot check (motion while the pane is hidden).

What to check after any `buildQueue` or renderer change:

1. Both script blocks parse — `new Function(blockSource)` for each
2. For all 10 subjects: 0 dropped, 0 duplicated, 0 miscast questions
3. Day 0 **and** day 1 (day 0 takes the pre-test path)
4. Degenerate days — empty, null fields, no keyTerms, one question, 8 fills,
   malformed payloads, and `questions` that is not an array
5. Whiteboard `briefFor().render()` returns true on all 10 subjects, and
   `fromWrongAnswer().render()` returns true for every question type
6. No question's answer appears on the opening board
7. Math still yields 18 bigequation / 1 wordproblem / 1 errorspot / 0 match / 0 sequence / 0 fill
8. Every card in every session renders without throwing
9. The whiteboard sits between `welcome` and `lesson` in every session — check
   this with a real page load (an iframe with a cache-busting query works), not
   by calling `buildQueue()` in an already-loaded page; script-ordering bugs are
   invisible to the latter
10. No `bigequation` or `wordproblem` card on a non-quantitative subject
11. Every curated diagram still resolves **by its exact hyphenated name**
    (`generateDiagramSVG({type:'water-cycle'})`), not just by a spaced label
12. `diagramForDay` returns a diagram for all 10 subjects on a day carrying
    **no `diagram` field at all** — that is the common case in production
13. All 11 custom layouts draw, all six `graph` shapes draw, and `bars` / `venn`
    / `matrix` each fall back rather than return null when given wrong data
14. The opening board is `worked` or a subject scene (`map`, `timeline`,
    `compare`, `cycle`, `parts`, `steps`) — **never `brief`/`hero`**, which is
    the identical generic node card every subject used to open on
14b. The opening is `welcome > lesson > flashcards`, and on a MATHS day
    `> sfwb-brief` after them, in that order, and **`sfwb-outline` appears
    nowhere**. A non-maths day gets no `sfwb-brief` even when it carries a
    `workedExample` - assert that, and assert maths still gets one, or "maths
    only" silently becomes "no example ever"
14e. The ideas card builds and renders on all 10 subjects, with **no empty
    picture slot** and **no picture scaled under 0.66**; a model-supplied
    `flow`/`compare` per idea is drawn, a tall `concept` one is refused
    rather than shrunk, and six malformed `visual` shapes fall back without
    throwing
14c. **No warm hue (25–70°, sat > 0.22) in any rendered board**, on any
    subject, on the opening board or the wrong-answer walkthrough
14d. Nothing resolves to the deleted `equation` scene: `resolveType` sends
    `equation`, `math` and `formula` to `worked`, and no `briefFor` or
    `fromWrongAnswer` spec on any subject comes back typed `equation`
15b. A panel's reason is hidden until tapped **or until the learner moves
    past it**, and a `fromWrongAnswer` board never sets `predict` — assert
    both, because a walkthrough that withholds the answer after a wrong
    answer is the one version of this that must never ship.
15. No `worked` panel carries a numbered badge, and **no panel contains a
    `progressStrip`** — the picture of the list, drawn inside the list. A
    text-only step having no picture at all is the correct outcome, the same
    call the ideas card makes; what must never appear is a strip. Check by
    asserting `labels: []` reaches `forStep`, and that a concept-only day
    renders panels with zero `.sfb-wvis` rather than filled ones.
16. A maths board's equations appear nowhere in `day.questions` (invariant 7,
    and the reason `collidesWithDay` exists)
17. `Scene.worked`'s track actually slides — check `onPaint` ran, not just that
    the beat classes changed
18. The board does not overflow at 320 or 375px, and **no text on it is under
    9px there** - walkthroughs for every question type and the opening board
    for every subject. Measure after transitions settle, from each `<text>`'s
    `getScreenCTM()` (panels animate in and inactive ones sit at 0.94 scale,
    so sizes read at render time are wrong), and count nested step pictures
    separately. Last measured: board text >= 9.5px at 320, 375 and 1280;
    pictures >= 9.1px at 375 or dropped.
18b. The lesson card pages: on all 10 subjects it builds **2+ parts**, the
    footer button names the next part and only says "Got it" on the last, a
    prose-only day builds **exactly one** part and no rail, and no part's
    first line repeats the rail label. Assert the counts — a pager that
    silently collapses to one part looks identical to a short lesson.

18c. **No step label is cut.** `diagramForDay` on days whose steps are
    sentences up to 80 characters: no `<text>` in the output ends in `…` for
    flow; cycle labels up to ~48 characters fit whole. And no diagram's
    caption repeats words its SVG already prints.
18d. **Draw it for me** appears only after an answer: never on an unanswered
    card, a pre-test card, a retry card before it is answered, or any
    `MOMENT_NEVER` format. Misses draw without a tap only when the picture
    budget allows; set `MOMENT_AUTO_MAX = 0` (or `PIC_SHARE = 0`) in a
    harness to test the tap path. **Walk a whole session answering
    everything wrong: pictures on at most ~25-30% of question cards, and no
    picture key auto-shown twice.** A walkthrough of a question with a
    picture is a `sfwb-picwalk` card whose steps light labels; the labelling
    card's walkthrough goes pin by pin and never re-queues as a retry. One request per key; a cached key
    (null included) is zero; a failed call is not cached. The labelling card
    waits for a drawing in progress, re-asks after a failed call, skips on
    `null`, and moves on after `LABEL_WAIT_MS`. Mock `api/generate` with a hostile
    spec and assert no `script`/`img`/`foreignObject` and no `on*` attribute
    reaches the DOM.
18e. **Pictures draw themselves** (`test_drawon.js`): the lesson picture is
    traced, washed and written with the title first and labels last, within
    3s; a kit chart is dealt box, arrow, box, arrow; pins pop 1, 2, 3 after the
    drawing; the arrow sparks after it; the same picture shown again is NOT
    redrawn; a picture below the fold waits hidden and draws when scrolled
    to; reduced motion animates nothing; and afterwards every picture's
    `outerHTML` is identical to what was inserted, with no styles, sparks or
    classes left behind. Also: "Draw it again" replays and hands back
    identical; a moment picture's blue answer is drawn after everything else,
    its label last, its ring invisible until then; every worked-example step
    picture (panel 1 included) draws on arrival, a withheld one does not, and
    walking back does not redraw. In dark mode the lesson picture, the
    labelling card and both "Draw it again" chips are light (luminance
    over 0.85). A pen rides the long lines (3-14 beads) and is gone after.
18f. **Pictures in the diagrams** (`test_icons.js`): every icon draws a real
    shape and carries no id; the water cycle's steps get sun, cloud, rain,
    waves and memory's eye, hourglass, repeat, search; "nucleus" and "French"
    get nothing; "Artery" gets no heart on a flashcard and "Heart" does; the
    model's `icon` shape survives `<script>`, `onload`, `__proto__` and
    `url(#evil)` with nothing reaching the DOM; the light reactions are a
    sequence, not a loop; "1763: The French and Indian War..." keeps its
    event; "Supply and demand" gets the graph and "The Market Revolution"
    does not; ten layouts audit with no failures and no spoke strikes a
    label; a boxes-with-nouns drawing is gated; the prompt's leaf audits
    clean; icons pop in whole and the diagram is handed back identical.
    Proven to catch a hub label hung under its spoke and the date cut.
18h. **Pictures drawn by code** (`test_render.js`): every mark sits at its
    value (heights 0:5:10:20 come out 0:1:2:4, 3/4 sits three quarters
    along, 1900-1901 is 1% of 1900-2000); the highlight follows its point
    through a sort; 19 bad specs are declined; hostile titles, labels and a
    `__proto__` key never become markup; `day.diagram`, `day.visual` and
    dated steps reach it and a declined spec or a missing file falls back to
    a picture, never to none; the labelling card refuses a chart; five
    pictures audit with no failures at 343px; it draws itself and is handed
    back identical; `app.html` loads, validates and prompts it.
18g. **The five formats of Oct 2026** (`test_newtypes.js`): each queued once
    outside the pre-test, `whosright` in it and the other four never; recall
    forgives a plural and a slip but not a repeat, Enter moves between slots,
    and a Spanish accent miss is one prompt; selfcheck reveals nothing for one
    word, notes a "yes" the answer never words, and "I don't remember" is a
    miss; the map is legible at 375px (11px type, no overlaps, nothing off
    the drawing - also after a whiteboard card), corrected in place, and
    states each blank's sentence; who's right answers every bubble; the chart
    hides Part B until the tap and needs both; teach-it-back never names a
    blank; every walkthrough renders and says the answer; hostile markup
    never renders and malformed cards are skipped; dark mode keeps paper;
    and the plan builder's validators drop exactly the ungradeable cards.

**And a second suite that belongs to `app.html`**, not the session — load
`app.html`, inject `appsuite.js`, call `SFRunAppSuite()`:

19. The real prompt is captured off the wire and is **under the 60 000 char
    cap with real headroom**, and still ends with an intact JSON schema. The
    cap truncates from the end, so going over deletes the schema, not the
    guidance.
20. 200 000 chars of notes produce the same prompt length (the 8 000 cap,
    `NOTES_PROMPT_CAP`, holds)
21. The prompt still carries the drawing vocabulary, the worked example and the
    per-concept visual — adding guidance is how the budget gets spent
22. **Every extension in the file picker's `accept` list has a handler.** A
    format advertised with no branch is how `.pptx` came back "not supported"
    for months
23. `pptxTextFromXml` pulls every run and decodes entities

**The cloud container cannot reach cdnjs, gstatic or the API.** For the plan
builder and sign-in, a Playwright harness served the real libraries from npm
(`pdfjs-dist@3.11.174`, `mammoth@1.6.0`, `jszip@3.10.1`) in place of the CDN
URLs, answered `api/extract` and `api/generate` with fixtures while recording
what was sent, and replaced the two Firebase modules with a stand-in whose
every call can be made to fail with a chosen error code. Fixture files for
every accepted type (including a 19.8 MB photo, a scanned PDF with no text
layer, a pptx whose slide 10 must sort after slide 2) were generated with
`pdf-lib`, `docx` and `jszip`. Kept out of the repo, like `appsuite.js`.

Verify by executing the code, not by reading it. Several bugs here looked correct
on inspection and only showed up when the queue was actually built — and two
(the missing opening board, the dead badges) only showed up when the *page* was
loaded rather than the functions called directly.

## Making diagrams

There is a project skill for this: `.claude/skills/diagram/`. It covers picking
a shape from the material rather than the subject, **the quality standard and
how to draw a real thing** (`references/craft.md`, plus a worked exemplar that
audits clean), the kit's API, the specific traps (Bézier peaks, text anchoring,
silent fallbacks, load order), and a preview script:

```bash
python3 .claude/skills/diagram/scripts/preview_diagrams.py --demo -o /tmp/p.html
```

That pulls the real kit out of `lesson.html` and renders any set of specs onto
one page, so a diagram can be *looked at* rather than read. Use it — every
diagram bug in this codebase read as correct code.

**Every preview now audits itself.** `scripts/audit.js` runs against each
rendered SVG and prints what is wrong underneath it: hue rotated through a
series, nothing actually drawn, type size at phone width, labels colliding or
sitting on a line, invisible text, clipping, dead space, and words that went
into the spec and never came out. It runs in the browser because
`getBoundingClientRect` and `getPointAtLength` are real there. Paste it into
the console to audit a live lesson card: `SFAudit(document.querySelector('#lesson-art'))`.

Before the Sept 2026 overhaul, 38 of 40 representative diagrams (every layout
plus all 23 templates) had audit findings: rotating hues, sub-labels at
4.5-7.3px on a phone, labels on curves, dropped words. After it, **zero
failures** across the same 40 - the remaining warnings are hues that mean
something (water blue, DNA's four bases). Keep it there: render the suite in
`references/` after any drawing change. The audit is necessary and not
sufficient - an ugly or WRONG diagram can pass every mechanical check (the atom
did), so look at it, and check the science.

## The prompt budget

`api/generate.js` caps the prompt at **60 000 chars and truncates from the
end** — and the JSON schema sits at the end. Going over does not shorten the
guidance, it removes the shape the model is told to return, which fails
silently and completely.

Measured, not estimated — the real prompt captured off the wire for all ten
subjects, with 30 000 chars of notes and the longest answer to every intake
question (Sept 2026):

| | chars |
|---|---|
| static prompt text + question schema | ~33 500 – 34 100 by subject |
| notes, capped by `NOTES_PROMPT_CAP` (`notes.substring(0, 8000)`) | ≤ 8 000 |
| learner brief (`buildLearnerBrief`), all answers, 400-char focus | ≤ ~1 650 |
| **longest real prompt** (maths, full brief) | **43 267** |
| headroom | ~16 700 |

The static part has grown since the first measurement (it was ~28k with the
schema); that growth, not the notes, is what eats the headroom. The notes cap
was **3 500** — about two pages — so most of an uploaded chapter never reached
the model. It is 8 000 now and the UI says so honestly (see "The plan
builder"). **Measure again before raising it**: the budget is shared with
every future line of guidance.

200 000 chars of notes produce a byte-identical prompt length, because of that
cap — there is a test for it.

**With a made subtopic** (`sf-topics.js`) a day prompt also carries the part's
focus, guide and mandate. Measured with every field at its cap, 30 000 chars of
notes and a full brief: **43 616** — `test_topics.js` asserts it stays under
50 000. The map call itself is ~7 000 chars plus the same ≤ 8 000 of notes.

## Reading what the learner uploads

`app.html` accepts photos, PDFs, Word, PowerPoint, caption files and plain
text. What each route actually does:

| Format | How | Notes |
|---|---|---|
| jpg png webp gif heic | **shrunk to 1600px JPEG in the browser**, then `api/extract` → Claude Vision | handwriting, textbook photos, whiteboards, pasted screenshots |
| **pdf, with a text layer** | pdf.js `getTextContent` | fast and exact |
| **pdf, scanned** | pdf.js renders each page to canvas → `api/extract` | capped at `PDF_OCR_MAX_PAGES` (12) |
| docx | mammoth | |
| **pptx** | JSZip → `<a:t>` runs in `ppt/slides/slideN.xml` | **speaker notes too** |
| vtt srt sbv | parsed locally, timings stripped | the reliable route for a lecture |
| txt md | read as text | |
| doc ppt | **refused, with the fix** ("save it as .docx / .pptx or PDF") | the old binary formats were read as text and put pages of symbols into the prompt |
| mp4 mov mp3 wav … | **not transcribed** — see below | |

Three things worth knowing:

- **A scanned PDF used to be a dead end.** It scraped printable bytes out of
  the raw file (which yields fragments of font tables far more often than
  prose) and then told the learner to "take a photo of the pages instead" —
  of the pages they had just uploaded. It now renders them and reads them with
  the same vision endpoint a photo goes through. The canvas is **filled white
  first**: a PDF assumes paper, and a transparent page flattened to JPEG comes
  out black on black.
- **PowerPoint was advertised and unimplemented.** `.pptx` was in the file
  picker's `accept` list and had its own "PowerPoint" chip, and the dispatcher
  had no branch for it, so every deck came back "File type not supported".
  Slides are ordered by the **number** in the filename: `slide10` sorts before
  `slide2` as a string, and a deck read out of order teaches the sequence
  wrong. Speaker notes are pulled from `ppt/notesSlides/` and appended to their
  slide — that is usually where the actual explanation is.
- **Photos are shrunk before they are sent** (`prepareImage`, `IMG_MAX_EDGE`
  1600). A phone photo is 3–6 MB, 4–8 MB as base64, and **Vercel rejects a
  request body over 4.5 MB** before `api/extract` runs — the most common
  upload a student makes was failing with "Failed — paste notes manually".
  Claude reads images at ~1568px on the long side anyway. The re-encode also
  fixes HEIC, which used to be sent labelled `image/jpeg`: Safari decodes it,
  and a browser that cannot gets an honest message instead of a vision error.
  Measured: a 19.8 MB photo goes up as a 1.45 MB request.
- **Audio and video cannot be transcribed here, and the code should not
  pretend otherwise.** A browser cannot transcribe a media file, and the only
  backend is the Anthropic API, which has no speech-to-text. An earlier version
  played the file at volume 0.01 and started `SpeechRecognition`, which
  captures the *microphone* — so it opened the mic, heard the room, and
  reported "no speech detected". The honest routes are a caption file or live
  listening, and those are what the UI offers.

## The plan builder (`app.html`) — one question per screen

```
lesson  ->  what it's for  ->  when  ->  what you know  ->  goal  ->  grade  ->  focus  ->  review  ->  build
(files +     quiz / exam /     quick     4 levels          4 goals    asked      their own   every       day chips
 typing)     standardized /    chips +                                once,       words,      answer +    fill in
             essay / learn     a date                                 remembered  optional    Change
```

It used to be two long cards: the notes, then "Two quick questions". Of those
two, **"how well do you know it" was never sent to the model** — the prompt
only read the goal. The rule now: **a question earns a screen only if its
answer changes the prompt.** `CHOICES` in `app.html` holds each option's
button label AND its `p`, the sentence the model actually gets, and
`buildLearnerBrief()` assembles them into an `ABOUT THIS LEARNER` block right
after the `Day N of M` line. `known` and `goal` keep their old values
("Easy", "Score 90%+ on the exam") because saved plans carry them.

- **Grade is the one answer the notes cannot supply**, and it changes every
  sentence: a 7th grader's photosynthesis and an AP student's are the same
  notes read at different levels. It is asked once and stored on
  `studyflow_user.grade` (`login.html`'s `saveUser` preserves it); a known
  grade skips its screen and shows on the review.
- **Focus is the learner's own words**, flattened to one line, quotes
  neutralised, capped at 400, and framed as "a priority, never permission to
  leave the notes". Sentence starters ("I keep mixing up…") scaffold kids who
  would otherwise leave it blank.
- The answers are saved on the plan (`purpose`, `known`, `grade`, `focus`), and
  `lesson.html`'s `generateMoreQuestions` adds a `Learner:` line from them, so
  the mid-session top-up is pitched like the plan. Old plans have none of the
  fields and get the old prompt byte for byte.
- **Single-choice answers advance by themselves** (260ms, long enough to see the
  tick). Number keys pick, Enter continues. Every step is `pushState`d, so a
  phone's back gesture goes to the previous question instead of leaving the
  page. Drafts (`studyflow_intake_draft`, `studyflow_notes_draft`,
  `studyflow_sources_draft`) survive a reload and are cleared by `saveAndGo`.
- **The date screen states the day count the build will use** (`planDaysFor`,
  the same arithmetic as `generatePlan`), including the free tier's 7-day cap,
  before anyone reaches the upgrade modal. Its wording follows the purpose: an
  essay is *due*, "just learn it" has a *know it by*.
- **The upgrade modal has two reasons now.** For "more than 7 days away" its
  second button builds the 7-day plan. For "you've used this month's plans" it
  reads **Not now** and builds nothing — it used to build anyway, which made
  the monthly limit one click from not existing.
- The three-screen onboarding modal in front of the first question is gone.
  Its "why this works" notes rotate on the **build screen**, where the learner
  waits minutes with nothing else to do; each day has a chip that fills in as
  it lands, and the wait is stated up front (~40s a day).
- A failed build shows its own card (`#gen-error`). It used to overwrite the
  questions card's `innerHTML`, destroying the questions.

### A topic is enough (Nov 2026, `isTopicOnly`)

The owner: if they just type one, two or three words, generate the whole lesson.
Fourteen words or fewer (and under 140 characters) typed as the whole of the
lesson is a **topic name, not notes** (`TOPIC_ONLY_WORDS`). Before this the prompt
said "STUDENT NOTES: photosynthesis" and "answerable by someone who has read ONLY
the notes above", so the model was asked for a lesson from nothing and forbidden
to use what it knows. Now, `test_topic_only.js` (fails on the code before):

- The title is what was typed (`topicFromText`), the notes box says "Just a
  topic? That's enough", and the plan saves `topicOnly: true`.
- Every day prompt carries `topicOnlyBlock` after the TOPIC LOCK: teach from your
  own accurate knowledge at the learner's grade, read "the notes" as the standard
  school content of the topic, widely taught facts only, **never invent a
  statistic, date, quotation, person, source or measurement**, and Day N of M is
  part N of a course on it. The header reads "TOPIC (the student typed only
  this; there are no notes)".
- The map call (`SFTopics.prompt({topicOnly})`) gets the same: parts of a school
  course on the topic from the model's own knowledge. Its first line is unchanged,
  so anything keyed on it still matches.
- **No table of numbers** (`data`, item 10): there are no figures to copy, and a
  made-up row would become a made-up chart and made-up answer keys.
- The lesson's welcome card says "Written from the topic name, not from your
  notes. If your class teaches it differently, go with your class."
- Real notes (15+ words, or any file) get the old prompts byte for byte.
- **Not seen from a real model.** Type "photosynthesis" and "causes of the French
  Revolution" on the live site and read every day: are the facts right, do the days
  go from basics to application without repeating, and does the model keep to
  "no invented figures"? A topic like "the Cold War" has no notes to check against,
  so this is the one place the lesson is the model's word alone.

### Sources, not a text box

Every file is a card — reading (with a bar, per page for a scanned PDF), then
ready (`2 pages · 340 words · Check text`) or failed (with the fix, and Try
again when the file is still in hand). `allNotes()` = typed notes + every ready
source, and it is the **only** reader. What it replaced were bugs, not style:

- Extracted text was appended to the textarea AND copied into `fileContent`,
  and everything read `fileContent || textarea` — so anything typed or deleted
  after an upload was ignored.
- `fileReading` was checked by Continue and never set, so Continue went ahead
  mid-read. `readingCount()` now disables it and says "Reading your files…".
- One shared status line: the first file to finish hid it while others ran.
- **A file dropped a few pixels outside the dashed box was opened by the
  browser**, replacing the page. Drop now works anywhere (`#drop-veil`), and a
  pasted screenshot becomes a source.
- "Check text" opens the exact text that goes to the model, editable — OCR of
  handwriting gets words wrong, and that fix used to happen in the box.
- The lesson title is filled in from `detectSubject()` (local, no API call) as
  a suggestion, and stops updating once the learner types in it.
- `.sources` needs `grid-template-columns: minmax(0, 1fr)`: the implicit auto
  track grew to the longest file name and pushed the page 77px sideways at 320.

### The redesign of Dec 2026 (the one box, no card, the bouncing ball)

Built from real examples (ChatGPT and Perplexity's single box, GOV.UK's
question and check-answers pages, Apple and NN/g on long waits).
`test_buildscreen.js`; plan in `tasks/app-redesign-plan.md`.

- **Screen 1 is one box** (`.composer`): typing, pasting, dropping, photo,
  recording, the file rows and Continue are all inside it.
- **No card around the questions**; headings are DM Sans (the owner banned
  Instrument Serif in new work). The logo keeps its wordmark.
- **The build screen is a big shaded ball bouncing on a shadow**, with a bar of
  days really finished, the step in words ("Writing the questions for day 3
  of 7"), "About N minutes left" (from the finished days' real times) and a row
  per day. A day's real title appears when its lesson lands. Rows change only on
  real events (`markBuildDay`, `buildDayPart`, `buildDayTitle`); a day with its
  lesson written counts half on the bar. No timer fakes progress. The ball is
  CSS (`.bb`, solid layers, no gradient); one taller bounce when a day lands
  (`cheerBall`); still under reduce motion.
- **THE BALL IS THE BRAND BLUE (owner's pick, Dec 2026)**: `--ball: #4a7cf6`,
  `--ball-dk: #2851c8`. The owner first asked for orange, then chose style 1
  (big bouncer, shaded) and said it should match the site's palette. To try
  orange again, change those two variables.

## Sign in (`login.html`)

Same visual language as the landing page: a night panel with the notebook
rules and a real plan card on it, paper for the form, pills for buttons.
Firebase Auth is untouched; everything around it changed:

- **One `<form>` for sign in, sign up and reset.** There was no form at all, so
  Enter did nothing and password managers did not recognise the page. The
  email typed on one tab is still there on the other.
- **Errors sit under the field they are about**, checked on blur, never
  mid-word (Baymard). Auth errors that belong elsewhere carry their fix:
  "don't match" → *Reset your password*; "already have an account" → *Sign in
  instead*; a closed Google popup shows nothing at all.
- **Reset is its own screen**, not a link that refused to work until an email
  had been typed above it. With email-enumeration protection Firebase answers
  the same either way, so the copy says "if there's an account".
- `gmial.com`-style typos get a "Did you mean" suggestion; Caps Lock is flagged.
- **After sign-in, plans are looked up under the SFStore namespace**
  (`sfu:<email>|studyflow_plans`). It read the bare key, so a returning learner
  with plans was sent to make a new one instead of to their dashboard.
- **Class codes are `SF-` plus six characters**, minted by `api/class.js`;
  classes made before Oct 2026 have four and still work. Every join box
  accepts both (`/^SF-(?:[A-Z0-9]{4}|[A-Z0-9]{6})$/`). The placeholder said
  `MS-7401`. `normaliseCode` forgives case and the hyphen but never invents a
  code: a typed prefix other than `SF` is left invalid, or with six-character
  codes `MS-7401` would become a valid-looking `SF-MS7401`.
- Joining a class at sign-up waits (≤5s) for `api/class`: the redirect on the
  next line used to cancel the request, so "class is full" was never seen.
- The "I am a Teacher" toggle did nothing; it is a link to `teacher-login.html`.
- `?mode=signup` (the landing page's "Build my study plan" buttons),
  `?mode=reset`, and `?class=SF-AB12` (a teacher's share link now includes it)
  choose the starting screen. A device that signed in before starts on sign-in
  with the email filled. A student already signed in skips this page: the
  landing's buttons point straight at `app.html`.

**The teacher sign-in (`teacher-login.html`) is `login.html`'s twin (Dec 28
2026, the owner: "make sure it follows the design rules").** Same night panel,
paper side, segmented control, inputs, banner and phone sheet, same class names,
so `sf-dark.css` serves both; a change to one component is a change to both
files. The panel shows a SAMPLE of what a teacher gets (a class's results by
goal, the weakest named, the commonest wrong answer; labelled "Sample"), not a
bullet list of claims. It had been a slimmer copy (Nov 30) with no show-password
button, no message under the field it was about, no keyboard focus ring, no
phone layout (the form sat below a screenful of bullets) and no
reduced-motion rule. Modes: sign in, create account, "One more step" (signed
in, no class yet), reset (with a "Check your inbox" panel). The sign-in,
class-setup and legacy-claim logic is unchanged. The "move your old class"
hint shows only in a browser that still holds a pre-October-2026 class
(`legacyCode`). **In dark mode the `.alert` banner was dark red on dark red
(about 1.3:1)** on both sign-in pages; `sf-dark.css` now lightens its text.
Tested with a stand-in for Firebase and a fake class server (24 flow checks:
wrong password, reset, sign in with and without a class, create account,
email in use, server off, network down) and by looking at 1280, 768, 375 and
320px, light and dark. Not run: the full morning suite (no Playwright on this
Mac), so `test_buttons.js` has not seen this page since.

## The classroom (`teacher.html`, `api/class.js`)

A teacher signs up on `teacher-login.html`, gets a class code, and sees each
student's streak, score and activity; students join with the code and get the
teacher's assigned notes as a banner on their dashboard. Max 5 students.

**Until Oct 2026 it checked nothing, and most of it did not run.** What was
wrong, so none of it comes back:

- **`api/class` trusted the class code alone.** Anyone could read every
  student's name and email, overwrite the assignment, or write a student
  record. It now checks a **Firebase ID token** on every request
  (`Authorization: Bearer`, verified with `accounts:lookup`):

  | Who | May |
  |---|---|
  | the class's teacher (`classes/{code}.teacherUid`) | read the roster, set the assignment |
  | a student in the class | read the assignment, `sync` **their own** record |
  | any signed-in user | `join`, `teacher-setup` |

  A student record is keyed on the token's uid and email, never on the body.
  `sync` writes only whitelisted, clamped fields (`cleanStats`). `join` never
  creates a class (it used to, for any well-formed code).
- **Firestore is reached as a service account** (`FIREBASE_SERVICE_ACCOUNT`,
  the JSON key, on Vercel), and `firestore.rules` denies all client access.
  With the public web key the rules had to be open, so every check above
  could be skipped from a browser console. **Missing service account = 503
  `classroom_not_configured`, never a fallback to the open path.** No page
  talks to Firestore directly; keep it that way or the rules break it.
- **Teacher accounts were localStorage**, plain-text passwords included, so a
  teacher on a new computer could never reach their class. They are Firebase
  accounts now; `teachers/{uid}` holds the profile and class code.
  `teacher-setup` claims a pre-2026 class with no owner (the code comes from
  the old localStorage account, which is then deleted) so its students are
  kept; an owned class can never be claimed.
- **Every function in `teacher.html` was declared inside `init()`**, so the
  tabs, Copy code, Share, Assign and Sign out all threw "is not defined" on the
  live site. They are top-level now — the markup calls them by name.
- **Student fields went into `innerHTML` raw** on the teacher dashboard. All
  of them go through `esc()` now.
- **`sessionStartTime` was a `var` inside `init()`** in `lesson.html`, so
  `endSession` threw for every learner in a class: no progress had ever
  reached a teacher. It is a block-1 global.
- **The roster is one JSON string** in `classes/{code}.students`, so writes
  use Firestore's `currentDocument.updateTime` precondition and retry
  (`updateClass`). Without it, two syncs at once dropped one, and two joins
  at once could both pass the cap.
- Joins save `classCode` only after the server says yes. A wrong code, a
  network error or a signed-out session used to report "Joined!".

**`sf-auth.js`** gives the four pages that do not load the Firebase SDK a
token: it reads the session the SDK already persisted (sessionStorage,
localStorage, or IndexedDB `firebaseLocalStorageDb`) and refreshes an expired
token over `securetoken.googleapis.com`. It never writes to the SDK's storage,
and `idToken(email)` returns null when the session is a different account
from `studyflow_user` (a teacher signed in on a student's laptop).
`teacher.html` drops its cached `studyflow_teacher` before any redirect to
sign-in: `teacher-login.html` sends a signed-in teacher with a cache straight
back, so keeping it loops.

Still open (Phase 2): the lesson sync only fires when the student's local
`studyflow_class_<code>` copy exists (the device they joined on), and it
sends totals rather than increments, so a second device resets
`questionsAnswered` / `timeStudied`. "Topics students struggle with" is a
hard-coded empty state, and the weekly chart only knows each student's last
active day.

**Setup on a new deployment:** Firebase console → Project settings → Service
accounts → Generate new private key; paste the whole JSON into Vercel as
`FIREBASE_SERVICE_ACCOUNT`; publish `firestore.rules` in Firestore → Rules.
`api/webhook.js` uses the same service account now (see below), so
`FIREBASE_SERVICE_KEY` is no longer read by anything.

## Assignments (`teacher-build.html`, `api/class.js`, `lesson.html?assignment=`) — Oct 2026

The class's homework: a short lesson and a **fixed set of questions every
student answers**, approved by the teacher question by question, with each
student's answers coming back. It replaces "Assign lesson" as the teacher
dashboard's main job; that older flow (notes, from which each student builds
their own plan) is still there as **Share notes**, and its banner still shows.

```
teacher-build.html                          api/class.js                      student
material > for > grade > goals > misconceptions > length+due+formats > review
   > ONE call writes lesson + questions > preview: edit / regenerate / delete / add
   > save-assignment (draft) > publish-assignment ------------------>  dashboard "From your teacher"
                                                                       > lesson.html?assignment=<id>
teacher.html Assignments tab  <-- results  <-- submit (as they go, then "done")
```

- **The questions are fixed; the misses come back.** `buildAssignmentQueue`
  is the opening (welcome, lesson, flashcards, worked example if any) and
  then the teacher's questions in the teacher's order, once each - no
  pre-test, no vocabulary match, no lesson-picture labelling card, no top-up
  after the last one (`getNextCard` returns `done`). A missed question comes
  back **about 3 cards later, then about 6**, at most twice, always before
  the closing explain card (`asgBringBack`, from `asgRecord` at the card
  boundary in `sfLogFlush`, so the self-grading cards return too; the usual
  once-only retry in `handleResult` is off in assignment mode). One closing
  teach-it-back card, unscored, when the teacher asked for no writing.
- **The teacher's numbers count FIRST tries.** `asgRecord` keeps, per question
  id (`aid`): first try right/wrong, what was answered (as words), seconds,
  returns, and **recovered** (missed, then right when it came back). The
  server keeps the first try as it first arrived (`mergeAnswers`): reopening
  re-asks the questions, and that second go must not overwrite it.
- **An assignment never touches the student's own plan.** The session keys
  (`ASSIGN_KEYS`: plan, plans, current day, timer, minutes, missed-day review)
  are redirected into `studyflow_asg_<id>__...` inside `SFStore`, and the
  dashboard writes the assignment's one-day plan there before opening it.
  `endSession` and half a dozen other places write `studyflow_plan` without
  knowing which plan it is; without the redirect, homework overwrote the
  student's study plan.
- **Hand-in survives a bad connection.** Answers are sent 1.5s after each
  card and on `pagehide`; the final send is kept in
  `studyflow_asg_pending_<id>` until the server has it, and the dashboard
  resends it. The results screen says "Handed in" or "Not handed in yet",
  with Try again.
- **A teacher's text reaches the whole class**, so the server neutralises
  every string in an assignment (`cleanDeep` / `neutral`: `<` and `>` become
  full-width look-alikes), whatever the builder did. A model's text only ever
  reached the student who asked for it; several lesson.html renderers put
  option and hint text into `innerHTML` as they are.
- **Published means the questions are locked** (answers are keyed on their
  ids); only the title and due date change after that.
- The builder uses `sf-questions.js` - the plan builder's own shapes and
  validators - so a card `app.html` would drop is dropped here, and an edit
  that breaks a card is refused with the reason. Every question carries a
  `goal` (`g1`...), and the results group by it. Default formats come from
  the subject the goals call names (`MIX` in teacher-build.html): retrieval
  and misconception probes first; maths keeps its solving mandate.
- **Results** (`type=results`, teacher only): one row per student in the
  class, so "not started" has names; done / in progress / not started; class
  score (first tries, finished work); % of misses recovered; **by goal**,
  with the weakest named in words; **question by question**, hardest first,
  with the most common wrong answer ("5 of 7 who missed it answered
  'Oxygen'") and every student's answer. One blue; no traffic-light colours
  on students.

API, all behind the ID token: `GET type=assignments` (teacher: drafts too,
with started/done counts; student: published only, with their own status),
`GET type=assignment&id=` (whole; a student only when published),
`GET type=results&id=` (teacher), `POST save-assignment` / `publish-assignment`
/ `delete-assignment` (teacher; delete removes every submission), `POST submit`
(a student, their own document, only the assignment's own question ids,
clamped). Stored at `classes/{code}/assignments/{id}` and
`.../submissions/{uid}`. Ids are 12 characters and reach a path only through
`ASSIGNMENT_ID_RE`.

**The Stripe webhook never recorded a paid plan.** It wrote `users/{email}`
with `Bearer ${FIREBASE_SERVICE_KEY}` - a fixed key where Firestore wants a
short-lived OAuth token - and with `firestore.rules` denying all client
access, the write could not land. It goes through `api/_firestore.js` as the
service account now, lower-cased, which is what the 30-student cap reads.
Not verified against live Stripe: the next real Classroom purchase should be
checked in Firestore (`users/<email>.tier == "classroom"`).

**The look (Oct 2026, `apple-design`)**: `teacher.html` shares
`dashboard.html`'s tokens, spring curves (boot script in `<head>`) and dark
mode (`studyflow_dark`), with a translucent bar, one primary action ("New
assignment", top right - not repeated in the list), the class code as a
quiet card, a segmented tab control whose thumb slides on a spring
(`placeTabThumb`), and feedback on the press. No gold/silver/bronze ranks,
no orange streak flame, no green/red score pills: ranks are numerals, the
score distribution is one blue stepped down. The old token names
(`--soft`, `--green`, `--red`, `--orange`) are aliases into that palette
because the renderers still write them inline. `teacher-build.html` follows
the same dark mode and bar. The heading greets "Mr Okafor" whole
(`displayName`); taking the first word gave "Good evening, Mr."

**Tests:** `.claude/skills/morning-check/browser/classroom.html` →
`runClassroom()` - 116 checks. It loads the real `api/class.js` and
`api/webhook.js` as source and answers their Google calls with an in-memory
Firestore that speaks the REST shapes; then the real pages run in iframes
with their `fetch` pointed at that same API: a teacher builds and publishes in
`teacher-build.html`, students do it in `lesson.html`, the teacher reads it in
`teacher.html`. It fails on the code before each fix it guards (shown by
mutation: first try overwritten, the old queue, no key redirect).

**Not done yet (Phase 2):** a mastery grid (students × goals), reteaching
just the students who missed a goal, pre-test → assignment growth, reading
the teach-it-back answers on the results page, a weekly digest, Google
Classroom import/export, "Topics students struggle with" filled from
assignment results. **Not seen from a real model:** the goals call and the
assignment call have only been run against mocked replies - generate one on
the live site and read every question before telling a teacher it works.

## The dashboard (`dashboard.html`) — redesigned Oct 2026

Built on the `apple-design` skill: one primary action, springs, materials.
No sidebar any more. Top to bottom: greeting and the plan's name (a button -
it opens the plan switcher), the **Up next** hero, the **day-by-day path**,
and a side column of At a glance / Scores / Calendar / reminder / invite.

- **The hero says only what the session will really do.** "Opens with N you
  missed last time" reads `studyflow_missed_day_<i-1>`, which is what
  `buildQueue` actually opens with; "Resume Day N" only when
  `studyflow_timer_day` + `studyflow_seconds_left` say a session is open.
  The old "N questions due for spaced review" was dropped: nothing in the
  lesson read SM-2 due dates then. Since Oct 2026 `sfDueReview` does
  (see "Question lint, spaced review and pitch"); the hero still does not
  promise a count.
- **Session length is real.** The segmented control writes
  `studyflow_minutes`, which sets the lesson's timer, and the timer ends the
  session. The old time modal did this and was never opened.
- **Springs.** The head script samples a damped spring (damping ratio +
  response, Apple's parameters) into CSS `linear()` as `--spring*` and
  `--spring*-ms`; `SFSpring` runs the same maths in JS for anything a finger
  moves (the phone sheet: 1:1 drag, rubber-band, momentum projection,
  velocity handed to the settle spring). Content swaps run on a **timer**,
  never on an animation's `finish` - a background tab runs no frames, and a
  swap waiting on one never happened.
- **Deleting a plan has Undo, not a confirm box.** The plan is looked up by
  id when the row has collapsed; capturing its index first meant a second
  quick delete removed nothing.
- **A lost score is repaired on load** (`reconcileActiveCopy`): the results
  screen writes the score only into `studyflow_plan` until "Back to
  dashboard" is tapped. Completion and score are copied over; a score is
  never overwritten.
- The streak is alive until a full day is missed (it read 0 every morning),
  shows the longest run, and the mark is the monochrome flame. Scores are
  one blue with the latest bar solid; the calendar's exam day is a square
  among circles so it reads without colour. **No warm hue anywhere** -
  checked by scanning computed colours in both themes, not by grepping.
- The teacher's assignment banner sits OUTSIDE the plan view: inside it, a
  student who had joined a class but built no plan never saw it. "Join a
  class" is in the account menu and on the empty page (its old button id
  pointed at nothing).
- **The browser pane throttles animation frames while hidden**, so
  screenshots catch count-ups mid-way. Check values in JS after waiting.
- **Weak spots** (`renderWeakSpots`) answer "what am I bad at?", grouped by
  the part of the notes (`day.subtopic.name`, else the day title). Data:
  `studyflow_answer_log`, one line per graded card, written by `lesson.html`
  at the card boundary (`sfLogStart` / `sfLogFlush` around `showNextCard`
  and `endSession`). It does not hook the ~30 graders - it diffs
  `totalAnswered` / `correctCount`, so the log always agrees with the score
  pill. Pre-test cards are not logged. A question is placed by its TEXT, so a
  review of yesterday's miss counts for yesterday. Days before the log fall
  back to each question's SM-2 record (last answer right or wrong). A part
  needs 3+ marks and under 85% to be listed; a "hardest kind of question"
  line shows only when one type is 15+ points below the overall rate. The
  teacher's empty "Topics students struggle with" panel can be filled from
  the same log once the classroom is switched on.

## The Paper session with the Focus nav (`lesson.html`) — Nov 2026

**Three decisions, three days.** The owner first chose design B, "Focus",
from three live prototypes (`prototypes/lesson-redesign/index.html`: A Paper,
B Focus, C Desk - kept, so the comparison and the shared card contract in its
`engine.js` can be looked at again). Then Paper with Focus' nav. Then, the
settled version (Nov 19): *"paper buttons and icons, but animations from
focus and nav from focus. The nav bar should also be from the paper, clean,
no Duolingo vibe."* So a session is:

- **Focus' nav CONTENTS on Paper's bar** (below): a solid strip in the card's
  colour with a hairline under it, 40px icon buttons with a hairline border,
  a 4px progress track (max 520px, centred), the time in tabular numbers,
  the streak in a hairline chip. No 12px pill track, no shine on the fill.
- **A PAPER page**: a white card (24px radius, hairline, soft shadow) on a
  soft paper ground (`#f3f5fa`, dark `#0c0f17`), 720px wide; the question in
  DM Sans 600 (`.q-text`; Instrument Serif until Dec 2026) - emphasis is the
  Instrument Serif italic, never bold; the type chip a blue-tint pill.
- **Paper's buttons, flat**: hairline answer tiles (1.5px, 14px radius, a
  30px letter key; picked = blue tint + ring); Next and the in-card Checks a
  blue PILL with a soft glow (green or red after a verdict); Hint and Flag
  quiet text buttons; "Sure / Not sure" hairline pills; round flashcard
  arrows. **No edge under any button** - the 3-4px edges were the Duolingo
  look the owner rejected.
- **FOCUS PRESS** (the only Focus motion kept): every button sinks 2px on
  pointer-down (80ms) and springs back up with a small overshoot on release
  (`--fx-pop`, .36s). Nothing shrinks any more (most buttons scaled to .96,
  the nav icons to .92). One selector list carries it; add a new button
  class there. The sort chips set `transition:all .2s` inline, so theirs is
  `!important`. Reduced motion: no movement.
- **A footer that sticks to the card's bottom** (`position:sticky`, a hairline
  above it), not a bar fixed to the screen.
- **The verdict as a box under the answer with its border ALL ROUND** (2px:
  red for wrong, green for right, blue for a note; the label is serif).
- **Dark mode's own `.card-header` rule** (a blue slab, `body.dark
  .card-header:not(...)`) is more specific than the layer's - it is
  overridden by name, or the lesson and deck titles sit on a blue bar.

It is a LAYER, not a rewrite: the CSS block "FOCUS" at the end of the
stylesheet plus three hooks next to `renderCard` (`sfFxProgress`, `sfFxMark`,
`sfFxPad`). Every id and class the ~30 renderers and the tests use is
unchanged (`#feedback-box`, `#btn-next`, `.card-header h2`, `.q-option`...).

- **The nav is the page's own `<nav class="fx-nav" id="sbar">`**, not
  `sf-nav.js`: close (to the dashboard), ONE progress track (the session,
  `cardIndex / sessionCards.length`), the time as a chip, the monochrome
  streak, and a menu holding the score (`#score-pill`), dark mode
  (`#dark-toggle`) and "End session early". No logo, no lesson title. It keeps
  `.time-bar-wrap`, `#time-label` and `#time-bar` (the track is hidden; the
  chip turns amber/red off its `warning`/`critical` classes) - the timer code
  and two tests use them. `.end-btn` is hidden; the menu ends the session.
- **A question names its type once**, in the `.q-type-label` chip.
  `sfFxMark` sets `data-fx="q"` on question cards and the CSS hides their
  blue header (badge + day title / "Complete the answer"), except as a small
  tag on a review, retry or retest (`data-fx-tag`), and except the equation
  card, whose h2 IS the instruction ("Solve for x") and is shown as the stem.
  Lesson, deck, welcome and review cards keep their h2 as a serif title.
- **The card must keep `overflow:visible`.** `overflow:hidden` makes it its
  own scroller and the sticky footer stops sticking. `#session-card` (the
  wrapper) keeps no animation of its own (its inline `fadeUp` ends on a
  transform); the `.session-card` inside arrives with `sfCardIn`, which ends
  on `none`. The verdict was a `position:fixed` tray in the Focus version, and
  a transformed ancestor turns fixed into "fixed to that ancestor" - nothing
  inside the card is fixed any more, so that trap is gone, but do not make a
  fixed element a child of the card without remembering it.
- **A verdict is brought into view** (`sfFxPad`, once per showing,
  `scrollIntoView({block:'nearest'})` with `scroll-margin-bottom` on the box)
  because on a tall card the sticky footer would sit over it. `sfFxPad` also
  measures the footer into `--fx-pad`, which only the tutor button reads.
- **The fill-in sets `line-height:2.2` inline**; at the serif size that put a
  blank line between the two lines of the question, so `.q-text[style*=
  "line-height"]` is forced to 1.3.
- The button fill's white text sits on `#3a6ee8`, not the brand `#4a7cf6`
  (3.8:1). The `.sfwb-explain` text link is not a pressed button and keeps
  its own hover.
- In-card Check buttons (`.fill-submit`, `.write-submit`, the classify and
  sequence checks) stay where the renderers put them, as Paper pills.
- **Looked at, not measured**: this pass was checked on real page loads at
  desktop and 375px in light and dark (true/false, multiple choice, fill-in,
  classify, write, the lesson card, the flashcards; a wrong verdict and a
  right one), and the suite subset named in the commit. A pane that is hidden
  throttles transitions, so a screenshot can catch a tile mid-colour.

## The session's look and motion (`lesson.html`) — Oct 2026

**Superseded in part by "The Paper session with the Focus nav" above** (the bar, the card shell, the feedback, the button press). What follows still holds for motion and press feedback.

The apple-design pass, after the dashboard. Styles, the top bar's markup and
a few small functions changed; no renderer, no queue logic, no class or id a
test reads.

- **One session bar** - since Oct 2026 it is `sf-nav.js` in app mode (id
  `sbar`), the same bar as every page: logo (to the dashboard), time left in
  the middle, score, streak, theme, "Dashboard" (hidden on a phone, where the
  logo is the way out). Still a `<nav>`, and the time bar keeps
  `.time-bar-wrap` - two tests pin both with `position:static`. The critical
  time bar no longer pulses.
- **Cards move like a stack.** `.session-card` arrives from the right
  (`sfCardIn`, a spring); the card you finished leaves to the left. The
  leaving card is a copy in a **shadow root** on `document.body`
  (`sfCardGhost` / `sfCardLeave`, next to `showNextCard`): `renderCard`
  still swaps the real card synchronously, and nothing that queries the page
  can see the copy - the tests count `.q-option`, `svg`, `text` and buttons
  document-wide, and a plain clone doubled every count for 260ms. Its CSS is
  every `<style>` on the page with `body.dark` rewritten to `:host(.dark)`
  and all animation off. Skipped in a hidden tab and under reduced motion;
  removed on a timer, never on `finish`.
- **Press, not hover.** Every control answers on `:active` (scale .96-.985,
  spring back). All the 2px hover lifts are gone - motion the design system
  does not have, and sticky on a phone.
- **An answer writes its mark**: `::after` on `.correct-ans` / `.wrong-ans`
  draws a tick or cross left to right, so the right answer revealed after a
  miss gets one too. A pseudo-element: `textContent` and "Your answer" are
  unchanged.
- **Off-palette colour removed**: milestone icons (an amber star, an orange
  gradient flame, a purple bolt) are white on the blue; confetti is blues,
  ink and the correct-green - it had amber, purple and RED, at the moment of
  getting it right. The recap is a card, not a green slab (green means
  "right"), and its heading no longer reads "> 10-Minute Recap".
- Springs come from the boot script (`--spring*`, the dashboard's curves);
  the flashcard turns on one too. Dark mode is applied before first paint.
- **Instrument Serif's "1" is an "l" with a flag** - "1m studied" read as
  "lm" in the results tiles. Numbers that sit next to letters stay in
  DM Sans.

## Smooth scroll and the two showcases (`sf-smooth.js`, `index.html`) — Oct 2026

The owner asked for the scroll feel of Wispr Flow's site: "really smooth, like
120 or 240 Hz", and for the two pinned scroll sections, which were "good but
kind of boring", to be redone with the `apple-design` and `10k-websites`
skills. Wispr was looked at directly: GSAP ScrollTrigger, every scroll-linked
value eased (lerp ~0.16), corners scrubbed by distance to the screen edge, a
step list with a moving bar, a snap when the scroll stops, and a fan of cards
at the end.

**`sf-smooth.js` is the smooth scroll** (Lenis-style, written here, ES5, no
library). A wheel delta moves a target; each display frame the page moves
`LERP` (0.1 at 60fps, dt-normalised) of the way there, so the page never stops
between wheel notches. It cannot add frames a screen does not have - what it
removes is the stepping, which is what made 60Hz look like 60Hz; a 120Hz
screen gets 120 updates with the same feel. Measured in the pane: three wheel
notches become one glide with no frame standing still, and a 4s glide through
either showcase holds 16.7ms frames (p95 17.7ms).

- It scrolls the REAL document (`window.scrollTo`), so sticky pins,
  IntersectionObservers, anchors and the scrollbar all keep working. Never
  swap it for a transform-on-a-wrapper library; every pin on the page breaks.
- **Off for touch** (needs `(hover: hover) and (pointer: fine)`) and for
  reduced motion, live. A finger already scrolls with the system's physics.
- Leaves alone: keyboard and scrollbar (re-read afterwards), pinch zoom,
  sideways wheels, any box that can still scroll itself
  (`data-sf-native-scroll` forces that), and a page with overflow hidden.
- **It turns CSS `scroll-behavior: smooth` off** (inline `auto` on `<html>`)
  while active: left on, the browser animates every `scrollTo` the engine
  makes. In-page `#` links are glided by the engine instead, with the hash
  pushed and focus moved as a native jump would.
- `SFSmooth.on(fn)` runs in the same frame as the write. `index.html`'s
  `Scrub` uses it (`Scrub.sync`) so pinned scenes are never a frame behind,
  and its follow is quicker while the engine is on (`soft()`): easing a scene
  on top of an eased page made it trail like something on a rope.

**Why it works and Features are one scene now (Oct 2026, copied from Wispr
Flow's scroll; the owner: replace the first scroll animation, drop the student
feedback section, and make it transition into the second screenshot).** CSS
block "WHY IT WORKS + FEATURES", script block "Why it works (a wall of
findings), and the sheet of features that covers it". The old rail / odometer /
night sheet / card stack / fan and the whole Testimonials section ("Students
are scoring higher") are gone.

- **The research scene** (Dec 27, replaces the six-card diagonal wall; the
  owner: make "What the research says" better) - `#wo` 600vh, sticky
  `#rs-stage`, script `Research`, classes `rs-`. ONE page of 100 words about
  the heart, drawn on a canvas, acts it out: it splits into "Reread" and
  "Tested" and words fade to exactly 40 and 61 (no score is shown before the
  fade ends; the study never measured a 100%), piles up as "One night", sorts
  Monday to Friday (each day's words land together), becomes 100 problem tiles
  that flip from one kind at a time to mixed, and ends as a study week beside
  the three findings that have no honest picture. The words are real HTML
  (`.rs-act`); every canvas position comes from the scroll progress, which is
  `-top / (height - 2 * vh)` because the last screen is the sheet rising.
  Reduced motion: each act's words, then a still picture.
  **Smoothness (the owner: "much, much smoother"), keep these:** each phase
  gets 10-12% of the run (about 40vh) with a gentle smoothstep, and each word
  most of its phase; the scene has its own longer follow (`Scrub` item
  `glide: .14`, `eps: .0001` - lower than .14 trailed the scroll by up to
  1.5s); words are painted once into an ink and a pale picture and
  only moved (never `fillText` at a changing size: it shimmers); sheet shadows
  are made once; the two pages are the first page moved and shrunk, so nothing
  rewraps; headlines change with CSS transitions, not with the wheel. A wheel
  notch moves a word about 18px a frame (p95 35px; it was 112 and 226),
  measured by tracking each of the 100 words itself. Claims: only what
  each study found (Roediger and Karpicke 2006, Cepeda 2006, Taylor and
  Rohrer 2010, Kornell 2009, Fiorella and Mayer 2013, Gais 2006).
- **The curtain** (`#rows-sheet`, `margin-top: -100vh`, so it overlaps the last
  screen of the research scene): a light sheet rises over the pinned stage; its top
  corners flatten from 72px to 0 as it arrives (`--rt`, **unitless: the CSS
  does `calc(var(--rt) * 1px)`** - writing "71px" into a `setVar` made the radius
  invalid and the corners never showed), and the stage dims and sinks back
  (`--cv`). **The stage sits exactly under the sheet's first screen**, so the
  sheet may only turn see-through (to let the page's ruled paper show) once the
  stage is `visibility: hidden` (`.is-covered`, set together with `.is-docked`).
  The fade-out is only on `.is-docked`, so scrolling back up is instant.
- **The features are ONE pinned stage that swaps as you scroll** (`#fx-outer`
  400vh, sticky `#fx-stage` inside the sheet; the owner: the six tall rows felt
  too long, "make it shorter so that as you scroll it changes"). Seven faces
  (`.fx-face`: the six features, then "Start with one plan.") are stacked in
  `#fx-body`; `applyFx` uses a detent (`e = sum of smooth(u, b-.22, b+.22)`, `u =
  p * 6.8`) so each holds for most of its ~44vh and turns quickly. **Fade
  through, never overlap**: opacity is `clamp((.5 - |d|) / .2)`, so the old face
  is out before the new one is in (two at once read as a double exposure; an
  earlier overlap was visibly messy). The picture moves 46px and the words 66px
  per unit so they part as they swap. A row of six step buttons under the
  heading shows where you are (`aria-current`) and jumps to a feature. The CTA
  is the seventh face (it still says the tutor and insights come with VIP).
  The research scene is 600vh and the features 400vh.
  The stage's `padding-top` clears the nav (86px).
- **`Scrub` items can opt in to `snap: true`**: their first measure sets `shown`
  directly, so a scene first seen part-way through (a reload, a link, a jump)
  starts there instead of sweeping in from 0.
- **Below 1000px both scenes stay pinned (Nov 2026, the owner)**, sized for a
  phone: below 860px the research words sit above the canvas (on a narrow
  canvas the two pages and the five days stack), and the features are one
  column with the step buttons as a sideways row that follows the current one.
  **A step button jumps, it does not glide**: the stage dips out for 140ms, the
  page moves with `scroll-behavior` forced to `auto` (the page's CSS `smooth`
  otherwise animated it and played every feature in between), and the fx
  Scrub item is snapped (`fxItem.seen = false` + `Scrub.sync`).
- **With reduced motion** (`staticMode()` in the script, which is now reduced
  motion ONLY): no pin, no parallax. The findings are cards in a
  column on night (`--o` orders the lead cards first), the features are stacked
  (picture above words), and the light sheet just overlaps them with 32px corners. Switching modes live calls `resetShows()`,
  which removes every inline value the scroll wrote.
- The nav is navy while the stage is under the bar and turns white when the
  sheet reaches it (`navTone`).
- Look at it, don't just run it: headless Chrome through the real wheel path,
  screenshots at p = 0, .35, .55, .7, .85, 1 of `#wo`, then each row centered.

- **Glitch pass (Oct 2026, "sometimes it is glitchy").** A JS-driven scroll is
  only as smooth as the main thread - native scrolling carries on while the
  page is busy, this does not - so every long task on the page is a freeze.
  Found and fixed, each measured:
  - **A trackpad swipe lost events to the browser.** The engine left a wheel
    event alone when its sideways part was bigger than its vertical part, and
    a trackpad swipe is never purely vertical. Those events scrolled natively
    while the rest were eased: in a test swipe a third of the events went
    native, the page jumped 41-43px in single frames and part of the travel
    was dropped. Now only a clearly sideways gesture (3x) is left alone.
  - **A late frame lurched.** `dt` was capped at 64ms, so the first frame after
    a stall covered four frames of distance at once. Capped at 34ms it carries
    on instead.
  - **Offsets are written on a device pixel** (`snap`), so a pinned scene does
    not shiver by a pixel against its sticky stage.
  - **The hero's four day cards compiled their shader and uploaded their
    textures in the middle of a scroll** (hidden until about 63% down the
    hero, a different program from the paper sheets'): 3 programs and 8
    textures at load, 4 and 12 once the cards appeared. `prewarm` (end of
    `populate`) compiles and uploads everything up front, one step per frame.
    `__sf.hero()` reports `warm`, `programs` and `textures`; programs must
    not rise when the cards appear.
  - **`Scrub.tick` interleaved reads and writes** (each item's style write
    made the next item's `getBoundingClientRect` recalculate layout). All
    measures now run first, then all applies: main-thread cost per frame fell
    about 25-30% over a full scroll (median 3.3 to 2.3ms).
- **How to measure scroll smoothness when the browser pane is hidden** (it is
  throttled to ~3 frames a second whenever the Claude window is covered, and
  every `rAF` measurement is then meaningless): drive a separate headless
  Chrome over its debugging port - `Emulation.setDeviceMetricsOverride`
  (1280x800, scale 2), `Input.dispatchMouseEvent type=mouseWheel` for the real
  wheel path (or `Input.synthesizeScrollGesture` for touch), record `rAF`
  deltas in the page, and `Tracing.start` for what ran in a slow frame.
  **Use a fresh `--user-data-dir` per run**: a warm profile keeps compiled
  shaders and hides first-visit stalls. A stdlib-only Python client is ~60
  lines (raw websocket, `PUT /json/new`). On this Mac the page held 16.7ms
  frames everywhere except rare one-off 80-150ms stalls in the first run of a
  Chrome instance; the GPU side of headless Chrome is not representative, so
  heavy `backdrop-filter` over the live WebGL hero (nav, glass buttons) is the
  next suspect on a slower machine and could not be measured here.

## Our story and Plans (`about.html`, `pricing.html`) — Liquid Glass, Oct 2026

The apple-design pass on the two marketing pages still on the old white-bar
look. They share `index.html`'s notebook paper, fonts, one blue and footer,
and add its glass. The pages are self-contained, so **both carry the same
block of CSS, the same footer markup and the same shared script** (head spring
curves, reveals, pointer light). A change to that block is a change to both
files. **The nav is not in that block**: it is `sf-nav.js`, see "The site nav".

- **What "glass" is here** (`.glass`): `backdrop-filter` blur 18px + saturate,
  a 1.5px inset highlight along the top, a 1px rim ring (`::before`, a masked
  gradient: white, clear, white) and a deep soft shadow. Pro (`.blue`) and
  VIP (`.night`) are the same glass tinted, not different cards. Their fills
  stay at .92-.94 opacity on purpose: white text has to hold 4.5:1 even where
  the light behind is brightest, and every lighter fill failed it.
- **Glass needs something behind it.** On flat paper it reads as a white card,
  so each section carries an `.aura` of soft blue radial gradients (no blur
  filter, so no cost), and the ruled paper is `position: fixed` so glass
  scrolls OVER it. **An aura must fade out inside its own box**: a gradient
  that runs past the box is cut flat and shows as a hard horizontal seam
  across the page. `.aura` has a vertical mask for exactly that.
- **Never put an opacity transition or animation on an ancestor of glass.**
  An element with opacity < 1 is a *backdrop root*: glass inside it blurs only
  what is inside it, which is nothing, so it flashes flat until the fade ends.
  Reveals (`data-reveal="glass"`) therefore sit on the glass itself and bring
  its blur and scale up with its opacity. For the same reason `index.html`'s
  nav fades in with `backwards`, not `both`. The CTA's day cards float with the
  `translate` property so `transform` stays free for their entrance.
- **Never light glass on light glass.** Buttons inside a card are solid
  (`.btn-outline`, `.btn-light`, `.btn-blue`), chips inside a card are solid
  `--blue-soft`, and text on glass is `--ink-3` at weight 500, not a flat grey.
- **The light that follows the pointer** (`.live` panels, fine pointers,
  motion allowed): a highlight moved with `transform`, UNDER the content, so
  tracking never repaints the panel and never washes out text.
- **Reduced motion, reduced transparency and `prefers-contrast: more` are
  three separate switches.** The last two make every surface solid, and so
  does `@supports not (backdrop-filter)`, so a browser without it never gets
  see-through glass with sharp text behind it. Neither page has a dark theme
  (neither did before); `studyflow_dark` is not read here.
- **Pricing behaviour is unchanged, the markup is not.** `checkout(priceId)`
  posts `{priceId}` to `api/checkout` with the sign-in token (Oct 2026: a
  visitor goes to sign up first - see "Paid plans are the server's"); the ids in `PRICES` must stay
  in that file's allowlist. What did change: `alert()` is a toast (the
  server's error goes in as text, never markup); the dimmed sheet is not left
  up when Back from Stripe restores the page (`pageshow`); a second click
  while one is in flight does nothing; the current plan is marked for every
  tier (it was Pro and VIP only, by button index); and a visitor's Free
  button is "Start free" (it said "Current plan" to someone with no account).
  **"Downgrade" opens Manage plan** (Stripe's Customer Portal, Oct 2026 -
  see "Paid plans are the server's"); it used to point to Contact. Classroom is a wide panel under the three
  plans: it sat alone on a second row of a three-column grid.
- **No made-up proof on the marketing pages (Nov 2026, the slop pass).** The
  landing's "2,400+ students / 4.9 rating" and its "Trusted by students at
  Harvard Extension, UCLA..." marquee were invented; the strip now states
  true counts (24 question types, 6 file types, 1 free plan a month) and
  "Built at Punahou School". Also removed: "60 seconds" (a plan takes ~40s a
  day), the "Predicted exam score" (nothing computes one), pricing lines for
  things every free session has (teach-it-back, spaced review, fill-ins),
  "Priority/VIP support", "Most popular" badges, and the School tier's
  "admin dashboard" (it is 200 students, nothing more). Our story was
  rewritten without template lines; it has no em dashes. A claim goes on
  these pages only when the code or a cited paper backs it.
- **The browser pane throttles frames while hidden** (about 1 fps), so reveals
  finish late in screenshots. Add `.in` to every `[data-reveal]` and wait, or
  check values in JS.

## The site nav (`sf-nav.js`) — one bar on every page, Oct 2026

Terms, Help, Privacy, the Parent view, Our story and Plans each had their own
top bar - white bars of three kinds, and a capsule variant - so every click
changed the nav. **`sf-nav.js` is now the nav for all of them.** A page loads
it as the first thing in `<body>`, `<script src="sf-nav.js"></script>`, and the
nav appears where the tag is (after the skip link, on pages that have one).

**The look (Oct 2026, the owner: "blocky, like Wispr Flow's and Wix's - liquid
glass with another thing around it makes it look bad"): ONE solid block.**
No `backdrop-filter`, no glass, no pill around the links, no sliding lens.
The bar is `#fdfdff` with a 1px border and 14px corners, floating 10px from the
top (max 1240px wide); the links sit straight on it (`.nav-links`, no
container), the page or section being read is a filled `#e3ecff` block with 8px
corners (`aria-current`), "My Dashboard" is an outlined 10px block and "Build my
plan" a solid blue one, both 40px tall. **The bar matches what is behind it** (the owner: "the background is dark but
the floating bar is white; a transition from one color to white would be
nice"): on `index.html` it is navy (`.on-dark`: `#181f3d`, white text, a faint
white border) over the dark hero and over the night "Why it works" sheet, and
fades to white (0.4s) once the picture behind it has turned light. `navTone()`
decides, from where the hero and `#wo` are and the hero's `day` (is-day flips at
day > .5, when the daylight behind the bar has crossed half-way), and toggles one
class when the answer changes - nothing is written per frame. The page opens
dark (the class is in the markup, so no white flash). Every other page is paper
behind the bar, so `sf-nav.js` stays white. The old per-button `lit` / `on-light`
daylight maths is gone. **Do not put
a container around the links again** - that was the complaint. The links hide
below 1080px (no overlap at 1081: 99px clear), "My Dashboard" below 640px, and
on a phone the bar is 8px from the edges, 52px tall. The hero's own
`.btn-glass` ("See how it works") is a button, not the nav, and is unchanged.

- **`index.html` keeps its own copy** (it sits inside the hero page and uses the
  page's own tokens). **Change the nav in `sf-nav.js` AND in `index.html`.** Its
  script only marks the section being read (`aria-current`); it no longer drives
  any colour.
- **It is a script, not a stylesheet**, so the CSS lands in the same moment as
  the markup: a `<link>` added by a script is not render-blocking and the nav
  would flash unstyled. It carries its own fonts - Terms and Privacy never
  loaded Inter, so the logo fell back to the system font, and no old page
  loaded DM Sans 700 - and pins everything it draws (font, size, line-height,
  colours), because the pages have their own `nav {}` and `a {}` rules and
  different body line-heights (Terms is 1.7). A page must not keep its own
  `nav {}` rule: delete it, or it leaks into this one.
- **A page clears the nav itself.** It is `position: fixed`, so it takes no
  room; the bar's bottom edge is at 66px (10px + 56px), and the page leaves room for that (the Terms card moved from
  `margin: 3rem` to `6.5rem`, Help's hero got more top padding).
- **It does not animate in.** `index.html`'s nav slides in once on arrival; on a
  page you clicked to, a nav that re-enters every time reads as a different nav.
- **The current page** comes from the address, or from `data-current` on the
  tag (Help, Our story and Plans set it). Terms and Privacy are footer links,
  not bar links, so nothing is marked.
- A signed-in student's "Build my plan" goes straight to `app.html`, for every
  such link on the page, once the page has loaded: the script runs before the
  page's own buttons exist.
- **The sign-in pages do NOT load it** (Oct 2026, the owner's call: a
  marketing nav on a sign-in form is a distraction). `login.html` and
  `teacher-login.html` carry their own logo and Home pill on the dark panel.
- **The app pages use it in app mode** (`app.html`, `dashboard.html`,
  `lesson.html`, `teacher.html`, `teacher-build.html`). Their four bars had
  four logo sizes, three colours and a different button on each. Now:

  ```html
  <template id="sf-nav-controls"> ...the page's own buttons... </template>
  <script src="sf-nav.js" data-mode="app" data-home="dashboard.html" data-id="topbar"></script>
  ```

  Same solid bar, logo and button styles as the site pages (full width and flat at
  the top of the page, since it takes room in the layout instead of floating) (measured
  equal on all of them at 1280, 375 and 320), but **sticky**, so it takes
  room. The template's children are MOVED onto the right before the page's
  script runs - ids, inline `onclick` and delegated `data-action` still
  work; one marked `data-sf-slot="mid"` goes between the logo and them (the
  session's time bar). `data-home` is where the logo goes (the dashboard, so
  a learner mid-session does not land on the marketing page); `data-id` is
  the id the page's script already looks up (`topbar`, `sbar`).
- **Controls use the nav's button styles, not their own**: `.nav-dashboard`
  (outlined pill), `.nav-cta` (solid), `.nav-icon` (38px round), `.nav-chip`,
  and `.nav-wide` for anything to hide on a phone. Page CSS cannot override
  them on equal specificity - the nav's `<style>` comes later in `<head>` -
  which is why the Teacher chip uses `.nav-wide` rather than a page rule.
  A page must not style `nav` itself: every app page's `nav {}`,
  `body.dark nav` and `.logo` rules were deleted.
- **Dark mode** follows `body.dark` (app, lesson) or `html.dark` (dashboard,
  teacher pages): the same bar, night-coloured.
- **The logo keeps its mark and drops its word** only where the controls
  need the room: on a phone when there is a mid slot (the lesson, so the
  timer fits), and at 360px or less on any app page.
- **What is not on it**: `index.html`'s hero
  state (white on navy until you scroll - its own copy, deliberately).
- **On a phone the nav is just the logo and "Build my plan"**, exactly as on
  `index.html`, so a signed-in learner has no link back to the dashboard from
  these pages (the old Pricing, Terms and Privacy bars had one). Fixing that
  is a change to both files.

## Browser zoom is a SHORT screen, not a phone (Nov 29)

Zoom does not add pixels, it removes them: a 1280x650 window at 150% is an
853x433 page - narrower than the "phone" breakpoints and far too short for
what they stack. That broke the landing page's features (picture shrunk to a
stamp, words and step buttons on top of it), stacked the three plans one per
screen, pushed the opening buttons off screen at 175-200%, cut "Sign out"
off the dashboard's account menu and left the tutor 30px to talk in.

- **A layout rule keyed on width must ask about height too.** Short-window
  blocks: `(min-width: 560px) and (max-height: 640px)` on the landing page,
  `(min-width: 601px) and (max-height: 640px)` in the lesson, `max-height:
  600px` for both top bars (`sf-nav.js` and index's own - change both).
- The phone hero (CSS and `TALL` in the script, the same query) is for tall
  screens only; a narrow short window keeps the side-by-side one.
- Three plan cards stay side by side down to ~700px.
- **Pictures are not shrunk when the window is short**: somebody zoomed in to
  see them. The lesson footer fades what scrolls under it.
- Check it with `test_zoom.js`. To look: a viewport of W/zoom by H/zoom is
  exactly what the browser lays out.

## Rings and round icons (Nov 29)

The owner: "some of the circles are misaligned. That cannot happen." Two
causes, both invisible in the code:

- **A round-capped line of ZERO length still paints a dot.** A brand-new
  plan's ring (0/7) and the landing page's hold-to-build ring wore a stray
  blob at the top. Any progress ring hides its stroke at zero
  (`stroke-opacity`); a new one must too.
- **An icon is centred by its drawing, not its viewBox.** The tutor mark is
  drawn from y3 to y27 in a 40 box, so it sat 3.5px high (`viewBox="0 -5 40
  40"`).

- **Words inside a ring must fit its INNER circle on a phone.** At 72px
  "days done" ran over the ring; it is 88px there now, and the caption has a
  max width so a longer translation wraps. Look at the phone size.

Check by measuring pixels or `getBBox`, never by reading the CSS.
`test_circles.js`.

## Translate - `sf-translate.js`, `api/translate.js` (Nov 29)

A translate button in the dashboard's top bar and "Translate" in the lesson's
⋯ menu. 13 languages plus English; the choice is `studyflow_translate`
(global, like dark mode) and each translation is cached per language in
`studyflow_tr_<code>`. Signed-in only; each call counts toward the daily
`ai` cap.

- **Words change in place, elements stay.** A sentence with bold words or a
  blank is sent whole with `<0></0>` tags; a reply that loses a tag leaves
  that sentence in English. Model text only ever becomes text nodes.
- **Anything that READS the lesson's text must use `sfOrig(el)`** (or
  `SFTranslate.original`). True/false compared a button's textContent to
  "True"; translated, the right answer was never marked. An `<option>` with
  no `value` gets one pinned before its words change.
- **Never sent**: names and emails (`translate="no"` - add it to any new
  place that prints one), pictures, equations, symbol and accent keys, the
  tutor.
- **Language lessons (Dec 22)**: the questions, instructions, buttons and
  feedback ARE translated; what is being learned is not. Kept as written in
  a language lesson (`SF_TRANSLATE_HOLD`): answer choices, tiles and
  sentence pieces (`KEEP` in sf-translate.js, plus `.sft-keep` and any
  element with `lang`), the fill-in sentence, and any quoted phrase in a
  question (sent as `<n/>`, so it never leaves the page). `.sb-meaning` is
  the exception: it is the meaning, so it is translated. The endpoint gets
  `studying` (subject: day title) and tells the model to keep words in the
  language being learned. Saved words for language lessons sit under their
  own cache keys. Read-ahead skips the cards there. The Feynman feedback is
  written by the model in the chosen language (its text nodes are not
  simple enough to translate in place); headings stay English for parsing.
  **A new kind of answer tile in a language lesson goes in `KEEP`**, or it
  gets translated and gives the answer away.
- Typed answers are still graded in English; the list says so.
- Hawaiian and Samoan are left out on purpose until someone who reads them
  has checked what the model writes. **Not seen from a real model at all**:
  try a lesson in two languages on the live site.
- Labels inside pictures stay in English.
- **No waiting on a new page (Dec 2).** It used to ask only once a page was
  showing: about 2s on every page. Now saved words are painted inside the
  MutationObserver (before the first frame), the words on screen go in small
  calls side by side, and `window.SF_TRANSLATE_AHEAD` (lesson.html) hands
  over what is coming: the open lesson's other parts, the next cards and the
  page's fixed labels, translated one quiet call at a time. **Only while a
  language is chosen.** One call goes alone until one has worked, so a 401
  or 429 costs one call. **A new fixed label on the lesson page goes in
  `LABELS`**, or the first page showing it waits. The first page after
  choosing a language still waits. Costs about 50% more text sent (mock
  lesson: 3.0k to 4.4k characters, 7 calls to 10). The dashboard has no
  read-ahead.
- **A failed call never switches translation off (Dec 22).** It used to:
  one failed call (the model busy, a slow or badly shaped reply, a dropped
  connection) set a flag that stopped every later call, so in a Korean
  lesson only the ⋯ menu (the first call) was translated and every card
  after it stayed English. Now a failed batch is tried again, split in half
  on a bad reply, and after three tries left in English for 45s; a 503 or
  504 drops to one call at a time for 20s. Only a 401 ("Sign in again") and
  the daily limit stop it. Haiku translated all 26 real batches of a lesson
  correctly when replayed, so the fault was the page, not the model.
- **Translate has its own daily allowance** (`DAILY.translate`, free 400,
  pro 800, VIP and up 1500). A translated lesson is about 25 small calls; on
  the `ai` count a few lessons used up the day and the next plan could not be
  built.
- **No words in CSS `content:`.** "The idea" on the teach-it-back card was a
  `::before` and could never be translated; it is a `.fy-label` span now.
  The tutor (`.chat-panel`) is still left in English on purpose.
- `test_translate.js` covers it (Korean on every card type, a busy and a
  bad reply, a 401, the walkthrough sheet).

## The phone tab bar and the lesson's opening (Dec 18, branch `tabbar-lesson`)

- **Tab bar (`dashboard.html`, "TAB BAR DRAG")**: iOS 26 liquid glass. A
  capsule of four tabs (Today, Plans, Progress, Account) plus New plan as its
  own glass circle (Apple: a tab bar is for places, not actions). Outline
  icons, filled when chosen. The lens is placed in px (`--lx`) by
  `tabLensTo`; press and slide moves it 1:1 with rubber-banding, and the
  release is projected and sprung with the finger's speed. **Nothing opens
  until the finger lifts.** A slide's trailing click is swallowed. CSS glass
  (`--lg-*` tokens, both themes), never a canvas copy of the page.
- **"The big idea" (`lsnProse`)**: the first sentence of `day.content` set
  large on its own, the rest two sentences at a time, the lesson's own key
  terms and concept names in bold (plurals and -y/-ies). Escaped, then only
  `<strong>` added. Works on saved plans; the prompt's rule 3 now asks new
  plans for short plain sentences with the whole idea first.
- **How it works / Key ideas**: `.lsn-steps` rail and `.lsn-idea` cards;
  model text is escaped now (it went into innerHTML raw). Concept icons only
  when they tell the ideas apart.
- **The hub ("a nucleus with four legs", the owner) is gone from the lesson
  picture**: `concept` and `parts` draw `buildIdeas`, one tile per idea with
  its picture or number, name and meaning (`dgDetails`, from the day's own
  definitions), 320 units wide so it reads 1:1 on a phone. `buildHub` is kept,
  unreached.

## Question lint, spaced review and pitch (Oct 2026)

Merged to `main` 2026-10-17 on the owner's word. Tests: `test_lint.js` (pure, runs under Node or JSC) and
`test_review.js` (page loads); both fail on the code before.

**The lint** (`sf-questions.js`, "QUESTION LINT"), run by
`sanitizeDayQuestions` on every plan day and teacher card, and by the top-up
(`lintQuestion` per card, then `lintDay`):

- **No key means no card.** A missing or out-of-range `correctIndex` was set
  to 0 - graded against option A - and a TF with no key became True. The key
  is recovered from `correctLetter` / `answer` / `correct` text first; only a
  card with none anywhere is dropped.
- **No junk options.** Lists were padded to four with "Option 3", "Option 4".
  Two real options stay two (every renderer filters empties). "All / None of
  the above" and "Both A and B" are removed (their meaning was their
  position, and options now move); as the KEY, the card is dropped. A
  distractor that is the answer reworded, or a repeat, goes.
- **Options are shuffled and the keys dealt across A-D** (`lintSpread`), so
  the model's position habit no longer reaches the learner.
- **The same stem twice in a day** (same type, 85% word overlap) is cut.
- **Flags, never drops**: `answer-longest` (the key is 1.6x the longest
  distractor), `tf-all-true` / `tf-all-false`. They sit in `q._lint` for
  the review page.
- **A teacher's own edit** (`sanitizeDayQuestions(day, {edit:true})`, from
  `applyEdit`) keeps their order and an "All of the above" they wrote; the
  key check still applies.
- **In the top-up the lint runs BEFORE `normalizeQuestion`**, which sets a
  missing key to 0 and so makes a keyless card look graded.

**Review it by eye:** `/__h/questions.html` on the harness server - paste a
raw model day or a saved plan; every question is shown with its key and
flags, and every dropped one with why. This is where real-model output
should be read (see Open items).

**Spaced review** (`sfDueReview`, block 1 next to `getDueQuestions`).
`updateSM2` ran on every answer and nothing ever read the result. Now up to
3 questions from EARLIER days of the plan whose SM-2 date has passed are
spread through the practice run as review cards (`isReview`, `isDue`),
least-learnt first, then most overdue - before the reading sets, which go
last. Copies, deep-cloned. Never on day 0, never in an assignment, never a
question already in the session, only types that render whole
(`DUE_TYPES`). Gaps closed with it:

- `updateSM2` returns early in assignment mode (`studyflow_sm2_*` is not in
  `ASSIGN_KEYS`, so homework was scheduling the learner's own reviews).
- **`recordRight()`** - the graders that count a right answer themselves
  (graph, scaffold, errorspot, sentence, sequence, match, classify) never
  told SM-2, so those cards were only ever scheduled after a miss.
- The classify grader never called `recordMiss` at all: a missed sort was
  not in "What to study more", the review store or SM-2.
- `recordMiss` now counts toward "Let's slow down a bit", same rule as
  `handleResult` (pre-test excluded).

**A review ends, and is not asked twice** (Oct 2026, the owner: after the
review "it shows that you have finished the review part, and then it gets
back to the actual lesson"). Both review blocks - yesterday's misses before
the welcome, and the mixed review every third day after the flashcards -
open on an intro card and close on a done card (`review-done`,
`interleave-done`, `sfReviewDoneCard`): "Review finished", the review's own
score ("2 of 3 right", from the score noted when the intro was shown; the
two cards share one `block` object), "Everything from here is new", and the
lesson that comes next by the welcome card's own title. The mixed review
had no end and **asked yesterday's misses a second and third time** (they
are in every earlier day's list); it now skips anything the day review
asked. Leaving and coming back rebuilds the queue, so a finished review is
remembered (`studyflow_reviewed` = plan id | day, written by the done card)
and not asked again: the welcome card says "Your review is already done".
Never in an assignment. `test_review_return.js`, fails 8 ways on the code
before. Due-review cards (`isDue`) are spread through practice and have no
block - each wears the "Review Question" header.

**The answer log keeps the miss** (`sfLogFlush`): `w` what was answered,
`r` what was right (`correctAnswerText`), 80 chars each, on misses only.

**The top-up follows the learner:**

- `sfWeakLine()` adds rule 9: this plan's last few misses, as the question,
  their answer and the right one (≤560 chars, quotes flattened), asking for
  the same ideas from a new angle and their wrong answers as distractors.
- `sfAdapt` (from `sfLogFlush`, so every graded card counts and the pre-test
  does not): three right in a row raise `sfLevel` a step (max +1), two
  missed lower it (min -1). `sfLevelRule()` replaces "Vary difficulty" with
  "mostly HARD" / "mostly EASY"; `sfPickByLevel` takes the matching
  difficulty from the buffer, and the random fallback prefers it.
- **The queue built at the start is never reordered** - it carries the
  opening, the pre-test and the injectors' spacing. Pitch only steers what
  comes after it, so in a short session it may never act. It never changes
  a TYPE, so invariant 1 holds. Off in assignments.

Not done: the day prompt in `app.html` does not get the weak-spot line (a
plan is built before anything is answered), and nobody has read lint
results on real model output yet.

## Same bill? and Unfold the powers (Dec 31, branch `daily-question-types`, not merged)

Two equation cards (`sf-eqreal.js` kinds `bill`, `unfold`; screens in
`lesson.html`, `renderBill` / `renderUnfold`). `test_eq_bill_unfold.js`; evidence
in `docs/question-design.md` §35.

- **`bill`**: a real order as 3(p + 5) + 4p and a friend's shorter line. Try prices
  until you can say whether they always match (the joined line, 22p, matches at
  exactly $1, where the dial starts), type the short line, find p from a total.
  One match is refused with the same words whether the lines are equal or not.
- **`unfold`**: write out two small powers, cross out pairs, count; then powers too
  big to write; then a zero, negative or missing power. Both stay with
  `plan.method`; `unfold` then drops the writing out.
- **An answer with letters is graded as an expression** (`SFMathGen.exprGrade`,
  called in `answerFill`; `test_expr_grade.js`). It was graded on its digits: 4x + 6
  was right for 4x - 6, 9 for 9x, 7x for x^7, and 6 - 2x was wrong for -2x + 6. The
  typed answer must be equal AND finished (2x + 3x is not 5x yet; the card says so).
  It returns null for numbers, words, units, systems, inequalities, π and roots, and
  the older graders run.
- New filler family `expressions` (like terms, brackets, taking a number out);
  "rules of exponents" days practise the rules; a geometry lesson that names one
  thing gets that thing (`geoOnly`; a volume day had nonagons). "Distributive
  property" and "Simplifying expressions" were filed as general, with no equations.
- `nbUnits` keeps a number and its unit on one line on the everyday cards.

## Find the height and Pour it in (Dec 30, live: the owner said "Merge them now")

Two equation cards (`sf-eqreal.js` kinds `area`, `round`; screens in
`lesson.html`, `renderArea` / `renderRound`). `test_eq_area_round.js`; evidence in
`docs/question-design.md` §34.

- **`area`**: tap only the lengths the area needs (the slanted edge is the trap;
  the height is sometimes outside the shape), type the area, then find the height
  from a new area. A day whose title names one shape gets only that shape.
- **`round`**: guess how much of its can a cone or ball fills (never marked,
  once a session), watch it pour, give the volume in π, then how many a bigger
  amount fills. With `plan.method` there is no guess and no pour.
- Both stay with a teacher's method. New filler families `areas` and
  `roundsolids` (`sf-mathgen.js`): those days had random rectangles and angles.
- **A model prompt rule for an equation family must say which FIELD holds the
  problem** ("The \"equation\" field IS the problem"). Without it Haiku put the
  story in `question` and a bare formula in `equation`, and the card showed no
  numbers. `renderBigEquation` now keeps the question over an "Area = / V ="
  formula.

## Fair test and Compare two cases (Nov 30, branch `daily-question-types`, not merged)

Two types, evidence in `docs/question-design.md` §13. Both are injected cards
(in both `SPECIAL_TYPES` lists), grade themselves, never in the pre-test, and
get no second picture. `test_fair_two.js`.

- **`fairtest`** - build two experiments: tap every box to pick a setting.
  Right only when the tested factor differs and the rest match. Prefix `fair-`
  (`ft-` is the filltable). The prompt asks for `setting` / `opposite`; the page
  keeps `a` / `b`. Haiku still often writes a held factor's value twice, so for
  a factor NOT under test the second choice becomes "Not <value>"; the tested
  factor with one value, a "which/why" question and "same/different" as a
  setting are refused. Rows are shown rotated (the model lists the tested
  factor first). A `test` index naming a factor the question never mentions is
  re-pointed.
  Science and psychology only (`ONLY_FAMILY`), and only from premade mixes.
- **`twocases`** - two short cases; each statement is A, Both or B; the shared
  principle shows after the check. Prefix `tcs-`. Needs something shared and
  something different.
- In mixes: science life / physical / earth, psychology methods / social,
  economics personal, geography human. Not in the teacher builder's lists.

## What changes and Break the word (Dec 1, branch `daily-question-types`, not merged)

Two more injected types, evidence in `docs/question-design.md` §14. Both in
both `SPECIAL_TYPES` lists, grade themselves (`dtFinish`), never in the
pre-test, no second picture. `test_ripple_words.js`.

- **`ripple`** ("What changes") - one change, 2-4 short links, 2-4 rows each
  Up / Down / Same; after the check each row's "because" arrives down the
  chain (90ms apart). Prefix `rip-`. The validator reads "rises" / "no change",
  drops a row the links never name (vague words like "amount" do not count),
  and refuses a card where every row moves the same way. **Life science only**
  (`ONLY_FAMILY` science, mix `science/life`): on climate notes Haiku wrote
  all-"up" cards five times in five, so earth science and physical geography
  were tried and taken back out.
- **`wordparts`** ("Break the word") - tap between letters to split a key
  term (the parts slide apart, alternate parts blue), Check, a wrong split is
  corrected and named, then each part gets a meaning from a chip bank; credit
  needs both. Prefix `wp-`. Parts must spell the word exactly; a leftover
  plural ending ("ters") is refused; "trans means across" as a decoy keeps
  "across". Mixes: `science/physical`, `psychology/bioCog`, `health/clinical`.
- Not in the teacher builder's lists (it needs an editor per type).

## Split the shape and Right triangle (Dec 12, branch `daily-question-types`, not merged)

Two more `realKind`s in `sf-eqreal.js`, placed by `SFEqReal.assign` like the
others (at most two a day, only in place of the app's OWN made equations; a
day keeps 18 equations; none with `plan.method`). `kindsFor`: a title naming
composite, compound or irregular figures, decomposing, L-shaped, a floor plan
or "area of rooms/shapes/figures" -> **Split the shape** (and NOT Get it
alone; a plain "area and perimeter" day keeps Get it alone); a title naming
Pythagoras, the hypotenuse or right triangles -> **Right triangle**, but not
trigonometry or the distance formula.

- **Split the shape** (6.G.A.1, 7.G.B.6; flooring, grass, paving, carpet):
  an L drawn to scale on paper (`spSvg`), four sides marked, the two sides of
  the cut-out corner NOT marked (nowhere: not the SVG, not its label, not the
  tutor). Tap Cut down or Cut across (both work; the pieces tint in), type the
  unmarked side of the piece that needs one (two tries; named: a side already
  marked, adding instead of subtracting), then each piece's area and the total
  (`data-sf-enter="next"`). Credit needs the side first time and all three
  areas. The total's slips are named: the perimeter, the whole box, the
  overlap counted twice. `split(seed)`: every one of the six lengths
  different, area at most 250.
- **Right triangle** (8.G.B.7; ladder, TV diagonal, a path across a field, a
  ramp, a kite string): whole-number triples (3-4-5, 5-12-13, 8-15-17,
  7-24-25, 20-21-29, scaled). Tap the side that is the hypotenuse (named by
  the story: "The ladder"), pick one of four workings (√ of the sum or the
  difference of the squares, the squares without the root, the plain sum),
  then type the length. Named: the side squared (no root), adding the squares
  when a shorter side is asked, adding the sides. The asked side is "?" until
  answered.

Renderers `renderSplit` / `renderPythag` (prefixes `sp-`, `pt-`, state
`_spState`, `_ptrState`), `correctAnswerText` and `chatScene` know them (the
tutor gets the marked sides and the method, not the answer).
`test_eq_split_pyth.js`. Evidence: `docs/question-design.md` §20.
**Also fixed Dec 12: "The metric system" is not a systems-of-equations day.**
`SFMathGen.topicFor`, `generatorsFor` (lesson.html) and `sysDay` (app.html)
drop "metric/solar/number/nervous... system(s)" and "systems of measurement"
before looking for "system". Not seen from a real model (login expired).

## Shade the answer and Convert the units (Dec 11, branch `daily-question-types`, not merged)

Two more `realKind`s in `sf-eqreal.js`, placed by `SFEqReal.assign` like the
others (at most two a day, only in place of the app's OWN made equations; a
day keeps 18 equations). `kindsFor`: a title naming inequalities ->
**Shade the answer**, but NOT systems, compound, absolute-value, quadratic or
two-variable inequalities; a title naming conversion, dimensional analysis,
measurement units, metric or customary -> **Convert the units**, and
"unit rates" stays with the proportion card. A plan with `plan.method` gets
neither (each teaches one way to show the work).

- **Shade the answer** (7.EE.B.4b, 6.EE.B.8): a story (fair rides, savings,
  a lift's load, a tank draining, a phone battery); tap the sign the words
  call for ("at most" ≤, "less than" <, "at least" ≥, "more than" >) into
  `q + px ? r`; mark the line (tap a tick, Closed/Open dot, Smaller/Bigger,
  all `aria-pressed` buttons, 7 ticks of 44px+); then type the whole-number
  answer. `shade(seed)` builds q + p·x ⋈ r with a whole boundary; p < 0 flips
  the sign; a strict sign moves the answer one past the boundary.
  `shadeSlips` names the slips (where, dot, way, flip); typing the boundary on
  a strict sign is named. Credit needs sign, line and number. The test plugs
  every answer back into the story and checks the next whole number fails.
- **Convert the units** (6.RP.A.3d, N-Q.A.1): nine conversions incl. two
  rates (km/h to m/min, $/lb to ¢/oz); tap fraction tiles (each fact plus one
  from another measure) into the chain, tap a placed one to turn it over;
  units that cancel are struck through live. Check: right when the units
  left are the ones asked; a wrong chain names the unit "still on top / on
  the bottom" (two tries, only a first-try chain counts); then type the
  number. Every answer is whole and at most 20 000.

Renderers `renderShade` / `renderConvert` (prefixes `sh-`, `cu-`),
`correctAnswerText` and `chatScene` know them. `test_eq_shade_units.js`.
Evidence: `docs/question-design.md` §19. **Also Dec 11: Price tag has a
backwards kind** (`was`): the sale price is given, the old one asked
(old × 0.8 = 48); adding the percent back onto the sale price is named.
**Not seen from a real model** (the local `claude` login had expired again).
`SFMathGen.topicFor('The metric system')` returned `systems`; fixed Dec 12
(see above).

## Set up the proportion and Find the rule (Dec 10, branch `daily-question-types`, not merged)

Two more `realKind`s in `sf-eqreal.js`, placed by the same `SFEqReal.assign`
(at most two a day, only in place of the app's OWN made equations, so the day
keeps 18 equations). `kindsFor`: a ratios day (`SFMathGen.topicFor` =
`ratios`, or the title names proportion, ratio, unit rate, scale or recipe)
-> **Set up the proportion**; a lines day or a title naming rate of change,
linear function, slope, intercept or initial value -> **Find the rule**.
**"Rate of change" is NOT a ratios day** (`\brates?\b` in the ratios family
matched it). A plan with `plan.method` gets no proportion frame (it teaches
one setup); Find the rule asks only for numbers, so it stays.

- **Set up the proportion** (7.RP.A.2c, 6.RP.A.3b): a story (recipe, map
  scale, price per pound, steady speed, paint, a drink mix); tap the three
  numbers and x into a frame whose ROWS are named by unit, so like units sit
  across; Check setup (any column first; two tries, then the right setup is
  shown); then type x. Built as (p·s1, q·s1) and (p·s2, q·s2), p ≠ q
  coprime, so x is whole and the "add the difference" answer differs; typing
  that answer is named ("That adds the same amount to both numbers...").
- **Find the rule** (8.F.B.4): a table (phone plan, taxi, savings, a candle
  or a tank going down) that never starts at x = 0 and steps by 2 or 3; type
  m and b into `y = __ × x + __`, then use the rule past the table.
  `ruleSlip` names the two table slips (the step's change taken as the rate;
  the first y taken as the start) and a sign slip; the change row is drawn
  under the table after a check. Two tries at the rule; credit needs both.

Renderers `renderRatioSetup` / `renderFindRule` (prefixes `rp-`, `fr-`),
`correctAnswerText` and `chatScene` know them. `test_eq_ratio_rule.js`.
Evidence: `docs/question-design.md` §18. **Not seen from a real model** (the
local `claude` login had expired again). **The harness can serve a folder from
disk without a server** (`SF_DISK=<folder> SF_BASE=http://sf.disk/`): a
worktree's tests when another checkout holds 8765. Tests that open a page
without `harness.open` do not get the route.

## Price tag and Get it alone (Dec 9, branch `daily-question-types`, not merged)

Two everyday equation cards, `sf-eqreal.js` (no DOM, no model number): the
question carries only `{realKind, realSeed}` and the card is rebuilt from the
seed every time, so a retry, review or reload draws the same problem.
`SFEqReal.assign` runs after `SFEqMoves.assign` in `buildQueue` (maths only)
and turns at most two of the app's OWN made equations (`_generated`) into one,
never the model's, never in the first three, never next to another special
equation card - so the day keeps its 18 equations (invariant 1). Only when
the day's TITLE names the skill (`kindsFor`): percent, discount, tax, tips,
markups -> **Price tag**; formula, literal, rearrange, area, perimeter,
speed, distance, temperature -> **Get it alone**. A plan with `plan.method`
gets no price tag (it teaches the multiplier method).

- **Price tag** (7.EE.A.2, 7.RP.A.3): a shopping story; tap the ONE
  multiplier (× 0.75 for 25% off; the three wrong ones are the percent alone,
  the wrong direction and the percent as a whole number), then type the new
  price. Credit needs both. Whole-dollar answers by construction; 50% left out
  (× 0.5 would be both right and the "percent alone" mistake).
- **Get it alone** (HSA.CED.A.4, 6.EE.A.2c): a story and a formula
  (d = r × t, A = L × W, P = 2L + 2W, F = 9/5 × C + 32); build the formula for
  the letter asked from tiles, then use it. `judgeRearr` evaluates the built
  formula at six sets of numbers with a small reader (no eval), so ANY correct
  form counts. Two tries, then the right form is shown and the number is
  still asked; "Show me" is a miss. **Length and width are capitals** - a
  lowercase l read as I or 1 on the tiles.

Renderers `renderPriceTag` / `renderGetAlone` (prefixes `pt-`, `ga-`, reusing
the `.em-` / `.ew-` parts), `correctAnswerText` and the tutor's `chatScene`
know them. `test_eq_real.js`. Evidence: `docs/question-design.md` §17. **Not
seen from a real model** (the local `claude` login had expired on Dec 9):
whether Haiku's day titles on a percent or formulas plan name the skill, so
that the cards appear at all.

## Same to both sides and Write the equation (Dec 3-4, branch `daily-question-types`, not merged)

Two ways of ASKING a `bigequation` card (`card.mode` = `moves` / `write`), not
new question types: same question, same key, same count (invariant 1).
`sf-eqmoves.js` is exact fraction arithmetic with no DOM; `SFEqMoves.assign`
(end of `buildQueue`, maths only) gives up to two of each - never in the first
three equations, never two in a row, writing placed first because only
`px + q = r` with a whole answer above 0 can carry it. A card whose stated
answer disagrees with the code's is left plain. A retry comes back plain. A
plan with `plan.method` never gets `moves`. Brackets, decimals and powers are
declined, so a multi-step or negative-number day may get no writing card.
`test_eq_moves.js`. Evidence: `docs/question-design.md` §16.

## Fill the grid and Why this step (Dec 2, branch `daily-question-types`, not merged)

Two more injected types, evidence in `docs/question-design.md` §15. Both in
both `SPECIAL_TYPES` lists, grade themselves (`dtFinish`), never in the
pre-test, no second picture. `test_grid_steps.js`.

- **`grid`** ("Fill the grid") - 2-4 rows (things compared) x 2-3 columns
  (features), a short answer per cell. The CODE blanks about half the cells
  (`gdModel`: per row 1 of 2 columns, or 2 / 1 alternating of 3, placed by a
  hash so a retry asks the same), every row keeps a shown cell. Tap a blank,
  then a chip (blank answers + 1-2 decoys); Check; a wrong cell shows the pick
  crossed out and the right answer; the takeaway shows after. Prefix `gd-`. A
  real `<table>` (`th scope`), `table-layout:auto` so each column is as wide
  as its longest word (fixed equal columns broke "Chromosomes" mid-word at
  375px). The validator drops a column whose rows all say the same thing, or
  that has a cell over 36 characters (real history replies wrote long
  "Result" cells: the column goes, not the card), and refuses decoys that are
  real cells. Mixes: `history/social`, `geography/human`, `cs/systems`;
  `NEEDS` categories / cases / places.
- **`whystep`** ("Why this step?") - a worked problem, then its 2-4 steps
  one at a time; each step asks "Why does this step work?" with three
  reasons (right + `wrong1` / `wrong2`, order fixed by a hash); the tap is
  marked at once, the right reason shown, and the next step arrives 280ms
  later (a timer) with keyboard focus carried over. Credit needs every step.
  Prefix `ws-`. **The wrong reasons are flat fields, not a list**: with
  `"wrong":["",""]` inside `steps`, 2 of 5 real replies closed the brackets
  wrongly and `repairJSON` lost the whole question set. A card where the
  right reason is clearly the longest (over 1.25x) on more than half the steps
  is refused - the first real replies were guessable by length. A line over
  120 characters refuses the card (never cut the working). Never maths
  (invariant 1). Mixes: `science/physical` (replaced the trace table),
  `economics/micro`, `cs/algorithms`; `NEEDS` calculation / procedure / code.
- Not in the teacher builder's lists.

## Tables, charts and data questions — `sf-data.js` (Oct 2026, branch `data-cards`)

The owner's idea, designed in `prototypes/data-cards.html` (on `main`,
linked from nothing) and built here. **The NOTES decide, not the subject**
(the owner's rule): a lesson whose notes contain real numbers gets them, one
without gets nothing, and no numbers are invented to force a chart in.

**The model writes one thing: the table.** The day prompt (`app.html`, item
10, asked only when `SFData.allowed(subjectType)`) wants `"data"` - the
figures copied exactly from the notes, or `null`:

```json
"data": {"title":"","cols":[{"name":"","unit":""}],"rows":[["",""]],
         "chart":"line|bars|donut|scatter|none","takeaway":"","notice":"",
         "rule":{"col":2,"op":"divide","a":1,"b":0}}
```

`SFData.check` keeps it only with 2-5 columns, 3-12 rows, every value after
the first column a number, unique row names, and no `"example"` flag; the
plan builder stores the raw table and the session checks it AGAIN when it
draws (a stored plan can predate the validator). Everything else is
computed:

- **The chart** is the one asked for when the numbers allow it honestly,
  else the next (`pickChart`): a line needs numeric, distinct x; a donut
  must add to 100 (±1) in 6 slices or fewer; a scatter needs 5+ points; bars
  start at zero. None fits: the table alone. One series is labelled on the
  axis, several at the line ends (never a colour legend for lines).
- **A `rule`** ("Per pen = Total ÷ Pens") is kept only when it holds on
  EVERY row within the rounding the table shows.
- **Subjects**: science, economics, geography, psychology, cs, general.
  Never maths (invariant 1), history (timelines), English or language.

**Where they appear** (the owner asked for "when", so a short session still
reaches them):

| Card | Where | Built from |
|---|---|---|
| **The numbers** | a page of the lesson card, right after "How it works": a one-line takeaway, the chart with a Chart / Table switch, a "Notice" line | the table itself |
| **Read the table** (`readtable`) | the **3rd** practice question | ordered rising/falling rows: "between which two did it rise the least/most?" (a Change column slides in after the answer); otherwise "which has the highest/lowest?". Never asked about a tie |
| **Complete the table** (`filltable`) | the **6th**, when a rule holds | the first row is the worked example; up to two later rows of the rule's column are blank |
| **Spot the bad graph** (`badgraph`) | the **6th**, when there is no rule, on a data-minded day (title names data, graph, survey, sales, price...) or every third day | the day's own bars with the axis cut just under the smallest value - only when the values are within 30% of each other, so the cut is what makes the lie |

Placed **by count, after everything else** - after every injector, the
reading sets and `applyFeynmanOrder` (placed before it, the teach-it-back
cards pushed them to 4th and 7th) - at least three cards apart, never in
the pre-test, never inside a reading set, never in an assignment (that
queue is the teacher's). Build the graph (tap to plot) is in the preview
and left for later.

How each grades, all through `handleResult` (so the results list, SM-2, the
answer log, the retry and the walkthrough work as for multiple choice):

- Read the table and Spot the bad graph: option buttons, keys computed by
  `sf-data.js`; after the answer the rows that prove it light up (`is-lit`,
  `.lit`). The bad graph then FIXES itself: the axis falls to 0 on a
  critically damped spring (`SFData.settle`, timer-backed) and the title
  becomes "Same numbers, axis from 0". While it moves, `sfd-still` holds the
  chart's draw-on, or every frame would replay it.
- Complete the table: inputs in the table, Enter moves between them
  (`data-sf-enter="next"`), Check (`ft-check-btn`, in `submitControl`).
  Leeway is the table's own decimals, so 1.5 counts for 1.50. A wrong cell
  keeps what was typed, crossed out, with the right number under it.
  `correctAnswerText` has its branch (before the generic options line).

The plumbing a new data card type needs: `DIRECT`, `RECALL_NEVER`,
`MOMENT_NEVER` (a table or chart is already the card's one picture), the
dispatch with `dtUsable`, `correctAnswerText`. Every model string goes in
through `escHtml` (lesson) or `esc` (sf-data); a question carries the RAW
table (`q.data = m.src`) and is checked again when drawn. Charts draw
themselves with CSS only (line traced, bars grow, dots pop) each time they
are shown; reduced motion stops all of it.

Tests: `test_data.js` (the rules, no page; Node or JSC) and
`test_data_page.js` (real sessions: positions 3 and 6, the lesson page and
its switch, each card answered and graded, the axis falling, nothing on
maths or a day without numbers, hostile table text never markup). Both fail
on the code before.

## The study tutor (VIP chat) — `lesson.html`, `api/chat.js` (Oct 2026)

Redesigned with the `apple-design`, `animate` and `design-taste-frontend`
skills. Block 1, "VIP CHAT (the study tutor)"; CSS under "AI TUTOR (VIP)".

- **A glass panel that grows out of its button** on a desktop
  (`transform-origin` at the button's centre), **a bottom sheet** on a phone
  (≤600px) with a dimmed page behind it. Open and close are TRANSITIONS on
  `.open`, never keyframes: a second tap mid-flight reverses from where the
  panel is, and it leaves by the path it came in. The button's mark turns
  into an X. Reduced motion: opacity only. Reduced transparency / more
  contrast / no `backdrop-filter`: a solid panel.
- **The sheet drags down** from its header (`chatDragInit`): 1:1 with the
  finger, rubber-band upward, and the release is projected (Apple's decay,
  d = 0.998) - past a third of the sheet it closes. Both ends are the CSS
  transitions, which start from the dragged position.
- **Replies go through `chatRich`, never `textContent`, and never show an
  asterisk.** The model writes Markdown however it is asked not to, and
  "**Photosynthesis**" was printed with its stars. Bold, italics, lists,
  numbered steps, headings, links and code become markup; a lone `*`
  between two operands (a number, a one-letter variable or a bracket) is a
  times sign; every other `*` is dropped, and inside `<code>` it is kept.
  Everything is escaped first. `api/chat.js` also asks for plain text
  (rule 10) - the prompt asks, the renderer guarantees.
- **It knows what is on screen** (`chatScene`): the card, whether its
  question is answered (`currentAnswered`), right or wrong (from
  `sfLogMark`), what was answered and what was right - **the right answer
  only once the question is answered** - and the labels of the biggest
  picture on the card (`chatPicture`; two-line labels are two tspans, so
  they are joined with a space, or "Right Atrium" reads "RightAtrium"). It
  used to send `sessionCards[cardIndex]` as the current question, which is
  the NEXT card. `api/chat.js` rule 8: never give, confirm or rule out the
  answer to an unanswered question.
- **Suggestions from that** (`chatSuggestions`): a hint before answering,
  "Why was my answer wrong?" after a miss, "Walk me through the picture" /
  "Tell me more about <a labelled key term>" on the lesson, "Quiz me" on
  the flashcards, "What should I review first?" on the results. A key term
  that is part of the answer is never offered; one already asked is not
  offered again. Refreshed while the panel is open by a MutationObserver on
  the card (connected only while open).
- The input is a textarea marked `data-sf-enter="self"`: Enter sends,
  Shift+Enter is a new line, and `handleEnterKey` never answers or advances
  the card behind it (the old `<input>` let Enter reach it). Escape closes
  and hands focus back to the button.

`test_chat.js` (morning suite): no asterisk, hash or live markup across 16
hostile replies; times signs only between operands; no answer in the
request or the suggestions before answering, and both answers after a miss;
Enter does not move the card; Try again after a failed call; Escape; dark
mode. **Not seen against the real model yet** - ask it three things on the
live site and read the replies.

## The teach-it-back card

`.write-area` starts at **five lines and grows with what is typed**, to a
fourteen-line cap and then scrolls; `autoGrowWrite` resets the height to `auto`
before measuring, because `scrollHeight` only ever reports the larger of the
content and the current height — without the reset a box that has grown can
never shrink back.

It was a fixed 110px: three visible lines, about 40 words, while the grader
asks for an explanation scored out of ten with specific knowledge gaps named. A
real one runs 80–150 words, so most of the answer was typed into a porthole.
That matters more here than on an ordinary form: **re-reading your own
explanation and noticing where it goes vague is the Feynman technique**, and a
window hiding two thirds of it removes the step that makes the card work.

Growing rather than simply being tall is deliberate — a fixed fourteen-line box
on a card where two sentences is a legitimate answer reads as a demand.

The footer slot carries a live word count. It used to read "Writing = strongest
memory", which is a slogan; every question card uses that slot for the score.

## Deploying

`main` is the live branch. Push to GitHub and Vercel rebuilds automatically —
frontend and `api/*.js` together. There is no build step, so a push is the deploy.

**Bug fixes and redesigns go straight to `main`, without asking** (the
owner's standing instruction, Oct 2026): a fix for something broken - a card
that does not turn, a button that does nothing, a crash - is merged to `main`
and pushed as soon as it is verified (reproduced, fixed, a test that fails
without it, the full suite green). A redesign of how something looks or
moves goes the same way once it is verified (screenshots looked at, the full
suite green). Brand-new features and anything that changes what a learner is
taught still wait for the owner to say "merge it".

### The results screen

- **The score is a ring on a plain card**, the same for 0% and 100%. It was
  a full-width slab coloured green, blue or ORANGE by score - loudest on a
  learner's worst day. Study tip and "Almost perfect" are one blue note
  (`.r-note`); the streak line is monochrome.
- **"What to study more" lists each QUESTION once**, marked "missed N×". A
  miss plus a missed retry (or a pre-test miss of the same question) printed
  it twice, and the heading counted 21 for eight questions.
- **"Your answer" is what the learner answered.** Most self-grading cards
  pass their Check button to `handleResult`, so it read "Your answer: Check
  answers"; fill-ins passed nothing and read "—". `answerFromCard` reads the
  card's own menus and inputs instead (the labelling card's picks before they
  were corrected), and it is escaped - it is typed text.
- **"Correct:" has an answer for every format** (`correctAnswerText`): pins,
  pairs, an order, a sentence, an estimate - these all printed "—".

### The score and the banner must come from the same number

The results screen read **88%** over "7/8 correct" and, directly beneath,
**"Perfect session — every answer correct!"**. Both were true about
different things.

- **The teach-it-back card is not scored.** `submitWrite` incremented
  `totalAnswered` and there is no `correctCount++` anywhere that can answer
  it — it is graded out of ten by a tutor prompt, asynchronously. So every
  Feynman card silently counted as a miss. An explanation is not a question
  with a correct answer; it is now kept out of the percentage entirely.
- **The banner is keyed off the score, not the list.** It tested
  `wrongItems.length === 0`, and `wrongItems` is only as complete as the
  graders that remember to fill it. It now tests `correctCount >=
  totalAnswered`, which is the same number printed above it.
- **"What to study more" normalises difficulty.** It grouped misses by
  `q.difficulty` and matched only `Easy`/`Medium`/`Hard` exactly, so a miss
  marked `medium` - which the lesson's own labelling card is - was dropped
  from the list without a word. "Your answer" also read `ATo speed blood up`
  (the option's letter badge) and `—` for every true/false miss;
  `answerTextOf` and `answerTF` passing its button fix both.
- **Six graders score themselves** — graph, scaffold, errorspot, sequence,
  match, write — and none of them recorded a miss, so missing one lowered
  the percentage and then failed to appear under "What to study more", the
  one screen whose job is to say what to restudy. `recordMiss(userAns,
  explanation)` is the shared path; call it from any grader that does not
  go through `handleResult`.

### A typed answer that means the same thing is right (Nov 2026)

The owner: a typo, or a few extra words that say the same thing, should be
correct; spelling practice should not; extra words that go off topic should
not. `answerFill` in `lesson.html` (module "A TYPED ANSWER THAT MEANS THE SAME
THING", just above `answerFill`):

- **Safe, local, no call (`fzGrade`)**: capitals, a plural / -ed / -ing, a
  dropped, doubled or swapped letter in a word of 5+ letters (2 at 9+), and
  filler ("I think it is the ..."). Leftover words must be filler or words the
  question or the answer already used. **A typed word that is itself a word
  the lesson uses (`fzKnown`) is another word, never a typo** (meiosis for
  mitosis, affect for effect); and a SUBSTITUTED letter is never forgiven
  locally (proton / photon), only the model may.
- **One model check (`fzJudge`, `api/generate`, 8s cap)** for the rest: a
  synonym, extra words that may or may not be on topic, a substitution. It
  answers same / different and is told to say different when unsure. The
  card shows "Checking your answer..." while it waits and holds the input
  (`data-judging`). "Same" is shown with "You wrote ... that counts" and the
  real spelling. **If the call cannot be made, the card grades the old broad
  way** (`lenientOK`: all the answer's words present, up to 4 extra, no
  negation) - a failure never changes a grade. The old rule alone is what let
  "nucleus and also pizza" pass; with the check on, it no longer does.
- **Never on**: a language day, a question or day that mentions "spell",
  `dictation`, `q.exact`, or `mustBeCorrect` (equation cards) - `fzStrict`;
  a number or an equation answer (arithmetic, not opinion); a negation the
  answer does not have ("not mitosis", "I don't know" - wrong at once).
- The recall card (`rcMatch`) has the same two guards: filler is fine, and a
  typo may not turn into a lesson word.
- `window.SF_JUDGE_OFF = true` turns the model check off; **`harness.js`
  sets it unless `opts.judge`**. `test_forgiving_fill.js` (fails on the code
  before). Each check counts toward the daily `ai` cap. **Not seen against
  the real model**: try "nucleus and also pizza", a synonym and a typo on
  the live site and read what it decides.

### Plan generation must survive a lost day

A day takes ~40 seconds. Every day used to fire at once, and the first to
exhaust its retries set `failed = true` and discarded the whole plan —
thirteen good days thrown away because the fourteenth timed out. From
outside that is "Failed to fetch", nothing saved, start again. It happened
on a **three**-day plan during testing.

- **Days go out in waves of `WAVE_SIZE` (3)**, not all at once.
- **A failed day is absent from the plan, not fatal.** Only a plan with no
  days at all stops anything.
- `isFinal` is reassigned to the surviving last day — it is set from a day's
  position at generation time, so a dropped last day left nothing marked
  final.
- The global timeout scales with the day count instead of a flat 90s, which
  one slow day plus its retries could exceed on its own.
- `FETCH_TIMEOUT_MS` is 55s against the 60s `maxDuration` now declared in
  `vercel.json`. It stops short of the platform limit on purpose: the
  function returns a JSON error rather than being killed, and the client
  cannot tell a platform kill apart from a network failure.
- **A day is TWO calls (Nov 2026, `app.html` `generateDay`).** The lesson
  (title, flashcards, concepts) is one call and the questions another, each
  about half the output, ~20s, so neither meets the 55s line. `promptHead` is
  the whole guidance; the lesson call adds "THIS CALL WRITES THE LESSON
  ONLY" and the lesson shape, the questions call adds the lesson it is
  shown (title, ideas, key terms - so two calls cannot pick different parts of
  the notes) and `{"questions":[...]}`. **A half that worked is kept across
  attempts**: a failed questions call is asked again alone, and a half that
  timed out is asked SHORT (`SHORT_RETRY`) the next time. A "lesson" with no
  content (repairJSON's made-up "Study Session") is refused; fewer than 3
  questions re-asks the questions only. Calls run one after the other (the
  lesson first), not together: **whether they may run together depends on
  Anthropic's per-minute token limits, which nobody has read yet** -
  `api/generate.js` now logs one JSON line per call (ms, tokens in and out,
  the `anthropic-ratelimit-*` numbers) and returns `ms` and `out`; read
  those in the Vercel logs and the Limits page before raising the
  concurrency. Prompts go out twice per day (input tokens double; the cap
  counts two calls). `test_split_day.js` (fails on the one-call code);
  `test_e2e_cards.js` answers the lesson half separately, and tests that read
  the day prompt now read the questions call (`THIS CALL WRITES THE
  QUESTIONS ONLY`), which carries the whole head and the schema.
- **A day must FIT in 55s, and it did not (Oct 2026).** The owner saw
  "Retrying day 1 (attempt 3 of 3)" on most builds. Two real cell-division
  day prompts both came back 504 at 55.3s: the prompt asked for ~20k
  characters of JSON. Fixes, measured on the live endpoint: the day prompt no
  longer asks for the `whiteboard` beats (read only by the unreached
  `whiteboard.js`) or a plan-time `{"type":"drawing"}` for `day.diagram` (the
  lesson picture is the library, `sf-render.js` or the kit now; the shape
  vocabulary stays for the labelling card) - full days then took 41-49s;
  and **a retry after a timeout prepends `SHORT_RETRY`** (same fields and
  questions, shorter text, no optional visuals) - 30s. Still close to the
  edge on a long day: if timeouts come back, cut output again or raise
  `maxDuration` (needs the Vercel plan checked first).
- **The model leaves the labelling card's `drawing` object open** (`}],"pins"`
  for `}]},"pins"`) - on both real days measured - and ```json fences the
  reply. Either broke the parse, and `repairJSON`'s last layer rescued the
  title and no questions, so a "successful" day could be saved with nothing
  to practise. `repairJSON` strips the fence and closes the drawing; a day
  with under 3 questions is retried (kept on the last attempt).

### Key definitions must survive the model's shape

`keyTerms` arrive as plain **strings** whenever the model ignores the object
schema — already documented as happening to `steps`. `deckItems` required
both a term and a definition, so every string was dropped, the deck came
back empty, and `buildQueue` skipped the flashcards card entirely. The
learner got no key definitions at all, and it was silent: an empty deck
looks exactly like a day with no vocabulary.

It now looks a missing definition up in `concepts` by name, and falls back
to building cards from `concepts` outright. Tested against five shapes:
objects, strings-with-matching-concepts, strings-without, concepts-only, and
genuinely nothing.

**Translate, Dec 31 (Korean and the 12 other languages, `sf-translate.js` + `api/translate.js`).** Each call sees only its own strings, so one Korean lesson had three words for "main idea" and the choices "A dog" and "Dogs" were both 개. Now: (1) **the lesson's key words go first** in one small call (`SF_TRANSLATE_TERMS`: term + its meaning here) and travel with every later call that uses them; sentences using one are saved under that lesson's id, because "period" is a full stop in one lesson and a stretch of time in the next. No answer = translated without them. (2) **`tellApart()`**: two choices that come out the same get the English beside each (`犬 (A dog)`), checked on the page because choices can come from different calls. (3) **`<html lang>` follows the language** and Korean gets `word-break: keep-all` (never Chinese or Japanese: no spaces); German and Russian hyphenate; Arabic bites are laid out from the right. (4) `VOICE` gives every language one way of speaking to the learner. (5) **A lesson about English itself** (`SF_TRANSLATE_HOLD` returns `'grammar'`) keeps its examples in English: a translated comma splice is not one. **A change to the prompt needs a new number in `SAVED`.** Seen with the real model in ko, ja, zh-Hans, es, de, ru, hi, ar; fr, pt, vi, fil, zh-Hant only for key words.

## Lessons in bites (`sf-bites.js`, Dec 2026)

Every new plan day is taught in 4-6 **bites**: something to look at, two short
sentences, one easy question with a reason for either answer. Then "Many people
think... / Actually...", the whole idea in three sentences, the words deck, and
practice. Why, with the evidence and the order for each kind of subject:
`docs/teaching-design.md`; the design: `docs/superpowers/specs/2026-12-29-lesson-in-bites-design.md`.

- **`sf-bites.js` owns the lesson**: the prompt, the nine orders (`ORDERS`,
  picked by what the material IS, `orderFor`), the checks, the drawing.
  `app.html` and `lesson.html` only call it. To change how a kind of lesson is
  taught, change its `order` text there and nothing else.
- **The lesson call no longer uses `promptHead`.** It is ~6k characters, not
  ~32k. The questions call still uses it, plus `SFBites.context(day)`: what the
  lesson asked and worked, so practice does not ask it again.
- **Three checks before a learner sees it** (`writeLesson` / `checkBites`):
  `faults` (code: sums, answers, missing parts), a second model call that looks
  for mistakes, one repair call at most. What is still wrong is left out
  (`settle`), never shown. The second look and the repair are `askSide`: 25s
  (`window.SF_SIDE_MS`), every failure means "nothing found", and they never
  touch `limitHit`, `signInLost` or `short`. They count toward the daily cap.
- **A day is 3 calls, 4 with a repair** (5 when more than 3 bites need one:
  `askFix` splits it in two, side by side), otherwise one after the other.
- `derive` fills the old fields (`content`, `steps`, `concepts`, `keyTerms`)
  from the bites, so the tutor, teach-it-back, the results and an older page
  still work. **A reply or saved plan with no bites is an ordinary lesson**, as
  before; assignments and `teacher-build.html` never have bites.
- On a bite day there is no pre-test and no explain-first card (nothing has
  been taught yet), the bite questions are not scored, and the lesson's pager
  shows one bite at a time (`sfBite`).
- **"I read best in"** (grade and review screens): `studyflow_user.readsIn` and
  Translate's own `studyflow_translate`. `READS` in `app.html` is a copy of
  `LANGS` in `sf-translate.js`; `test_reads_in.js` fails if they differ.
- **The practice questions get a second look too** (`sf-qcheck.js`, Dec 31, run by
  `lookAtQuestions` in `app.html`). 25 real days read by hand: about one question
  in four was wrong or unfair. Code first (`badKey` in `sf-questions.js`, also for
  the top-up): a `sentence` card's stored word ORDER is its key and the model
  jumbled it, left words out and printed the sentence in `translation`; a blank
  whose word is in the stem; a wrong "Solve for x"; "the answer is A" in an
  explanation. Then two looks at once, a repair of up to 3 a call, a look at the
  repairs; what is still bad is dropped (never under 3 questions, never a wrong
  key kept). `view()` tells the model what the app counts as right and what the
  learner cannot see - a new question type needs a line there. It runs beside the
  next day's lesson and a failure changes nothing. Maths the code solved is not
  sent. **Not checked by the model: the questions made mid-lesson (the top-up) and
  the teacher builder** (code checks only). `test_qcheck.js`.
- **The second look and the repair run on Haiku 5.5** (`job:'check'` -> `api/generate.js`,
  low effort, 6-16s; falls back to 4.5). Asked in three different ways, 4.5
  passed "nosotros: caminan" and "the revenue goes out" as correct even while
  writing the right answer beside it. Everything else still runs on 4.5.
- **`gather` picks up a reply with a bracket out of place** (6 of 11 real
  lesson replies, and a repair): `"bites":[{..}],"bites":[{..}]` PARSES and
  leaves one bite. Before it, each cost a second 15s lesson.
- `wrongStep` (the named step does not give the next line), a question or table
  an earlier day already used (`taughtFrom` `asks` / `rows`), and `caution` (a
  lesson on rights asks for a mayor or a law, and `faults` sends back a step that
  names a school) are checked by code, not only asked for.
- `shapeOf` draws the triangle, rectangle or circle of a geometry bite with
  `sf-shapes.js`, never when its side is the answer.
- A real 5-day plan took 304s with the question check, so the review says
  one minute a day plus one.
- **Real photos on a step** (`api/photos.js`, `SFBites.askPhotos`, Jan 2027;
  the owner: free pictures only, where one truly fits, and many steps with
  none). The source is **the main picture of a Wikipedia article**; keyword
  photo search fitted about 4 steps in 10. Haiku 5.5 names at most 3 steps and
  their articles, Wikipedia gives the files, Haiku 5.5 LOOKS at each, and the
  code keeps one only when `same`, `teaches`, `right`, `clear` and `safe` are
  all true and it carries 3 printed words or fewer. Looked at by eye: about 10 lessons the app
  wrote and 16 short ones written by hand. Two rules came from that: a step that
  says DO something needs it done that way (an onion already cut in rings), and
  no private parts even faintly (the see-through Anatomography skeletons). The same lesson can get photos once and none the
  next time. Never maths, language, English or cs. Kept on the day as
  `stepPhotos`, by the step's sentence; `[]` is remembered, a failure is not.
  Shown while a step teaches, **gone while it asks**, and settled at a step's
  first showing so a late one never moves the words. The files come through our
  address (a picture loaded from Wikimedia gives it the learner's IP), signed
  with `PHOTO_KEY` or else the Anthropic key. Do not add a picture maker: the
  owner chose free only. `test_photos_api.js`, `test_photos_page.js`.
- Tests: `test_bites.js` (rules; `scripts/bites_bad/` holds real mistakes), `test_bites_page.js` (lesson page, real saved
  replies in `scripts/bites/`), `test_bites_build.js` (plan builder).

## Pictures to watch, learn and find (`sf-explore.js`, `pictures/`)

Six hand-drawn pictures (water cycle, solar system, black hole, volcano,
animal cell, neck). **Pro, VIP, Classroom and School only**; free plans are
unchanged. A lesson gets one when its TITLE or micro-topic names it
(`SFExplore.match`; never maths, language or an assignment):

- the lesson card opens on "See how it works" (Watch: it moves one step at a
  time; Learn: tap a part), replacing the still diagram;
- a **Find it** card takes the labelling card's place, scored as one question;
- a part missed there comes back 1, then 3, then 7 days later
  (`studyflow_findit`, namespaced).

The sources are Python in `prototypes/find-it/` (`pic_*.py`, `anim.py`);
`python3 assemble.py` there rebuilds the test game AND `pictures/*.json`.
Never edit the JSON by hand. Parts are `<g data-part>`; detail inside one is
`pointer-events="none"` so it is never outlined or tapped. Moving a shape
can break a Watch path in `anim.py`. Test: `test_findit.js`. The drawings
and facts have not been checked by an expert.

**Fingers (Dec 2026).** Measured at 360px wide: teeth, vocal cord, thoracic
vertebrae, saturn, golgi and smooth ER are 6px across, a tenth of a fingertip.
The picture's `small` list (in `pic_*.py`) names every part under ~25px; for
those, a tap on empty space within 20px (touch; 11px with a mouse) finds the
part, and a tap on ANOTHER part only within 10px (6px mouse), so the nucleus
is never accepted for the nucleolus from across the cell. `B.slop`,
`B.around` (16 directions). Learn picks the nearest part when the tap lands
on nothing. A new picture: measure each part (grid of `elementFromPoint` at
360px) and list every one under ~25px. `test_findit_touch.js`.

## Open items

- **Paid plans on the server (Oct 2026): check on the live site after the
  deploy.** Sign in, build a plan (generate must answer), open the tutor as
  VIP (and as free: "part of VIP"), sign in on a second browser and see the
  plan arrive, make one real purchase and watch `?checkout=done` turn into
  the plan, then open Manage plan (needs the Stripe Customer Portal switched
  on). Needs `FIREBASE_API_KEY`, `FIREBASE_SERVICE_ACCOUNT` and
  `STRIPE_SECRET_KEY` in Vercel - all three are already set. Not covered: a
  buyer whose Stripe email differs from the account only by capitals is not
  found by the Stripe fallback (Stripe's email filter is exact). The owner's
  checklist is `launch-checklist.xlsx` (not committed).

- **Tables, charts and data questions are built (branch `data-cards`), not
  seen from a real model.** Before merging: build a science, an economics and
  a geography plan from notes that HAVE numbers and read `day.data` - does
  Haiku copy the figures exactly, pick a sensible chart, and give a `rule`
  only where one column really is worked out from two others? And one plan
  from notes with no numbers: `data` must come back null.

- **A real illustration for any lesson: judged for real, not shipped.** Only
  `api/illustration.js` is on `main`; the page side is on `web-illustrations`
  (see its section for the 15-topic run). Cost per NEW topic: one Haiku call with up to 5 small images,
  shared across learners by the CDN. The endpoint is open like
  `api/generate.js`; a flood of made-up topics would each cost a call.
- **Real illustrations: sixteen.** Leaf, heart, plant cell, animal cell,
  volcano, water cycle, lungs, digestive system, eye, neuron, mitosis,
  flower, rock cycle, plate boundaries (subduction and a ridge; no transform
  boundary), **the ear and the skeleton** (Nov 2026, promoted from pictures the
  live search found - see below). Each was looked at on a lesson card at 375px,
  light and dark.
  Still missing: **the solar system** (no Commons file reads on a phone -
  a code-drawn one in `sf-render.js` may be the answer), the
  brain (the kit's curated template is the fallback), the kidney,
  atoms. Servier Medical Art (plain CC BY) was not used: its body drawings
  are unlabelled, which the `add` key now makes workable. The flower and
  mitosis are small on a phone (labels 9px, the mitosis cells ~45px) - they
  read, but a source drawn bigger would be better. Rock cycle's tiny
  "sediments" inset is the original's.
- **Pictures drawn by code have not been fed by a real model.** `chart` and
  `numberline` are prompted, validated and tested on hand-written specs; the
  bars and dated-timeline routes also upgrade what plans already carry. First
  check with a key: generate an economics, a history and a maths plan and
  read `day.visual` - does Haiku pick `chart` when the notes have figures,
  use the notes' own numbers, and mark invented ones `"example":true`?
- **The five formats of Oct 2026 have not been seen from a real model.**
  `recall`, `selfcheck`, `conceptmap`, `whosright` and `readchart` are
  prompted, validated and tested against hand-written good and bad cards,
  and every card was looked at in screenshots - but no plan has been
  generated against the live endpoint since. First thing with a key:
  generate a life-science, a history/era and a cs/programming plan and read
  what comes back. Specifically: how many concept maps survive the
  validator (twin blanks and leaks are the likely losses); whether the
  "who's right" wrong answers are REAL misconceptions or strawmen; whether
  `readchart` uses figures from the notes or labels its data as example;
  and whether `selfcheck` ideas are separate ideas or one idea split in
  three. If maps keep failing validation, the prompt's example is the lever
  (see "The model copies the EXAMPLE").
- **The classroom is live (set up 2026-10-13).** It needs TWO Vercel variables,
  not one: `FIREBASE_SERVICE_ACCOUNT` (the JSON key) **and `FIREBASE_API_KEY`**
  (the public web key from `login.html`) - `api/class.js` answers 503
  `classroom_not_configured` if either is missing, and a mistyped
  `FIREBASE_API_KEY` answers 401 "Sign in again" to every real sign-in. The
  first key was rotated the same day (it had been shown in a screenshot) and
  the old one deleted in Google Cloud. Not yet verified end to end: a student
  joining with a teacher's code and appearing on the dashboard.

- **The subtopic map has not been seen from a real model.** `sf-topics.js` is
  tested against hand-written answers, hostile ones and every failure mode, but
  no API key reaches the cloud environment. First: map three unfamiliar
  subjects and one familiar one, save each raw answer, and run
  `node .claude/skills/subtopics/scripts/preview.js answer.json <days>`. Check
  the parts are real parts of the notes, that `material` is honest
  (over-claiming `parts` asks for a labelling card of something with none),
  and time the call — it adds one before day 1.

- **The intake answers have not been seen against a real model.** The
  `ABOUT THIS LEARNER` block is captured off the wire and correct, and plans
  build with it against a mocked endpoint, but nobody has compared what Haiku
  writes for a 6th grader against an 11th grader on the same notes. Do that
  first: one set of notes, two grades, and read the questions side by side.
- **The Mobbin research was not done from Mobbin.** The connector is attached
  but refuses every call ("requires a paid plan"), and mobbin.com, Page Flows
  and ScreensDesign are blocked by the environment's network policy. The
  decisions in `docs/intake-research.md` rest on public teardowns and
  published usability research instead. With a paid plan, re-check the login
  and the question flow against it.

- **On-the-spot drawings have not been seen from a real model.** "Draw it for
  me" (see "Drawn on the spot") is wired, tested against mocked replies and
  hostile ones, and its example audits clean - but no API key reaches the
  cloud environment, so nobody has looked at what Haiku actually draws from
  `momentPromptFor`. Before anything else on it: miss five questions across
  three subjects on the live site, tap the button, and **look**. Check that
  the blue part is the answer, that labels are outside and true, and how many
  come back `none`. If they come back as boxes, the example is the lever, not
  the wording (see "The model copies the EXAMPLE").

  Not built yet, and each is small now that the core exists: a **"Picture
  it"** on the flashcard deck's back face (a concept, not a question, so no
  invariant-7 question); a **"show me"** in the VIP chat; and pointing
  `lessonLabelQuestion` at a drawn picture to turn it into a labelling card.
  Whether free accounts should get unlimited taps is a **product decision** -
  today every tier does, like the lesson art.

- **THE ONE TO PICK UP FIRST: verify serial plan generation with the tab in
  front.** Measured twice against the live endpoint: three parallel
  ~40-second day calls return **one** plan day and refuse the other two with
  "Failed to fetch", while three parallel ~15-second calls all succeed. The
  endpoint tolerates concurrency but not concurrent *long* calls. `WAVE_SIZE`
  is therefore **1** and the backoff is 4s. That reasoning is sound and the
  measurements are real, **but the serial path was never confirmed end to
  end**, because a hidden browser pane (`visibilityState: 'hidden'`) throttles
  background timers hard enough to stall a multi-minute generation. Run a
  2-day plan with the window actually in front and watch it finish. Expect
  ~40s a day: 3 days ≈ 2 min, 14 days ≈ 9 min. **Do not raise `WAVE_SIZE`
  without measuring LONG calls specifically** — short ones always look fine.

- **RUN THROUGH VERIFIED (Sept 2026), on a real generated science plan.**
  Notes deliberately stuffed with numbers (430 nm, 662 nm, 3 pH units, 6 CO₂,
  18 ATP, 12 NADPH) — the exact trigger that used to produce maths word
  problems. What the session actually did:
  questions came back `twopart, sequence, classify, matchpairs, fill, mcq,
  estimate, truefalse, write` — **no wordproblem, no bigequation**;
  opening order was `welcome > lesson > flashcards > sfwb-brief`;
  the lesson illustration generated **on entry** (28 shapes: thylakoid, PSII
  → PSI → ATP synthase, H⁺ gradient, water in);
  the deck built 6 cards, traps first;
  the worked board showed 4 panels with **zero numbered badges** and a
  working "Why does this work?" reveal;
  the results screen read **38% over 3/8 with no "Perfect session" banner**
  and "What to study more" correctly listing all 5 misses.

- **The worked example is not covered by the CONTENT LOCK.** That lock is
  written into the question-generation section of the prompt; `workedExample`
  has its own section and no equivalent rule. The live run produced
  *"6 CO₂ input requires ? ATP and ? NADPH"* — defensible stoichiometry that
  is genuinely in the notes, but it is the shape a learner would call a maths
  problem. If the maths-in-science complaint comes back, look here first.


- **CHECKED AGAINST A REAL RUN (Sept 2026).** One day was generated against
  the live endpoint with real notes. What came back:
  `workedExample` ✓ (a real problem, 4 steps, and it did NOT reuse any of the
  day's questions), `concepts[].visual` ✓ on all three concepts, all using
  allowed wide-and-short layouts (flow, flow, parts), `diagram` ✓ as
  `{"type":"drawing"}` with 20 shapes. So all three of the long-unverified
  fields do come back. Two things that did NOT hold:
  **`workedExample.line` broke the 40-character cap on 2 of 4 steps** (48 and
  57 chars) — the board shrinks text to fit, so it degrades rather than
  breaks, but it is small on a phone. There is no validator behind that cap.
  **The plan-time drawing was boxes with nouns in them** — 3 rects, 15 texts,
  2 lines, no paths or circles — which is the one thing the drawing prompt
  explicitly forbids. The same model on the same topic, asked by the
  dedicated ~3k lesson-entry art prompt, drew an actual chloroplast with a
  thylakoid, electron transport, ATP synthase and the proton gradient. **A
  focused prompt gets a real picture; the same request buried in the 29k day
  prompt gets a box diagram.** That is the strongest argument for generating
  art at lesson entry, and it is not about freshness.
  **A day takes ~40s to generate** against a 45s server timeout, and three
  days fire in parallel — day 3 failed all three retries with "Failed to
  fetch" during this test, and no plan was saved. Plan creation is
  fragile at 3 days and presumably worse at 7 or 14. Worth fixing.

- **The opening board depends on the model returning `workedExample`** Maths is
  safe: `buildParallelMath` synthesises one. The other nine subjects get a
  walkthrough only if the model sends the field — the prompt asks for it on
  every day, and asks specifically for "a real instance: how one specific
  example of this topic actually plays out" on non-quantitative subjects,
  but nobody has yet looked at what comes back. If it turns out the model
  omits it, those subjects have no walkthrough card at all, which is the
  deliberate trade (no fake examples) but not a good place to stay.
  **Generate one plan and look.**

- **Nothing generated by a real model run has been checked yet.** Three fields
  are wired end to end, prompted, validated and tested against hand-written
  payloads, and none has been seen coming back from the actual model:
  `workedExample`, `concepts[].visual`, and `{"type":"drawing"}`. Generate one
  plan and look at what arrives. Specifically: does the model return them at
  all, does it keep `line` under 40 chars, does it keep per-idea visuals to the
  four wide-and-short layouts, and does it honour "the worked example must not
  be one of the questions below" — that last rule is prompt-enforced only, with
  no validator behind it.
- **Audio and video still cannot be transcribed**, and no amount of client work
  fixes it: a browser cannot transcribe a media file and the Anthropic API has
  no speech-to-text. The honest routes — a caption file, or live listening —
  are what the UI offers. Real support needs a transcription service (Whisper,
  Deepgram, AssemblyAI) behind a new `api/transcribe.js`; that is a paid
  dependency and a product decision.
- **Concept-only days lean on `progressStrip`.** A day of bare definitions has
  genuinely little to draw per row — a term and its meaning is not a shape.
  Roughly half those rows stay text-only. A model-supplied `visual` is the fix;
  more builders are not.
- **`whiteboard.js` is now unreached** (`LESSON_CARD_STEPPED` is `false`). It is
  ~800 lines that nothing calls. Kept rather than deleted because the flag is a
  one-word revert — but it is dead code, and dead code that can silently
  reactivate is exactly how `Scene.equation` kept drawing the card it was
  supposed to have replaced. Decide whether to keep it.
- **`index.html` was redesigned (Sept 2026).** Reviewed by the user as
  `index-test.html` before it replaced the live page. What a future edit needs
  to know:
  - **The hero is a three.js r128 scene** (same cdnjs build, loaded `defer`,
    booted at `DOMContentLoaded`). Loose notes tumble in the navy ripple,
    spiral in and settle as four day cards as the hero scrolls. It has three
    modes: `journey`, `still` (reduced motion, honoured live) and `flat` (no
    WebGL). Frame times over 30ms step the canvas resolution down, never up.
    `window.__sf.hero()` reports the mode and progress.
  - **"Here's what your plan looks like" is a working mini session.** Hold
    to build the plan, then the card flips in 3D to a real practice question
    built from `lesson.html`'s own card styles (`card-header`, `q-option`,
    `feedback-box`, the monochrome streak pill). If the lesson card's look
    changes, this copy of it goes stale. The hooks are `window.__holdState()`
    and `window.__demo()`.
  - **The loose papers (Oct 2026 refinement)** looked "quirky and artificial":
    rigid cards on constant spin, three shared bend shapes, 384px textures
    with ECG-like scribbles for text, a flat grey-blue back. Now:
    - **Textures** (`noteCanvas`): eight pages at 2x (1.5x on phones), real
      typed lines in DM Sans from a pool of study sentences (`textBlock`),
      handwriting with one baseline and x-height (`hand`), and per-page grain,
      a shaded edge, a thin cut line and letter folds (`finishPage`). Typed
      notes, lined handwriting, graph paper, a slide handout, Cornell notes,
      practice questions with the answer circled, a labelled cell, a textbook
      spread. No amber. **Fonts must be loaded first** (`fontsThen` lists
      every weight the pages use - add one there if you draw with a new one).
    - **Every sheet has its own bend** (`bendField`, `sheetGeometry`): a cupped
      curve about a random axis, an optional dog-ear, a faint ripple, three
      morph targets (its pose, a second pose, flat). It flexes between its two
      poses while it floats (`morphTargetInfluences[1]`) and is flat in the
      stack (`[0]`).
    - **Motion**: a sheet rocks about each axis between two angles at its own
      slow speed (`S.osc`) and slides a little sideways as it rocks; only the
      yaw drifts slowly on. It no longer spins like a card. Stays in 40
      sheets / 28 on phones.
    - **Shader** (`paperMaterial`): the back is paper with the writing faintly
      showing through, mirrored; a sheet seen nearly edge-on is dimmed, because
      a lit sliver reads as a white hairline glitch.
  - **The nav's entrance animation fills `backwards`, not `both`**, so a
    finished animation does not stay in effect over the bar. (It used to matter
    more: the old frosted bar had nothing to blur behind a backdrop root. The
    bar is solid now.)
  - **`overflow-x: clip`, never `hidden`**, on `html` and `body`. `hidden`
    creates a scroll container and every pinned (`position: sticky`) section
    stops pinning.
  - **No floating "Build my study plan" button on phones any more** (Nov 24,
    slop pass): the nav carries "Build my plan" the whole way down, so it was
    the same button twice, and it sat over the closing section's own buttons.
    `#sticky-cta` is still in the markup, hidden by CSS.
  - **The slop pass of Nov 24** (block "SLOP PASS, Nov 24" at the end of the
    stylesheet): the closing day cards are dealt DOWN the deck so every covered
    card shows its day and whole title (sideways, each card sliced the title of
    the one before); the phone features picture is shrunk to fit its frame by
    `fitFxPictures`, never cut; "test&nbsp;day." never breaks; the hero's last
    band no longer repeats the closing "Start tonight."; the classroom board
    says each student count once and has no strip under it; the footer
    wordmark is upright. `app.html` `maxDaysFor` gives Classroom and School
    999 days, as `PLAN_LIMITS` does (it capped them at 7).
  - The waitlist is gone on purpose: a waitlist contradicts a product that
    is already live, and its counter jumped from 47 to 100.

  `hero-bg.mp4` has been deleted: 1.6 MB committed and referenced by nothing.

  **The hero shader is the navy ripple, and that is a decision, not an
  oversight.** A monochrome mesh gradient — black through `#2e2e2e` to white,
  domain-warped noise, contour bands for a wireframe — was built and reverted
  in one sitting (`823564b`, reverted). It was a faithful version of the
  reference and it looked wrong here: the landing page is one blue, and a
  black-and-white hero above it made the rest of the page look like a
  different product. Try something else before trying that again. The 3D
  hero keeps the ripple as its background.

- **A second subscription is refused, and Manage plan exists (Oct 2026)** -
  see "Paid plans are the server's". Still to do in Stripe itself: switch
  on the Customer Portal and allow switching between Pro and VIP.

## Conventions

- ES5 style in `lesson.html` — `var`, no arrow functions, no template literals.
  Match the surrounding code.
- Comments explain *why*, especially the non-obvious constraints above. Several
  comments document bugs that were fixed; don't delete them.
- Escape user/model content before putting it in HTML or SVG (`esc()`).
- Never leak a question's answer into a prompt or a whiteboard label.

**Nov 20, the owner: no box.** The session card has no fill, border, radius or shadow any more, on a white page (dark: the dark page): the question is just the problem on the page, as in Focus. The footer still sticks to the bottom of the screen, on the page colour with no hairline. Do not put a card back around it.

**Nov 20, the owner: "the exact same nav design".** The lesson page uses the shared `sf-nav.js` app-mode bar again (logo, time, score, streak, theme, Dashboard), the same as every other app page; the custom `fx-nav` is gone and "End session early" is visible again. Do not give this page its own bar.

**Nov 20 (later), the owner: "not the Focus nav, just into the paper".** The lesson page's bar is the Paper design's own (prototypes/lesson-redesign/a.js), not the shared `sf-nav.js` and not Focus': leave button, the day's subject and title, the four parts of the session (Lesson, Words, Practice, Teach back) each with its own progress (`sfFxProgress` reads them off `sessionCards`; a part with no cards is hidden), then time, score chip, streak and a menu (dark mode, Dashboard, End session early). On a phone the parts fold into one thin bar under the nav.

**Nov 20 (final), the owner: "the same nav design as Focus".** The lesson page's bar is the Focus prototype's, exactly: white, no border, a borderless close button, ONE 12px progress track (the session), the time chip, the monochrome streak and a ⋯ menu (score, dark mode, Dashboard, End session early). No logo, no title, no phase labels. It is the page's own `<nav class="fx-nav" id="sbar">`, not `sf-nav.js`. This replaces the shared-nav and Paper-nav notes above.

**Nov 20, de-slop pass on the lesson page** (a `slop-check`; the owner: fix them). Done: the results screen, the recap and the "What to study more" list are plain sections (no bordered rounded cards, no left-rule boxes); the navy gradient "Science tip" box and the "Mistakes are how your brain grows" line are gone; the milestone banner is flat; no glow shadow under the Back-to-dashboard or chat buttons; the tutor panel has no blur; all 26 sparkle glyphs and the check/cross text glyphs are gone; chip labels are sentence case, not tracked caps; the nav's progress bar is a plain 4px line (it was a 12px pill with a shine - the owner: "Duolingo vibe"); the walkthrough link and End-session button are 44px tall. Audit: `audit-slop.js` reads 0 on every card, but it cannot see most of these - look at the styles too. Block "DE-SLOP" at the end of the stylesheet.

**Dec 18 (Lesson Design: one spacing scale, the owner: "redo the spacing ... graphs, words, and the spacing").** Block "LESSON DESIGN: ONE SPACING SCALE" at the end of `lesson.html`'s stylesheet. Every gap on a card is a step of 4, 8, 12, 16, 24, 32, 48 (`--sp-1`...`--sp-7`), picked by what the two things are to each other: chip row to question 12, question to answer 24 (20 on a phone, `--q-gap`), question to its instruction line 12, instruction to answer 12, answer to its own Check or confidence row 16, hint row 8, answer to verdict 16, last block to footer 32 (24 on a phone, `--foot-gap`), eyebrow to title 8, title to body 24. The page edge is `--gutter` (24px, 16px on a phone; it was 10px) and the top bar sits on the same edge. Read text (intros, lesson prose, a chart's notice) is 17px, line-height 1.6, at most 66ch; intro copy is left-aligned like its heading (it was centred at 1.85). "Show hint" and "Flag" are pulled back 14px so their words start on the column edge (a margin, never padding: `test_buttons.js`). The instruction lines under a question are one class, `.q-instr`, and the teach-it-back concept box is `.fy-concept` (both were inline styles). The classify card's Check is now `.btn .btn-primary` and its chips have no inset margin. The estimate, labelling, sequence and teach-it-back cards lost their inline margins (`.est-row`, `.write-row`), and the review-done card reads left like the rest. The teach-it-back card is: chips, a one-line title ("Explain it in your own words"), ONE panel for the idea (a small "The idea" label over the sentence, ink on the tint, `.fy-concept`), the tip as the label of the box (`.fy-tip`, 8px above it), the box, then Get AI feedback. The lesson picture is held to 56% of a laptop screen so the reading under it starts above the fold; charts get 16px inside their frame and 24px before the words under them. A new card should take its gaps from these variables, not new numbers.

**Nov 21 (starter pass).** The welcome card is "Today": the day's own steps as a numbered "big picture" and up to three "By the end you can" lines from its concepts (or key terms); the course path shows only when there is nothing else. Lesson parts are named The big idea / How it works / See the numbers / Key ideas (`test_data_page.js` reads "See the numbers"). Flashcard labels are larger and the trap card reads "A common mix-up" with no strikethrough (traps are still first). `sf-data.js` `lcName` keeps "O2" and "pH" capitalised in the table question. The interactive graph is capped at 380px wide, has no arrowheads, and its readout is in the sans font. Not done in the real app: the guess-first question (needs an authored question per day), the chart's area fill and value labels, and the graph's coordinate tag. Prototype: the Light and Oxygen Starter artifact.

**Nov 24 (systems of equations, the owner: "it gave me solve for x when you're supposed to give me x and y").** The equation card had ONE `equation` string and ONE answer box, so a systems lesson got "Solve for x" cards, and the app's own filler for the 18-equation day was always the same five one-variable shapes (`generatorsFor` routed only two-step, one-step, like terms, distribute and evaluate titles; every other title got that general mix). Now: **`sysSplit` / `sysAnswer` / `sysGrade` / `sysRoots`** (lesson.html, beside `sfCanon`) read a question by its SHAPE, so a system from the model, a teacher or the generator all work. Two equations in one `equation` line ("x + y = 5; x - y = 1", a semicolon, comma or "and") gives the topic `system`: header "Solve the system", the equations stacked under a left brace (`.mx-sys`), and **one labelled box per unknown** (`.mx-multi`). The page still has ONE hidden `#fill-input` that the boxes write into ("x = 3, y = 2"), so the grader, Enter (`data-sf-enter="next"`), the retry and the results screen did not change. **`sysGrade` is in `answerFill` before the fuzzy rules** and sets `corCmp` so they never run: "3, 2" used to read as 32 and "y = 2, x = 3" as 23. Any order, "(3, 2)" and "x = 3 and y = 2" are right; a missing unknown is wrong. **The same grader takes several roots of ONE unknown** ("x = 3 or x = -3": both needed, any order, "±3" counts; one root used to be marked right). **`genSystemEasy` / `genSystemSub` / `genSystemElim`** make the filler for a systems title (`generatorsFor` matches system, simultaneous, elimination, two equations/unknowns/variables first); 1 500 generated systems were checked by plugging the answer back in. `app.html` (`sysDay`) asks the model for "Solve the system" cards with both equations on one line and every unknown in the answer when the subject or notes are about systems. **Still one-variable filler, no generator: quadratics, inequalities, linear graphs and slope, exponents, factoring, radicals, proportions.** Each needs its own `gen*` and a title route in `generatorsFor`; the multi-box card and grader are already general. Not seen from a real model: what Haiku writes for a systems day.

**Nov 24 (maths variety, the owner: "expand the question variations ... for different scenarios").** The 18 equations of a maths day were: what the model wrote (12) plus filler from FIVE one-variable shapes, and the one word problem came from FOUR scenarios, whatever the lesson was about. **`sf-mathgen.js`** now holds **94 equation shapes in 16 families** (integers, order of operations, fractions, decimals, percent, ratios and proportions, exponents, radicals, inequalities, lines and coordinates, quadratics and factoring, geometry, data and probability, number theory and rounding, multi-step algebra, functions) and **22 word-problem scenarios** (tickets, fencing, sales tax, simple interest, trips, recipes, consecutive numbers, ages, savings, test averages, unit changes, temperature, growth, change, reverse percent, coins, work, coupons...). `SFMathGen.topicFor(title)` picks a family from the LESSON'S TITLE (narrower first: "factors and multiples" is number theory, "factoring quadratics" is not; `\bratios?\b`, not "ratio", or "operations" is a ratio); `generatorsFor` (lesson.html) asks it after the systems rule and before the generic ones, and the general "Algebra" mix gained six shapes. `wordPool(title)` gives a word-problem family its own scenarios, else all 26. Every generator returns `{eq, ans, why, hint, q, same}`; `q` is the card's header (28 characters or fewer, and NOT an acronym: the card lowercases it, so "Find the GCF" became "Find the gcf"). **Every answer is checked by code**: a test run (600 times per generator, answers recomputed from the problem TEXT, kept with the session notes and not in the repo) found three real bugs while it was written (a mode with a tie, "Four are known" over five numbers, "operations" routed to ratios). On the page, 258 generated problems were each answered on the real card and marked right, every word problem passed the page's own `swpValidate` with no step dropped, and all 94 shapes fit at 375px. **Looking at what a learner sees found what the answer checks could not**: the long-division bracket was drawn for ANY expression with a division sign (so `33 - 20 / 4 + 5` showed as `33 / 20`, and negatives lost their sign), `(x^2)^3` lost its brackets and `10^-2` showed a raw `^` (`mxPretty`), `4x + 6y when x = 2 and y = 7` was read as a system of equations (`sysSplit` now refuses when/if/given), "Answer as a fraction" sat under an answer that was a whole number, and a sentence-shaped problem lost its "?". **The grader learned three answer shapes** (`sysGrade`, before the fuzzy rules): a FRACTION ("5/6": same value in lowest terms, or the decimal; "56" used to be accepted), an INEQUALITY ("x > 7" or "7 < x"; the sign must match), and FACTORS in any order ("(x + 3)(x + 2)"). **`app.html` asks the model for the same families** (`SFMathGen.promptFor(key)`: the 12 headers and one rule saying how to write the problem and the answer) when the plan's SUBJECT names one; a systems lesson keeps its own rule. **Not covered: the model's own questions on non-maths subjects** (science, history, English, language...), which are written by the model from the notes, so their variety is a prompt matter, not code. Maths `errorspot` cards are still only what the model writes. Not seen from a real model: what Haiku writes for a fractions, inequalities or quadratics day with the new rules.

**Nov 24 (question versions for the non-maths cards, the owner: "keep the question TYPES but ... expand it for different scenarios").** `VERSIONS` in `sf-questions.js`: named angles per type ("New case", "Predict", "Why"...), 102 shared across 24 types plus 37 for language, history, CS and English (`VERSIONS_BY`). `versionPlan(types, day, subjectType)` names one angle for each question slot, numbered like the schema, rotated by day; it goes into the plan builder's QUESTIONS call (never the lesson call) and the teacher builder, and `versionHint` gives the lesson's top-up a short list. It returns '' for maths (its variety is `sf-mathgen.js`), skips a slot that already names a variant (`passage:inference`, `write:claim`), and never changes a type or its JSON shape. `test_versions.js`. **Not seen from a real model**: build a science, a history and a language plan on the live site and check the questions follow their angles without leaving the notes.

**Shapes and graphs on maths cards (Nov 25, the owner: "for the ones in geometry, and the ones that need actual shapes or visuals, put them in").** `sf-shapes.js`, `SFShapes.figure(text, {head, answer, done})` returns an SVG or ''. `lesson.html` calls it for the equation card and the word-problem card (`sfShapeBox` at render, `sfShapeAnswered` inside `showFeedback`), on a paper ground (`.art-paper`).
- **It reads the words, so a model's question gets a drawing too, and it draws only when its own sum comes to the answer key.** The same words asking for something else (a diagonal, the other students) get nothing. No key, no drawing.
- **Before the grade a picture shows only the givens, with "?" for what is asked.** A picture that IS the answer (an inequality's number line, two lines crossing, y read off a line) is hidden until the grade, and a first miss with tries left does not count as the grade.
- One picture a card: the older rate/percent table on word problems, and the lesson picture reopened after a miss, both give way to it.
- New picture: add a branch in `figure()` with its own answer check, then `test_shapes.js` (200 runs of every generator, wrong keys, traps, real cards at 375px and dark).
- Also fixed with it: "A octagon", a midpoint of two identical points, and a ribbon cut into 7.5 pieces.
- **Not seen from a real model**: build a geometry plan on the live site and see which of its questions get drawings.

**Nov 25: graded answers in dark mode.** The equation card, fill-in, system boxes and find-the-mistake steps still set pale green and red inline, so in dark mode the typed answer was invisible (contrast 1:1). They go through `sfGraded(el, right)` now (`.sel-right` / `.sel-wrong`). Never set a graded colour inline; `test_dark_graded.js` measures the contrast.

**Nov 25: find the mistake.** The step holding the mistake carries `data-error="1"`. It was found by searching each button's onclick source for "true", and the explanation is in that source, so "It is not true that..." turned every wrong step green. `test_errorspot.js`.

**Nov 25-26 (the AI reads the focus box and edits the lesson, `sf-request.js`).**
The owner asked whether "i need to work on more word problems" did anything: it
did not (a "priority" line beside a quota fixed in code). A keyword version was
rejected the same day ("make it so that the ai actually analyzes the requests and
just edits the lesson"). Now **one extra call** (`SFRequest.read`) labels each part
of what was typed, and the code turns the labels into edits: `counts` per question
type, `instructions` for the writer, `difficulty`, a maths `mathTopic`.
**The model never sets a number or writes what the learner is told** - tried on
the real model (claude-haiku-4-5 with api/generate's system prompt), both failed:
- Free to pick counts, "i dont get fractions" became 10 word problems a day and
  removed the find-the-mistake card. Now each ask is labelled `question_kind` /
  `topic` / `difficulty` / `theme_or_wording` / `impossible`; only a
  `question_kind` ask changes a count, `more` / `fewer` / `none` decide the number
  (`countFor`), and an ask must quote the learner's own words.
- Its replies promised a 30-day plan, "2 word problems" beside a count of 6, and
  scenario questions that were never added. The review line is written by
  `summary()` from the edits; impossible asks are listed in the learner's words.
- Its instructions repeated counts ("remove wordproblem questions"); such orders
  are dropped.
**Applied in both pages:** the plan builder changes the day's mix (`applyMix`,
same length; maths `mathCounts`, always 20), puts `SFRequest.lines` after the
learner brief and saves `plan.edits`; the lesson applies the counts (0 = none, no
teach-it-back or match card for a banned kind), uses the maths topic for its
filler and sends the same lines in the top-up. **A learner's request may override
the 90% equations rule; nothing else may.** A failed read never blocks a plan.
Also fixed: every maths top-up was thrown away for sharing the heading "Solve for
x". `test_focus_edits.js`. Not handled: the notes map does not see the request;
days and session length cannot change; a fractions request on a two-step lesson
fills with plain fraction arithmetic. Checked on the real model with 26 sample
requests and three whole lessons, through the local `claude` command - **not yet
on the deployed site.**

**Dec 2 (the teacher's way, `sf-method.js`).** The owner: notes with a specific way
of doing things (an equation, graphing, presenting, representing) must be taught
that way, "because the teacher did that". One call (`SFMethod.read`, up to 24k
chars of notes) returns up to 3 methods: steps, rules, layout, the teacher's
worked example, a quote. `judge` keeps a method only when the notes show it
(quote or 2+ example lines found), keeps example lines only if they are in the
notes (leading spaces and all), and drops rules that repeat a step. The review
screen shows them with "Teach it this way" (on by default). Applied: a block in
both day-prompt calls (`SFMethod.lines`), `plan.method`, a "Your teacher's way"
lesson page, "Show steps" on equation cards (steps only, never the example), a
panel after answers (writing/presenting methods show BEFORE a written answer),
the top-up, the walkthrough and the tutor (`api/chat.js` teacherWay).
**The uploads were losing the method:** Word equations were dropped by mammoth
(now read from the XML, `docxText`); text PDFs were one long line per page (now
rebuilt by position, `pdfLines`), and up to 4 pages that show work are looked at
as images (`api/extract` `mode:'layout'`); photos are asked how work is set out.
`test_teacher_method.js`. Real model (claude-haiku-4-5): 5 of 5 methods read
correctly, none in a facts-only page, two whole lessons followed theirs. Not
covered: the teacher builder, PowerPoint equations, graph drawing in the teacher's
style (the steps are shown, the picture is not redrawn), and handwritten photos
have not been tried.

**Dec 2 and 4 (practice in the teacher's way, `sf-teacherway.js`).** The
owner: showing the steps is not enough; the problems themselves must be done
the teacher's way. Two sources of problems:
- **Written by the model, then proved** (equations with operation lines,
  substitution, the box method): one call per method (at most 2) asks for 8 new
  problems laid out like the teacher's example; one is kept only if its shape
  matches and every blank can be proved by arithmetic. Eligible only if the
  teacher's own example proves.
- **Written by the app: ionic compounds**, copied from a real notebook page of
  the owner's (Dec 2): `Si ..... P` / valence electrons `Si4 P5` / charges
  `Si4+ P3-` / swapped subscripts `Si3P4` / `Silicon Phosphide` / `7 atoms`, the
  last three in one box, and "two positives/negatives cannot bond" asked as two
  buttons. No model call for these. `SFWay.compound(notes)` only decides
  whether the notes use this way (element pair joined by dots plus a correct
  formula or name): three readings of the photo disagreed on dot counts and
  small numbers, so its example lines are never trusted
  (`fixtures_ionic_reads.json`). Its steps replace the model reader's.
- **The owner's answers (Dec 4): the dots only separate the elements (they are
  printed, never a blank), and formulas are NOT shortened** (Mg2O2, not MgO).
  A rule line says so, which also reaches the lesson and question writers.
  Notes that say simplify/reduce, or show a shortened formula for a pair joined
  by dots, get only pairs that need no reducing. Textbooks write MgO; this is
  the teacher's way on the owner's word.
- Si-P is not really an ionic bond in textbook chemistry; kept because the
  teacher teaches it. Silicon pairs only with N and P, only when the notes use Si.
- An earlier version graded a made-up "element, dots, TC = total charge"
  notation. It was a misreading of "Te" and is gone.
- Card `teacherway` (not a `day.questions` type, like the data cards): the
  2nd, 5th and 9th practice questions (placed BEFORE the data cards, which
  keep 3rd and 6th), never the pre-test or an assignment, three a day cycling
  through the plan's problems. Plumbing: `DIRECT`, `RECALL_NEVER`,
  `MOMENT_NEVER`, dispatch, `submitControl`, `correctAnswerText`. No
  walkthrough buttons on it.
- Drawn as the teacher draws it: raised valence and charge blanks, one box when
  the rules say box; for equations a line through the equals signs and a boxed
  answer only when asked; a bordered grid for the box method.
- **The extra instructions box is read for the method too (Dec 6).** The reader
  gets the notes plus what was typed there (`methodText` in app.html), with line
  breaks and spacing kept; the box takes 1000 characters (the lesson's own focus
  line is still the flattened first 400), and has a "My teacher does it this
  way" starter. A learner can type the steps and a worked example, or
  `Al . . . Te / Al2Te3 / Aluminum Telluride`, instead of uploading them.
- **Understanding the box better (Dec 7).** The whole 1000 characters now reach
  the request reader, the learner brief and the saved plan (it silently dropped
  everything past 400). `>` and `<` survive. The request reader has a `method`
  label ("how they do the work"), so a way of working is never listed as
  "can't be changed"; those words go to the lesson writer. Typed words (never
  notes alone) are read loosely by `SFWay.compound(notes, typed)`: lowercase
  symbols, charges and a formula with no dots, or just "criss cross" /
  "swap the charges" with an ionic word. A method with no example of theirs
  gets one the app made, marked `layout: SFWay.MADE` and headed "An example",
  never "Your teacher's example". Unshortened formulas are used only when they
  say not to shorten; otherwise only pairs that need no shortening. `test_focus_understanding.js`. Not seen from the real model.
  Also: long notes make room for the typed words (`sf-method.js` reads only the
  first 24,000 characters); unticking "Teach it this way" also removes the
  request reader's method words and its review line; and a made-up example's
  card says "Fill in the blanks" and "The steps", never "your teacher's".
  Longest day prompt measured with a 1,000-character box: 39,245.
- **Checked on the real model (Dec 12), 12 typed messages + a whole ionic
  lesson.** Fixed from it: "dont shorten it" was read as "use full names
  instead of formulas" (the request reader's `method` label now includes rules
  about how the answer looks); `>` was stripped from the request words; the
  method reader filed the ionic method as "writing" beside ours (ours replaces
  it) and found a "way" in plain facts when anything was typed (a quote must
  sit wholly in the notes or wholly in the box, and a way found only in the
  box must be backed by the typed words); a biology lesson was promised "more
  word problems" (now "can't be changed"); and the lesson writer treated
  Si4P3, Al3Te2 and Na2Cl2 as formulas (the method now carries "write Si3P4,
  not Si4P3" and "a charge of 1 gives no subscript"). A real ionic lesson
  after the fixes had no shortened formula and no wrong one. Still the
  model's own: some generic cards (a chart, a word-parts card) are weak.
- Tests: `test_teacher_way.js` (the rules, Node) and
  `test_teacher_way_page.js`.
- **Not seen from the real model (Dec 4):** the lesson and questions written
  for an ionic plan - check they do not shorten formulas. The local `claude`
  sign-in had expired.
- Not covered: writing and presenting formats, graphing, drawn Lewis
  structures, polyatomic ions, transition metals: those only show the steps.
  When the ionic method is found it replaces every other method the reader
  found except writing and presenting ones, so a page that also teaches an
  equation method loses that one.

## Astryx: React code only

**The Astryx block below does NOT apply to StudyFlow's existing pages.** The
site is plain HTML, CSS and JavaScript with no build step (see "Stack"), and
Astryx is a React 19 component library. Do not apply its rules ("no `<div>`",
"start from a template", "no raw hex/px", themes) to any current page, script or
stylesheet; the design system above still governs them. Its rules apply only to
React code written with Astryx components, and there is none yet. Do not add
React or a bundler to the site unless the owner asks.

<!-- ASTRYX:START -->
Astryx v0.7.17 · 174 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then tokens (var(--color-*|--spacing-*|--radius-*)). No raw hex/px. No StyleX/Tailwind compiler here — don't use xstyle/utility classes directly. Some templates use StyleX and need a compiler plugin; see `astryx docs styling-overview`.
- THEMES: palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app (`editor set <name> spacing tight`), never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page: `editor how "<ask>"` names the `set … --on <part>` line. No app yet: `astryx experimental theme preview app <dir>` makes a starter app that shows the theme. To make or change a theme (colors, fonts, corners, spacing, a look from a picture), prefer the experimental theme editor over hand-written theme files: `astryx experimental theme editor new <name> --like neutral`, then `editor set <name> <thing> <value>` or `editor how "<what you want>"`; wire it with `astryx theme add <name>`; after each change look at it with `astryx experimental theme editor show <name> --png` (takes pictures of real components) and open the PNGs it writes; a theme change is not done until you have looked at the pictures. In code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->

## The Back button (`sf-back.js`, Dec 2026)

A phone's Back (or edge swipe) must not throw work away silently.
`SFBack.open(name, onBack)` adds one history entry and `SFBack.closed(name)`
takes it out; call `open` from a tap. The tutor, the walkthrough sheet and the
dashboard's layers close on Back. A lesson with an answer given, and a plan
being built, ask before leaving (Back, reload, close). The lesson does not
save its place: reopening starts at card 1, so the dashboard says "Start Day N
again", never "Resume". Sign-in pages leave with `location.replace`. A new
sheet or dialog should use `SFBack`.


**Dec 13 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js` / `lesson.html` (kinds `interest` and `avg`): "Simple interest" (match P, r, t, pick the working, type the amount; 7.RP.A.3) and "Hit the average" (type the total needed for all scores, then the missing score; 6.SP.A.3). Same rules as the other real-life cards: seed-built, computed keys, replace only generated equations, off with a teacher's method. `test_eq_interest_avg.js`. Not seen from a real model.

**Dec 14 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js` / `lesson.html`: kind `angles` ("Angle equation": a figure with one angle as (ax+b)°, name the relationship, build the equation from tiles, give x and the angle; 7.G.B.5) and kind `even` ("Same cost": try months until two plans cost the same, build the equation, pick the cheaper plan and the saving; the graph appears only after; 8.EE.C.8). Keys are computed; both are off with a teacher's method. A plain systems day gets neither (it keeps its x-and-y cards); Same cost needs a break-even, both-sides or two-plans title. `SFEqReal.assign` now falls back to the last two steps of `day.microTopic` when the title names no skill, and `SFMathGen.topicFor` no longer reads "graphing on a number line" as a lines day (both from real claude-haiku-4-5 titles). `run_all.sh` takes `SF_PORT`. `test_eq_angles_even.js`.

**Dec 16 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js` / `lesson.html`: kind `circle` ("Around or inside": one length marked, radius or diameter; edge or inside, then the working, then the number; 3.14 and a calculator's π both accepted; 7.G.B.4) and kind `change` ("How big a change": two bars to scale, tap the one that is 100%, the change, then the percent; dividing by the new amount is named; 7.RP.A.3). Keys are computed; both are off with a teacher's method. A circles title drops Get it alone and Split the shape (a real claude-haiku-4-5 title, "Circles: Circumference and Area", used to get a rectangle rug card off the word "area"). `test_eq_circle_change.js`. `realKind` cards skip `typedWalkthrough` in `fromWrongAnswer` (the equation scraper made false lines out of their explanations), and the sentence splitter there no longer splits on a decimal point.

**Dec 18 (daily question types, live since Dec 29).** Three more equation cards in `sf-eqreal.js` / `lesson.html`: `grow` ("Grow or shrink": pick the multiply-by-the-same-number rule, type the amount after n steps, type the LAST step's change; compound growth and decay; HSF.LE.A.1), `cover` ("Cover it": area minus a window or patio, exact division by what one covers, then a whole number - round UP to buy, DOWN to fit; 7.G.B.6, 7.EE.B.3, MP.4) and `chance` ("What are the chances?": tap the winning marbles, type the chance as winners over ALL, then expected wins in N tries; 7.SP.C.5-7). Routing is by the lesson's title in `kindsFor`; a compound-interest day drops the price and two-changes cards, a coverage day drops Get it alone, and conditional, compound-event and counting titles get no chance card. Each card's state has its own name (`_grState`, `_cvState`, `_chnState`). **Fixed:** "Up, then down" kept its state in `window._twState`, the same name the teacher's-way card uses; it is `_upState` now, and `test_eq_grow_cover_chance.js` fails if a state name is set by two render functions (`_aeState` is shared on purpose by the angle and same-cost cards). Research notes and what is not verified: `docs/question-design.md` section 23. Not seen from a real model beyond five Haiku day titles that all routed correctly; not in the teacher builder.

**Dec 19 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js` / `lesson.html`: `plan` ("Read the plan": count squares on a plan, type the two real sides, the real area, then draw a thing of a given real size with plus and minus; 7.G.A.1; "the area scaled once" is the named slip) and `sci` ("Slide the point": slide the decimal point by arrows, drag or keyboard, type the signed power, then how many times as large; 8.EE.A.3-4). The long number is a string of digits, never a float. Sliding is never a miss. State names `_plState`, `_sciState`; ids `pl-*`, `si-*` (`sc-*` is the self-check card). Two `sci` cards on one day take different pairs (seed suffix `|pairN`). `test_eq_plan_sci.js`. **Also changed:** the growth card is one line a step (five boxed rows pushed the rules under a phone's footer), its start amounts now suit each percent (the old ones let almost only 25% and 50% through, with a "new car" at $1,120), and Up-then-down uses prices that fit the thing; a hint (`.em-note`) that lands behind the sticky footer is scrolled above it, on every equation card (an observer beside `dtReveal`); `SFMathGen.topicFor` reads maps, blueprints and scale factor as ratios ("factor" sent them to quadratics, or they got plain algebra). **Seen with the real model:** notes that show any method at all set `plan.method`, and that switches off every one of these everyday cards except `alone` and `rule`: 3 of 4 real lessons built from ordinary notes got none. That is the rule as written (never show another way than the teacher's); whether a card may stay when its method is the teacher's own is the owner's decision. **Two guards from the same run:** a real word problem stated 96 for `4 × 3 × (2²)` and its explanation said "wait, let me recalculate". `swpExpected` now works out a step whose prompt ends in its own sum, and `secondThoughts` (`sf-questions.js`, in `lintQuestion` and `sanitizeDayQuestions`, not in a teacher's edit) drops a question whose explanation shows the model changing its mind.

**Dec 20 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js` / `lesson.html`: `sides` ("Find the sides": a rug or patio k longer than wide with a known area; tap the equation, tap the one with 0 on one side, turn a dial of signed factor pairs while an area box fills in, tap the zero of each bracket, then type the real sides; HSA.CED.A.1, A.3, HSA.REI.B.4b) and `cans` ("Two cans": two cylinders to scale, an ungraded guess, both radii, both volumes as a number times π, which holds more and by how much with 3.14; 8.G.C.9). Signed answers are read with `signedNumber` (`typedNumber` drops the minus). State names `_qsState`, `_cnState`; ids `qs-*`, `cn-*` (`cn-vl*` are the volume labels, `cn-v*` the inputs). Routing: factoring trinomials, solving quadratics by factoring and quadratic word problems get `sides`, but not the formula, completing the square, graphing, special patterns or a leading coefficient other than 1; any cylinder title gets `cans` except surface area and a cone lesson "related to cylinders" (both from real claude-haiku-4-5 titles). `SFMathGen.topicFor` now reads a bare "Factoring" title as quadratics. Both are off with a teacher's method. `test_eq_sides_cans.js`.

**Dec 21 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js`: `net` "Above and below zero" (6.NS.C.5, 7.NS.A.1c; four readings below/above/below/above, the learner types each, then the distance between the start and the end as two pieces added; numbers only, so it SURVIVES `plan.method`) and `prop` "Does it scale?" (7.RP.A.2a, 8.F.A.3; divide every row, same or changes, then predict, a fee adds two boxes; switched off by `plan.method`). Routing in `kindsFor` (integers / negative numbers / absolute value / number line; proportional relationships / ratio tables / constant of proportionality), tests in `test_eq_net_prop.js`. The research was thin (study papers unreadable; only the standards were read): see `docs/question-design.md` 26. Also fixed: in Two cans the dashed pour line is scrolled back into view on a phone.


**Dec 22 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js`: `receipts` "Two orders" (8.EE.C.8c, HSA.CED.A.3, HSA.REI.C.6; tap order 1's equation, pick how many times to buy it, type the new total, the money left after taking order 2 away, then both prices) and `fits` "How many fit?" (6.NS.A.1; pick the division, lay whole pieces on a strip, say what part of ONE piece the leftover is, type the total as a mixed number). Both are switched off by `plan.method`. Routing is by title in `kindsFor`: systems / elimination / two unknowns (never substitution, graphing or inequalities) and dividing fractions or mixed numbers. Test: `test_eq_receipts_fits.js`.

**Dec 23 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js` / `lesson.html`: kind `shadow` ("Shadow height": tap the matching side of the small triangle, then type the length; 8.G.A.5, HSG.SRT.B.5) and kind `draw` ("Draw the line": place two grid points that fit a story, the line draws, type when it reaches a target; any two points count; 8.F.B.4). Both ask only for numbers, so they stay when `plan.method` is set. The grid is an SVG with `role="application"`: tap shows a cursor and a readout, Place (or a second tap, or Enter) commits. On screens 360px and under, `.sp-card > .q-text` is smaller, and `fx-long` needs its own selector there or it wins. `test_eq_shadow_draw.js`. Not in the teacher builder.

**Dec 25 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js` / `lesson.html`: kind `order` ("What goes first?": pick the line that says a story, then tap the operation to do and type its value until one number is left; 5.OA.A.1-2, 6.EE.A.2c) and kind `wrap` ("Wrap the box": a CSS 3D box unfolds into its net, tap the faces the job covers - 6, 5 or 4 - then one area of each size, then the total; 6.G.A.4, 7.G.B.6). `order` keeps a tree (`orderTree`, `orderShow`, `orderDo`): a step counts when both its sides are plain numbers, so two right moves are both right, and it stays with `plan.method`; `wrap` is off with one. The generator refuses a story where an early tap would still give the right answer, so never write one as `a + b - c` (that is why the job story spends first). States `_ooState`, `_wbState`; ids `oo-*`, `wb-*`; no opacity, filter or overflow on `.wb-front` / `.wb-hinge`, it flattens the box. `test_eq_order_wrap.js` (`SF_ONLY=order|wrap`, `SF_SIZE=320|375d|1280|375r` run parts side by side).

**Dec 26 (daily question types, live since Dec 29).** Two more equation cards in `sf-eqreal.js` / `lesson.html`: kind `bar` ("Fill the bar": put the two numbers of a story and the "?" on a percent bar by drag or tap, type the missing one, then the bar moves on and asks a different one of part and percent; 6.RP.A.3c) and kind `trig` ("Stand at the angle": name the known side and x from the marked angle, pick the true equation of four, type the length to the nearest tenth; HSG.SRT.C.6, C.8). `bar` stays with `plan.method`, so its hint, retry notes, explanation and results line say only what the numbers MEAN (the test fails on "divide", "times", "decimal"); `trig` is off with one. **While the percent is unknown the bar is hatched, sits at 50% and says it is not to scale**, or it gives the answer away. The triangle is drawn to its true angle; the marked angle can be at the top, so opposite and adjacent swap; a seed is refused when any wrong way lands near the answer. sin, cos and tan are printed to three places, and both that answer and a calculator's count. Two cards on one day take different unknowns (seed suffix `|bN`, `nthCard`). States `_bfState`, `_tgState`; ids `bf-*`, `tg-*`. Routing: a percent title that is not about a sale, tax, tip or percent change gets `bar` first; a right-triangle trigonometry title gets `trig` and nothing else (`SFMathGen.topicFor` returns `trig`; never the law of sines, unit circle, identities, graphs or finding angles). **New maths family `trig` in `sf-mathgen.js`** (7 shapes on whole-number triangles, 2 word problems, a prompt rule): a trigonometry day used to be filled with "x + 7 = 15", and "Trigonometric ratios" got recipe proportions. `MATH_TITLE` also takes sine and cosine, SOHCAHTOA, percents, GCF, LCM, compound events and similar figures. **Find the mistake, every subject (`errorIsReal`, `sf-questions.js`):** on both real claude-haiku-4-5 maths days read, the line marked wrong was RIGHT. The model now writes that line again, written right, in `fix`; the card is dropped when the fix is the same line, when both lines are plain sums that come to the same number, or when the explanation says the whole thing has no error. **Never compare only the right side of an equation**: `2x + 3 = 10` against `2x + 6 = 10` is a real mistake (the first draft dropped it), so a line with letters before the `=` is judged by the identical-line rule alone. Nothing on screen shows `fix`. A teacher's own edit is not judged. `test_eq_bar_trig.js` (`SF_ONLY=bar|trig`, `SF_SIZE=320|375d|1280|375r`), `test_errorfix.js`. To run them without a server: `SF_DISK=$PWD SF_BASE=http://sf.disk/`.
**Fixed the same day, all in live code too:** (1) "Math: Order of operations" was filed as business and a real "Math: Surface area" plan as general, so they got NO equations: `classifySubject` now takes a title that says "Math:" or names a maths skill (`MATH_TITLE`, title only, never the notes) as maths; `test_math_titles.js`. (2) `kindsFor` sent "Geometric sequences" to unit conversion ("metric" inside "geometric"), surface area to the volume card, and transversals, transformations, the distance, midpoint and quadratic formulas, arcs and mean absolute deviation to cards about something else. (3) `SFMathGen.topicFor` answers nothing for sequences, transversals and transformations: the plan builder was telling the model to write twelve order-of-operations problems for "Arithmetic sequences". (3b) a title is read only up to its colon for this, so "Art: scale drawings" stays art. (4) Space never pressed a focused button anywhere in a lesson: the "Space means Next" shortcut swallowed it. (5) Shadow height's results line no longer shows a way of working. `SF_JOBS=4 run_all.sh` runs the suite four checks at a time.

**Dec 27 (daily question types, live since Dec 29).** Two more equation cards: kind `root` ("Square it up": a square's side or a cube's edge from its area or volume; pick the true equation, then find the number on a line, and for a square that is not perfect squeeze it: whole numbers, then tenths, then the nearer end; 8.EE.A.2, 8.NS.A.2) and kind `packs` ("Make them match": two rows of packs until the totals FIRST meet, then a cost or a count; or try numbers of equal bags, keep the biggest with nothing left over, then fill `a + b = g x (_ + _)`; 6.NS.B.4). **With `plan.method`, `packs` is off** (building multiples and trial sharing are ways of working) **and `root` gives only perfect squares and cubes**, never the tenths squeeze. An LCM card stores its story AND its follow-up question, so the saved answer makes sense alone. The line under a root card stays until the next tap. Every number is computed in `sf-eqreal.js`; the card only multiplies or counts what was tapped. Seeds can pin a kind (`|sq|est|cube`, `|lcm|gcf`) and `assign` does that from the title. States `_rtState`, `_pkState`; ids `rt-*`, `pk-*`. A roots or a factors-and-multiples title gets its card and nothing else; `MATH_TITLE` takes square and cube roots, perfect squares and irrational numbers, and `SFMathGen.topicFor` files them as `radicals`. **Wrong cards fixed the same day:** irrational numbers got Above and below zero, percent error got Price tag, compound probability got a simple-event card, work-rate got a proportion, midpoint and distance got Get it alone, scatter plots and perpendicular lines got Find the rule. Unequal rows are not counted as a wrong answer. `test_eq_root_packs.js` (`SF_ONLY=root|packs`, `SF_SIZE`, `SF_RULES=1`). **Seen from the real model and NOT fixed:** a find-the-mistake on a roots day said 72 is closer to 81 than to 64, and a word problem asked for a side length and answered with the perimeter; `errorIsReal` checks algebra, not sentences.

**Dec 28 (daily question types, live since Dec 29).** Two more equation cards: kind `leap` ("Leap ahead": a range input on a line of terms 3 to N, leap in one go or in stops and type what is there, pick the rule for n, then which term has a value; pins `|up|down|geo`) and kind `cut` ("Same-size pieces": an unmarked guess, two bars cut by steppers until every piece is one size, then four boxes; pins `|add|sub`). **With `plan.method`, `leap` stays and `cut` is off**; `assign` then sets `q.realPlain`, which skips the rule step, and `whyLeap(t, true)`, the hint and `leapSlip` never name a way of working (the test fails on "multiply", "divide", × and ÷). Never let the first term equal the change or twice it. `leapRuleMiss` finds the shown term a wrong rule gets wrong. Everything is HTML in theme colours, so nothing is inverted in dark mode; `lp-` is the lesson pager's prefix, these use `hp-*` and `cp-*`, states `_hpState`, `_cpState`. **New maths families** `arithseq`, `geoseq`, `sequences`, `fracadd` in `sf-mathgen.js`; a family whose key is not a word needs a name in `TOPIC_NAMES` (`sf-request.js`), it is shown to the learner. **`sequenceOk` (`sf-questions.js`) works every "next number / term N / which term / missing number / common difference or ratio" question out again from its own list and drops it when the key is wrong, no target is named or there are two blanks**; not on a teacher's edit. `repairJSON` mends a key with a lost or escaped quote. **A distractor equation must be solved too**: Square it up had areas (16) and volumes (216) where the wrong equation gave the right length. `mxSplit` keeps the dots of "5, 9, 13, ...", and `a(n)` is a function. `test_eq_leap_cut.js` (`SF_ONLY=leap|cut|day`, `SF_SIZE`, `SF_RULES=1`), `test_errorfix.js`.

**Dec 29 (daily question types, live since Dec 29).** Two more equation cards: kind `swap` ("Swap it in": two unknown prices; pick the comparison, tap each dearer tile to swap it for what it is worth, pick the bracket line, type one price then the other; pins `|more|less|times`) and kind `part` ("Part of a part": an unmarked guess, cut the shaded part of a rectangle into rows and tap some, the cuts then run across the whole, type the fraction of the whole). **Both stay with `plan.method` as a plain card** (`q.realPlain`): only the story and the answer boxes, and no hint, slip or explanation may name a way of working (the test fails on "swap", "bracket", "cut", "×" in `part`...). No wrong comparison or wrong line may be true for the right prices; two on one day differ in kind and in story (`|bN`). States `_swState`, `_ppState`; ids `sw-*`, `pp-*` (`pt-*` is Price tag). Routing: a substitution title (not with elimination) gets `swap` alone, multiplying fractions `part` alone (not by whole numbers, not "fraction of a number"). `test_eq_swap_part.js` (`SF_ONLY=swap|part`, `SF_SIZE`, `SF_RULES=1`). **Run browser tests side by side with `SF_DISK=$PWD SF_BASE=http://sf.disk/`**: python's server dropped a script under eight browsers and a card looked missing. **New maths families** `probability`, `compound`, `fracmul`; "Substitution method" is `systems` and is filled only with substitution pairs (`genSystemSub`, `genSystemSubB`); a bare "Probability" title is maths. **SM-2 records (live bug too):** `getQuestionHash` was the first 30 letters of the heading, so every "Solve for x" shared one record whose interval grew until `toISOString` threw; it now adds the equation, scenario or first step, `dashboard.html` `qHash` must stay the same function, and the interval stops at 365. `oneAmount` (`sf-questions.js`) keeps the simpler of "15/144 or 5/48". A fraction typed exactly as the key says is right even when the key is not in lowest terms. `test_math_families.js`, `test_sm2_maths.js`.

**Dec 23 (the owner: "when it's dark the other screens should go dark as well").** This REPLACES every "keeps a paper ground in dark mode" rule above. In dark mode a picture's panel is dark and its SVG is `filter:invert(.92) hue-rotate(180deg)` (block "DARK PICTURES" at the end of the stylesheet); HTML inside a panel is coloured by hand, never inverted, and nothing may be inverted twice. A new panel class that holds a drawing joins that selector list. A light tint therefore reads as a darker well. The pages outside the app (Home, Our story, Plans, Help, Terms, Privacy, both sign-ins) follow `studyflow_dark` through `sf-dark.css`.


**Jan 1 (daily question types, branch only until the owner says merge).** Two more equation cards: kind `limit` ("Pass or fail?": percent of the label, the two edges on a number line, tap which number the error is measured against, the percent error, pass or fail; percent-error titles get it alone) and kind `cuts` ("Missing angle": tap corners to cut a polygon from one corner, the total, then x; polygon angle titles get it alone, including "interior and exterior", never exterior-only, area or similar). Both are drawn and keyed by `sf-eqreal.js`; **with `plan.method` both are plain** (only the answers, no route named). The fair `limit` cases are all listed and then one picked, never drawn at random (a draw could miss them all). **`factorGrade` compares what each bracket adds up to**, so (2 + x)(x + 5) counts. A percent key "12.5% or 12%" keeps 12.5% (`oneAmount`). `test_eq_limit_cuts.js`.
