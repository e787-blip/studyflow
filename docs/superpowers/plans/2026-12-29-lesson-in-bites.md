# Lesson in Bites Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every new study day teaches in 4 to 6 small screens (look, get it, check me) for every subject.

**Architecture:** One new page-free file, `sf-bites.js`, owns the orders, prompts, checks, the old-field filler and the HTML of a bite. `app.html` calls it to write and check a lesson; `lesson.html` calls it to show one. A day without `bites` behaves exactly as today.

**Tech Stack:** ES5, no build step. Tests: Node + Playwright scripts in `.claude/skills/morning-check/scripts`.

**Spec:** `docs/superpowers/specs/2026-12-29-lesson-in-bites-design.md`

## Global Constraints

- ES5 in `sf-bites.js` and `lesson.html`: `var`, no arrows, no template literals.
- Every model string is escaped before it is HTML. Bites never touch score, streak, results, SM-2 or the answer log.
- 4 to 6 bites; heading at most 9 words; 3 options; Look `lines.to` and `code.prints` covered until answered.
- DM Sans, solid colours, no amber, no 3D edges, buttons from `sf-buttons.css`; works at 320px, dark mode and reduced motion.
- Old plans, teacher assignments and `teacher-build.html` unchanged. If `sf-bites.js` does not load, both pages do what they do today.
- Prompts stay under 60,000 characters. Marker `THIS CALL WRITES THE LESSON ONLY` stays.
- Nothing goes to `main` until the owner has seen it, except Task 1 (two bug fixes).

## Review Focus

1. The model answers the lesson call with the OLD shape (no bites): the day is kept and shown as an ordinary lesson. (Task 4)
2. The learner leaves a bite half answered, goes back, then forward: it is as they left it. (Task 3)
3. The second look fails, times out or returns junk: the plan still builds, with no retry of the lesson. (Task 4)
4. A saved plan whose bites are damaged (missing look, answer not an option): the lesson shows the good bites or the ordinary page, never a blank card. (Task 3)
5. Translate is on: checking an answer still works, because grading uses the option's number, never its text. (Task 3)

---

### Task 1: The two live bugs

**Files:** Modify `lesson.html` (concept row), `api/translate.js`. Test: create `scripts/test_watch_out.js`; extend `scripts/test_translate.js`.

- [ ] Test: a day with `concepts[0].misconception` = "Plants eat soil" renders no text "Plants eat soil" and no "Watch out" on the lesson card, in any part. The deck still shows "A common mix-up" for `misconceptions`.
- [ ] Test: the system prompt sent for `ko` contains "해요체" and for `es` does not.
- [ ] Run both, see them fail. Fix. See them pass. Commit alone (`Lesson: stop printing wrong beliefs as facts; Korean in one polite voice`).

### Task 2: `sf-bites.js`

**Files:** Create `sf-bites.js`, `scripts/test_bites.js`.

**Produces** (`window.SFBites` and `module.exports`):
- `orderFor({family, sub, kind, topic}) -> 'works'|'method'|'story'|'idea'|'reading'|'language'|'grammar'|'facts'`; `passFor({family, day, days, partSeen}) -> ''|'again'|'final'`. `final` only when the last day of 3 or more teaches a part an earlier BUILT day taught (`partSeen` comes from the days that built, never from the day number). Middle maths days are `''`
- `planFor(ctx) -> {order, pass, looks, first, lost, count}` where ctx is `{family, sub, like, kind, topic, day, days, partSeen, known}`
- `prompt(ctx) -> string`; ctx adds `subject, notes, topicOnly, part, brief, extra, taught, wantData`
- `clean(raw, {taught}) -> {title, microTopic, briefing, bites, myth, recap, data?} | null` (shape only, options shuffled, words moved)
- `faults(lesson) -> {hard:[{n,why}], soft:[{n,why}]}`; `n` is 1-based, 0 is the myth
- `lookPrompt(ctx, lesson)`, `readLook(raw) -> [{n,kind,why}]`, `fixPrompt(ctx, lesson, problems)`, `applyFix(lesson, raw) -> lesson`
- `settle(lesson, problems, order) -> lesson | null` (drop, cut, or null when too few are left)
- `derive(lesson, order)` fills `content, keyTerms, concepts, steps, misconceptions` in place
- `taughtFrom(days) -> {text, words}`; `context(day) -> string` for the questions call; `clash(day, equation) -> bool`
- `usable(day) -> bites[]` (checked again when shown; 3 or more is enough, because a cut lesson keeps 3, while the writer must send 4). After a drop or cut, `recap` is rebuilt from the headings left
- `html(bite, state, opts)`, `mythHtml(myth)`, `wholeHtml(recap)`; state `{open, back, miss:[], done, seen}`

- [ ] Test the order table for all 41 subtopics and every maths family, and an unknown one (`idea`).
- [ ] Test `faults` on the saved real lessons (fixtures copied to `scripts/bites/*.json`): 1 hard fault among them, the duplicate option.
- [ ] Test false sums, two-solution lines, duplicate options, answer not an option, bad look: hard. Early word, long sentence: soft.
- [ ] Test `passFor`: 3 parts in 3 days has no `final`; 2 parts in 3 days has one; with day 2 lost, its part is not `partSeen`.
- [ ] Test `settle`: drop for idea, cut for method, null under the minimum; bad myth removed.
- [ ] Test `html`: covered line hidden until `done`; hostile strings never become tags.
- [ ] Implement by moving the trial engine over; run; commit.

