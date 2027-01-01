# Morning check log

Newest run first. Each morning adds one short entry and updates the backlog.

## Visual backlog

Top first. One item per morning. Tick it when done and say which run did it.

- [x] **Walkthroughs with no picture still use the old text board** (2026-09-30: `kind:'text'`, and every walk says the answer), which is
      sized for every row and shows one - a line of text over a screen of
      empty card (match, matchpairs, sentence and trace-table questions, and
      any question the lesson's picture does not cover). Give them the
      picture walkthrough's layout (`sfPicWalkRender`, `.pw-*`) without the
      picture: steps growing under each other, one tap each.
- [ ] **"Picture it" on the flashcard deck's back face** - a drawing of the
      concept, through `SFDraw.request` like `requestMomentArt`. A concept,
      not a question, so invariant 7 does not bite. Spends from the picture
      budget.
- [x] **Dark mode sweep of every visual card at 320px** (2026-12-22: finished - worked board fixed, picture walkthrough and labelling card fine. 2026-12-20: lesson card, deck, results at 320px dark look fine; worked board, picture walkthrough, labelling card not yet. 2026-09-30 at 390px: lesson art, labelling card, graded menus, feedback, results, worked-board heading fixed; 320px not yet swept): lesson card, deck,
      worked board, picture walkthrough, labelling card, results slots.
      Screenshot each; fix anything unreadable or off-palette.
- [x] **`workedExample.line` has no validator behind its 40-character cap** (2026-09-30: split at a clause break, never an equation)
      (live output broke it 2 of 4 times). Shorten or wrap it in `app.html`'s
      validator so the board's line never shrinks below phone size.
- [ ] **Concept-only days lean on `progressStrip`** - about half their rows
      have no picture. See CLAUDE.md Open items; a model `visual` is the fix.
- [x] **The picture walkthrough's "In the picture" step** (2026-09-30) names the blue part
      only in general ("the part drawn in blue"). Read the blue labels out of
      the drawing and name them ("Look at the valve, in blue").
- [x] **Text links in brand blue `#4a7cf6` are faint** (2026-12-28: the walkthrough links) (the walkthrough links on
      the pink feedback box, about 3.5:1). `#3567e0`, the button blue, reads better
      in light mode.
- [x] **Small brand-blue words elsewhere in the lesson** (2026-12-29: all of
      them, `--blue-ink`; `test_blue_words.js` keeps new ones out).
- [x] **The same faint blue on other pages** (2026-12-30: two on the teacher
      page; the three on the dashboard are icons, which pass at 3.8:1).

## Found, not fixed

(Anything a run found but did not get to. The next run starts here.)


## Runs

### 2027-01-01 - morning run
Merged 2 commits of `main` (one conflict in `test_translate.js`, kept ours).
Suite: 0 failed before. Live site blocked (000). No `add_repo` tool; repo was
already attached with push access. No bugs to fix.
Visual (yesterday's "found, not fixed"): in "Pour it in" the poured blue now has
the can's round bottom and a top surface, no empty sliver. Looked at, 320 light
and 375 dark. New check in `test_eq_area_round.js`.

### 2026-12-31 - morning run
Merged 8 commits of `main`, no conflicts. Suite: 0 failed before. Live site blocked
(000). No `add_repo` tool; repo was already attached, push check passed.
No bugs to fix.
Visual (better than the two open backlog items, which need model drawings the
owner switched off): in "Find the height", a triangle whose height is outside
had the slanted edge's length printed on top of the right-angle mark, where it
read as the dotted ground line's length. All 43 such triangles did it. Now it
is inside the triangle against its own edge. Looked at, 375 dark and 320 light.
New check in `test_eq_area_round.js`, fails 43 of 43 on the code before.
Rerun after the change: 0 failed.

### 2026-12-30 - morning run
Merged 58 commits of `main` (conflicts in `run_all.sh` and one lesson CSS line).
Suite: 1 failed. Live site blocked (000). No `add_repo` tool; push check passed.
Fixed: the new "Read the plan" + / - buttons used the faint brand blue
(`test_blue_words.js` caught it); now `--blue-ink`.
Visual: teacher page's top scores and activity counts, 3.8:1 before, now 5.5:1 by
day and 8.2:1 at night. Looked at, 390 light and dark. The test reads
`teacher.html` too.
Rerun after the change: 0 failed.

### 2026-12-29 - morning run
Suite: 0 failed before, after the visual change, and at the end. Live site
blocked (000). No `add_repo` tool; repo was already attached, push check passed.
Fixed (no test saw it; a screenshot did): in dark mode the title of a "Read the
chart" question and of a "See the numbers" chart was dark on dark (1.04:1,
invisible), left over from the 23 December dark panels. The Chart / Table switch
and the table were still white; now dark too. New `test_dark_charts.js`.
Visual: small blue words in the lesson (part names, "Key word", number discs,
"Part A", hovers) were 3.1-3.8:1 by day; now `--blue-ink`, 4.9:1 or more, and
7.5:1 or more at night. Looked at, 390 light and dark. New `test_blue_words.js`.
Both new tests fail on the code before. `SF_JOBS=6` took 5m30s with no flake.

### 2026-12-28 - morning run
Suite: 0 failed before. After: one page load dropped in `languages`
(ERR_ABORTED), which then passed twice on its own. Live site blocked (000).
No `add_repo` tool; repo was already attached and the push check passed.
Visual: the walkthrough links under an answer were faint: 3.4:1 on the pink
box, 4.2:1 in dark mode. Now the text-button blues, `#3567e0` by day (4.5:1)
and `#8db0ff` at night (7.4:1); the 1px hover lift and the press shift under it
are gone (no hover lift is the rule). Looked at, 390 light and dark. Contrast
check added to `test_walk_links.js`, fails without it.
Speed: `SF_JOBS=8` took 4m47s, not about 10m, but may be what dropped that
page load; rerun a lone failure by itself before believing it.

### 2026-12-27 - morning run
Suite: 0 failed, before and after. No bugs in the suite. Live site blocked (000).
No `add_repo` tool; repo was already attached and the push check passed.
Visual: the two walkthrough links under a missed question. On a 390px phone
they had an 11px hole between them; at 500px they touched side by side
("walkthrough →Work it out") because `body .sfwb-explain` outranked the
stacking rule. Now stacked and close, 44px targets kept. Looked at, 390 light
and dark, 500. New `test_walk_links.js`, fails without it.

### 2026-12-26 - morning run
Suite: 0 failed, before and after. No bugs to fix. Live site blocked (000).
Merged `main` in (dark mode on every page). No `add_repo` tool; repo was
already attached and the push worked.
Visual (picked over the backlog: its two open items need model drawings the
owner switched off): in dark mode the "StudyFlow" link back on Terms and
Privacy, the + marks on Help and the ticks on the Free and Classroom cards
kept their daytime colour (3.1-3.7:1); now light blue (8.7:1 or more). Looked at,
390px dark; light unchanged. New `test_dark_pages.js`, fails without it.
Runner: `run_all.sh` had grown to over an hour one test at a time; it now runs
three at once, same tests, limits and pass rules (9m43s).

### 2026-12-24 - morning run
Suite: 0 failed, before and after. No bugs to fix. Live site blocked (000).
Merged `main` in (launch checklist). The routine's `add_repo` tool did not
exist here; the repo was already attached and the push worked.
Visual: walkthrough step labels were spaced-out capitals (the Nov 20 cleanup
asks for sentence case); now "Part 1", "What was asked", and the "Walkthrough"
tag has no letter spacing. Looked at, 390px light and dark; check in `walk_pic.js`.

### 2026-12-23 - morning run
Suite: 0 failed, before and after. No bugs to fix. Live site blocked (000).
Visual: a corrected labelling card showed five red menus holding the RIGHT
words, so they read as wrong. Each now says "You chose ..." (or "You left this
blank") under it; the dead "<- correct" option that never showed is gone.
Looked at, 390px light and 320px dark; new check in `walk_pic.js`.
Note: the full suite now takes about 30 minutes here, not 5 - start it in the
background with no short `timeout` around it.

### 2026-12-22 - morning run
Suite: 1 failed (`translate`), live site blocked (000). That failure was the
test: the 20 December redesign moved the teach-it-back idea to `.fy-concept`.
Fixed: the walkthrough named a drawing's title and captions as parts ("Find
Valves let blood go one way..."); the graded labelling and Find it cards still
said "Tap each menu" / "Tap the picture" (now the score).
Visual: worked board in dark mode - the waiting card, disabled Back, Got it
and dots are faint outlines, not grey blocks. Looked at, 320px light and dark.

### 2026-12-20 - morning run
Suite: 77 ok, 1 failed (`library`); after the fixes 78 ok, 0 failed.
Fixed: the lungs picture was 80.1 KB gzipped, over the 80 KB cap - the extra
spaces inside its path data were removed (pixel-identical, now 77.6 KB). If
`prep_illustration.py lungs` is ever re-run it may grow back; collapse path
whitespace there too.
Visual (from today's dark-mode sweep at 320px, better than the backlog's next
item, which needs model drawings the owner switched off): ending a session
before answering anything said "100% You know this." over "0/0", saved 100
to the dashboard's scores and offered "Share my score". Now: a dash in an
empty ring, "Session ended / No questions answered this time.", a short note,
no share, no score saved. Checked at 320px light and dark; new check in
`test_visuals.js`. Live site blocked by the network policy (000).

### 2026-10-08 - every language, not just Spanish (asked for)
17 languages through the plan builder and lesson (`test_languages.js`, fails
13 ways on the code before). Fixed: CJK fill-ins and dictations dropped by
length/spacing rules; French elided dictation; Japanese dakuten graded wrong
instead of prompted; Russian/Hawaiian/Hindi/Mandarin/Turkish/Dutch plans
filed general (title-led match only, so history titles keep history).

### 2026-10-08 - "do the new cards actually show up?" (asked for, not a morning run)
Built history and Spanish plans in the real plan builder (every day's reply
filled in from the exact question list its prompt asked for) and ran every
day in the lesson page, with the notes-map call composing, naming a premade
shape, and failing. Found: a composed history day asked for none of the
three history cards; a composed Spanish day had no dictation, and a vocab
part listed as `categories` lost its sentence builder too; with the map
failing, the French Revolution went to civics on every day (era had no
terms) and never got "Then and now". Fixed in `sf-topics.js`
(`FAMILY_FIRST`, language parts always have `sentences`) and `app.html`
(era terms). New `test_e2e_cards.js` (fails 8 ways on the old code);
`check_topics.js` and `test_history.js` extended.

### 2026-09-30 - the visual pass (asked for, not a morning run)
Walked whole sessions at 390px, light and dark, and looked at every card.
Fixed: faux-bold serif headings (lesson + dashboard); dark-mode drawings on a
black ground (title invisible, labels smeared) - now paper; unreadable graded
menus in dark mode; eleven chip colours -> one blue + a difficulty meter;
purple UI accents -> blue/slate; the "slow down" banner firing off the
pre-test and staying on every card; results: 0% on an orange slab -> a ring,
duplicate questions in "What to study more", "Your answer: Check answers" /
"—"; text-only walkthroughs; bigger label pins; worked-example line cap;
dashboard header wrapping, dark ring number, orphan tile. New
`test_visuals.js` (fails 12 ways on the old code); `test_moment.js` updated
for the de-duplicated list. Suite 20/20.

### 2026-09-28 - set up
The suite was moved into the repo (`scripts/run_all.sh`, 17 checks - 18 with the plan builder's review test added 2026-09-29, all green
on main at `1e90cf4`). Checked that it catches real breakage: a syntax error
in `lesson.html` fails parse and every browser test; switching off the
"each picture once" rule fails the picture budget (60% of cards, 16 repeats).
The live site is blocked by this environment's network policy (`000`).
