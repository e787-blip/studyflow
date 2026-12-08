# Daily question types - run log

Branch `daily-question-types`. Nothing here is live until the owner says merge.

## Waiting to be merged: see the newest entry (the first 8 types are on main as of Dec 8)

## 2026-12-08 (in progress)

Finishing `sf-eqreal.js` (Price tag, Get it alone), left uncommitted by an
earlier cut-off run. If this entry still says in progress, the run was cut off.

## 2026-12-03 and 12-04

The Dec 3 run built two equation cards and was cut off (computer asleep)
before committing. The Dec 4 run finished them and added no third: 8 are
already waiting, and the owner should try them first.

**Improved first:** none of the six earlier types were re-checked this run.

**Added:** "Same to both sides" (8.EE.C.7, HSA.REI.A.1) and "Write the
equation" (7.EE.B.4a). Modes of the maths equation card. Everyday uses in the
stories: gym fees, taxi fares, tickets with a coupon, savings.

**Fixed on the way:** "Write the equation" was almost never picked (only every
other position was looked at: 0 of 4 real days); the tutor now sees the story
on these cards; at 320px with a streak the lesson's menu button hung off the
screen (an older bug, fixed here only, not on main).

**Real model** (`claude-haiku-4-5`, 4 calls on Dec 4 with the app's system
text but a SHORT hand-written prompt, not the app's full day prompt): 48
equations, every stated answer the code could read matched its own. Moves
cards were assigned on 4 of 4 days; writing cards only on the two-step day (2),
because both-sides, bracket and negative-answer equations are declined. The app's real day prompt also asks for simplify, evaluate and factor forms; only "Solve" cards qualify, so on a real day many of these cards may come from the app's own generated equations (not measured). The
cut-off run's own 6 calls were not saved, so they are not counted.

**Still needs work:** brackets `p(x + q) = r` (the other half of 7.EE.B.4a);
percent, unit-rate and rearrange-a-formula cards; not seen on a real phone;
not in the teacher builder; the two walkthrough links sit tight on a phone
(older, on every card).

**Tests:** `test_eq_moves.js` passes. Full suite: 11 failures. mix,
school_net, language, languages, library, topics_rules, topics_page fail the
same way on a clean copy of origin/main; app_predraw fails there too; zoom and
translate passed when rerun alone; draw_on fails now and then on both copies.
None found to be caused by this work.

## 2026-12-02

**Improved first:** no earlier card needed a code fix on re-use. Still open:
the fairtest "Does" prompt line (not re-checked against the model this run),
the teacher builder, ripple's single mix.

**Added**

- `grid`, "Fill the grid" (history social, geography human, cs systems).
- `whystep`, "Why this step?" (physical science, economics micro, cs algorithms).

**Evidence:** `docs/question-design.md` §15. Classroom quizzing at ages 11-18
(McDaniel et al. 2011, 8th grade; Agarwal et al. 2021 review); retrieval into
partly completed maps (Karpicke et al. 2014, ages 9-10); matrix notes (college
only). Menu-based self-explanation with feedback in high school geometry
(Aleven & Koedinger 1999/2002); typed explanations failing in class (Koedinger
& Aleven 2007); Bisra et al. 2018 excluded choose-the-rule studies, so its g is
not claimed. The deep-research report-writer step was skipped; the two notes
in `research_notes/Grids and step reasons/` are the record.

**Real model** (`claude-haiku-4-5`, 14 calls). Round 1: both history grids
refused (cells over 30 characters), and the right reason was the LONGEST of
three on most steps (guessable), and one line of working was cut mid-word.
Fixed: a long cell drops its column, not the card; the prompt asks for equal
lengths and the validator refuses a card guessable by length; a line over 120
characters refuses the card. Round 2: 2 of 2 whystep replies had broken
brackets inside the nested `wrong` list, which `repairJSON` could not save (the
whole question set would be lost). Fixed by flat `wrong1` / `wrong2` fields.
Round 3: 4 of 4 valid JSON, 5 of 8 cards kept; the 3 refused were real faults
(a right reason repeated as a wrong one, a missing wrong reason). Grids after
the fix: 4 of 4 kept. Seen and NOT caught by any check: a grid column the notes
never gave ("Organism type"), one invented fact ("Ended feudal system"), and
some weak steps ("Substitute the numbers").

**Tests:** `test_grid_steps.js` (fails on the code before: the types did not
exist). Full suite on port 8793 (8765 was another session's server): 8
failures, and the SAME 8 on a clean copy of origin/main on 8795 (mix,
school_net, buttons, language, languages, library, topics_rules, topics_page).
None are caused by this work. Two are stale tests: check_topics.js expects 25
premade mixes and there are 41 (all 41 survive), and test_mix.js names a
practical-subject mix twice.

**Artifact:** Scheduled section updated (versions 14 and 15), both cards tested
in headless Chrome first.

**Still needs work**

- The content lock: invented columns and facts in grids. A check that every
  cell's words appear in the notes would catch most of them.
- `whystep` steps are sometimes trivial ("substitute the numbers").
- The grid's columns widen a little as answers go in (sized to content).
- Not in the teacher builder; not seen on a real phone.

## 2026-12-01

**Improved first:** nothing in the earlier two cards needed a code change on
re-use; the "Does" prompt line and the teacher-builder gap are still open (see
below). Port 8765 was held by another session's server, so every test ran on
8793 (branch) and 8795 (a clean copy of main).

**Added**

- `ripple`, "What changes" (life science).
- `wordparts`, "Break the word" (physical science, psychology bioCog, health clinical).

**Evidence:** `docs/question-design.md` §14 (Griffiths & Grant 1985; Webb &
Boltt 1990; POE meta-analysis g = 0.98; Goodwin & Ahn 2013 d = 0.34 on
vocabulary; Crosson et al. on unfamiliar words). Abstracts only.

**Real model** (`claude-haiku-4-5`, 15 calls). First pass: "neurotransmitters"
split as neuro + transmit + ters, decoys written "trans means to put on", and a
climate ripple card with every row "up" and a row its links never mentioned.
Fixed in the prompt and the validator. After: food-web cards kept 2 of 2,
word cards kept 3 of 3 (neurotransmitter twice, endothermic once), climate
cards kept 0 of 5 (all rows the same way, or facts not in the links), so
ripple was taken out of earth science and physical geography.

**Tests:** `test_ripple_words.js` (fails 13 ways on the code before). Full
suite: 13 failures on the branch, 12 on clean main; the 4 only on the branch
(account, deck, translate, webart) passed when rerun alone. None are caused
by this work.

**Artifact:** Scheduled section updated (version 13), both cards tested in
headless Chrome first.

**Still needs work**

- Ripple only lives in one mix; geography and economics cards need notes with
  mixed directions, or a different prompt.
- The deep-research report-writer step was skipped; the two research notes
  are the record.
- Not in the teacher builder; not seen on a real phone.

## 2026-11-30 (first run)

**Added**

- `fairtest`, "Set up a fair test" (science, psychology).
- `twocases`, "Compare two cases" (science, psychology, economics, geography).

**Evidence** (abstracts read through search results, not full papers; details
and links in `docs/question-design.md` §13): Schwichow et al. 2016, 72 studies,
g = 0.61 for teaching control of variables; Chen & Klahr 1999; Alfieri et al.
2013, 57 experiments, d = 0.50 for comparing cases.

**Real model** (`claude-haiku-4-5`, 20 calls): both `twocases` cards had sound
keys. `fairtest` was hard: Haiku gives a factor it means to hold still one
value twice, whatever the field names. The page now makes the second choice
"Not <value>". Replaying every real reply: 15 of 17 cards kept, the 2 dropped
were broken ("which other factor...?", "Same book / Different books").

**Rejected, do not repeat without new evidence:** sentence combining as a tap
card; classifying new examples (too close to sorting; ages unverified);
answer-until-correct; confidence-based marking; odd one out.

**Artifact:** the Scheduled section was updated later the same day, at the
owner's request (version 11). The tool will not take `scheduled.js` alone: the
live page was read in full and republished unchanged with the new file.

**Still needs work**

- "Not sand" reads a little stiffly. A model that writes two real settings is
  better; re-check on live replies.
- The prompt line asking for a question starting "Does" was added after the
  last model call, so it is untested.
- Not added to the teacher builder's format lists.
- Not seen on a real phone, and motion was not watched frame by frame.
- `app_predraw`, `translate`, `review_change`, `mix`, `school_net`, `account`,
  `language`, `languages`, `library`, `topics_rules`, `topics_page` failed on
  untouched main on this machine (it kept sleeping, so some are timing).