### Task 3: The lesson screens

**Files:** Modify `lesson.html`. Test: create `scripts/test_bites_page.js` and `scripts/bites_day.js` (fixture days).

**Consumes:** `SFBites.usable, html, mythHtml, wholeHtml`.

- [ ] `panes[i].html` may be a function, read everywhere through one helper `lpHtml(pane)` (first paint, jump, art, single-pane, SF_TRANSLATE_AHEAD). A tap redraws one inner box, so the page-turn animation does not replay.
- [ ] SF_TRANSLATE_AHEAD reads bite words, options, hints, myth and recap; test in Korean that answering makes no new call.
- [ ] The closing explain card does not say "again" on a bite day; a day's own `write` question appears once. Bite state in `sfLesson.bites[i]`.
- [ ] Footer: "Check me" → (question) → "Next" once answered. Arrow right does what the footer does. The rail opens only parts already reached.
- [ ] `applyLessonArt` patches the pane that holds `#lesson-art`.
- [ ] Welcome card on a bite day: briefing and "N short steps", no step or goal list. Deck: only bite words, skipped under 3, no trap.
- [ ] `buildQueue`: no pre-test and no first explain card on a bite day. Labelling card only for taught names.
- [ ] Tests: whole walk at 390 and 320px; miss, miss, reveal; go back; "know it well" opens on the question; old plan unchanged; assignment unchanged; damaged bites; keyboard only; dark; reduced motion; score stays 0/0.
- [ ] Commit.

### Task 4: The plan builder

**Files:** Modify `app.html`. Test: create `scripts/test_bites_build.js`; update `test_split_day`, `test_versions`, `test_teacher_method`, `test_focus_edits`, `test_buildscreen`, `test_e2e_cards` where the lesson prompt changed on purpose.

- [ ] Lesson call uses `SFBites.prompt`. Then code checks, second look, at most one repair, `settle`, `derive`; only then is `partLesson` set. Second look and repair use their own call with a 25s limit that swallows every failure and never touches `limitHit`, `signInLost` or `short`. Topic-only lessons skip the "added" kind. No bites in the reply: no second look.
- [ ] `sf-eqmoves.js` is loaded in `app.html`; a page test proves a two-solution line is caught there.
- [ ] Questions call gets `SFBites.context(day)`; an equation that matches a worked line is dropped.
- [ ] Later days get `taughtFrom` of the days already built.
- [ ] Shorter-retry note names the new fields. Whole-plan time limit allows for the extra call.
- [ ] Tests: clean path is 3 calls; second look fails → still 3 calls and a saved plan; a reported bite is repaired once; old-shape reply still saves; day 2 is told day 1's words; every subject sends the right order.
- [ ] Commit.

### Task 5: "I read best in"

**Files:** Modify `app.html` (grade and review screens), `login.html`, `sf-translate.js` if it has no setter. Test: create `scripts/test_reads_in.js`.

- [ ] Choice saved as `studyflow_user.readsIn` and applied to the same setting Translate already uses. English clears it. `login.html` keeps it.
- [ ] Tests: pick Korean → lesson opens with Korean chosen; survives signing in again; shown on review when the grade screen is skipped.
- [ ] Commit.

### Task 6: Prove it

- [ ] Before going live: a real multi-day plan on a preview deployment, reading `ms` and `out`. Local timing does not count.
- [ ] Add `sf-bites.js` to the parse list and the new tests to `run_all.sh`; full suite; compare any failure with a copy of `origin/main`.
- [ ] Real plans through the real page with the real model, one per order: read every word, English and Korean, 375 and 320px.
- [ ] Update `CLAUDE.md`, `docs/question-design.md` §6 (Barbieri 2023). Show the owner.

## Where it stands (2026-12-30, end of session)

Tasks 1-5 done. The two bug fixes are live (f4796cc). Nothing else of this branch is pushed.
Real lessons read in English: photosynthesis, revolution, opportunity cost, main idea, Spanish x2 days, comma splices, bones, first aid, Python loops, two-step equations x3 days. Good after the fixes committed here.

Left for Task 6:
- [ ] Korean, seen on the main-idea lesson: (1) one school word came out three ways (주요 아이디어, 주된 생각, 핵심 아이디어); (2) options "A dog" and "Dogs" both became 개, so two choices looked the same; (3) Korean words break in the middle of a line (`word-break: keep-all` on the bite text). The other lessons are not checked in Korean, nor at 320px.
- [ ] Rerun Spanish 2 days: "do not reteach" and the used-equations list were changed after the last real run.
- [ ] Triangles, First Amendment and debits were not read.
- [ ] Commit 5e0c271 (maths titles) fixes a bug that is also live: "Solving two-step equations" with notes gets no equations. It may ship alone after the suite.
- [ ] Full suite on this branch; time a real plan on a preview deployment; slop-check; advisor; show the owner.
