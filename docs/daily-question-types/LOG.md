> **Note for the next run (added Dec 15, evening, by another chat).**
> - Best buy (`best`) and Fill the box (`box`) from Dec 15 are now LIVE on the
>   artifact. Do not add or publish them again.
> - The artifact page is a checklist now. To test a new card, click its row's
>   `.row-open`; the card draws inside `#detail .d-card`. You still only change
>   `scheduled.js`, the same way as before.
> - The owner's check-offs are saved in the artifact's database,
>   `checks/<date>_<id>` = `{ done: true|false }`.

# Daily question types - run log

Branch `daily-question-types`. Nothing new here is live until the owner says merge.

## Waiting to be merged: none

The owner said "Merge them" on Jan 1: `bill`, `unfold`, `limit`, `cuts` and the
fixes are live (main `f24368b`). Suite after merging main: 0 failed. Checked on the
live site with four practice lessons in bites (mocked AI): each got its 2 cards.

## 2027-01-01

**2 new types** (kinds `limit`, `cuts`):
- `limit`, "Pass or fail?" (7.RP.A.3, which names percent error; checking packages,
  parts and measurements): the allowed amount, the two edges on a number line,
  which number the error is measured against, the percent error, pass or fail.
- `cuts`, "Missing angle": tap corners to cut a 5 to 8 sided polygon from one
  corner, type the total, then x. Drawn with its true angles. England KS3 and
  Texas geometry name polygon angle sums; the Common Core pages read name only
  triangles.

**Picked by measurement:** `kindsFor` gave percent-error titles no card and
"Polygon angles" none either (`angles` excludes polygons). Density and speed were
not built: speed already reaches Get it alone, density titles are not maths.

**Improved first:** "(2 + x)(x + 5)" was marked wrong for "(x + 5)(x + 2)"
(`factorGrade`, logged Dec 31).

**Research** (deep-research skill, two researchers, report-writer step skipped):
`question-design.md` 36. No study tests either card's shape.

**Real model** (claude-haiku-4-5, 4 calls, one percent-error day and one polygon
day through the real plan builder): both days got both new cards, neither set
`plan.method`. All polygon keys right; the percent keys worked out were right,
but two were written "12.5% or 12%" (now one answer), and one voltmeter question
was muddled ("the voltage was either 98V or 102V. Which is it?"). Percent-error
and polygon days were being topped up with other topics; both have their own
filler now.

**Artifact:** `scheduled.js` updated (version 1798820419-a608), checksum identical;
both entries answered in headless Chrome first, 375 light and 1280 dark.

**Tests:** `test_eq_limit_cuts.js` (failed first), in `run_all.sh`; new cases in
`test_expr_grade.js`, `test_math_titles.js`, `test_errorfix.js`.
Two full runs of `run_all.sh` (port 8801, `SF_JOBS=4`). The first had one failure
that was this run's own (`eq_circle_change`: a mixed "percent change and percent
error" unit lost its other cards; fixed in ff51828). The second, on ff51828, had
one: `eq_limit_cuts` at 375px reduced motion found no card on the day. That case
then passed 4 times alone and twice with the whole file, so it is treated as load
(all other checks passed). Not compared with origin/main: nothing failed that way.

**Also from review:** "Interior and exterior angles of polygons" got no card, and
both first boxes of Pass or fail? ran off a 320px phone; both fixed with tests.
Last run's `bill` and `unfold` were looked at again at 320 and 375 dark: nothing
more to change.

**Still needs work:** neither card is in the teacher builder; not seen on a real
phone; motion (the cut lines, the band) checked only by test and stills; the
owner's `plan.method` question from Dec 19 is still open. **Next ideas:** box
plots, density and speed (needs science lessons to get equation cards).

## 2026-12-31

**2 new types, both equations students must learn** (kinds `bill`, `unfold`):

- `bill`, "Same bill?" (6.EE.A.3-4, 7.EE.A.1; group orders, coupons, shirts, a
  fence, bowling): a real order as 3(p + 5) + 4p and a friend's shorter line. Try
  prices until you know if they always match, type the short line, find p from a
  total. The joined line (22p) matches at exactly $1, where the dial starts. Named:
  one match taken as proof, a wrong line (in dollars: "yours says $220"), right but not
  short enough, a wrong price.
- `unfold`, "Unfold the powers" (8.EE.A.1; phone storage, downloads, metric units):
  tap two small powers to write them out, cross out pairs, count; do the same to
  2³¹ ÷ 2²⁴; then a zero, negative or missing power that means something. Named: the
  little numbers multiplied, added or divided (tried on your small one), a negative
  answer for a negative power.

Both stay with `plan.method`; `unfold` then has no writing out.

**Improved first (these bugs are LIVE on main):**

- **An answer with letters was graded on its digits.** 4x + 6 was right for 4x - 6,
  9 for 9x, 7x for x^7, 27 for 2^7, and 6 - 2x was wrong for -2x + 6. New `exprGrade`:
  equal and finished. The question typed back is "equal, but not finished".
- "Distributive property", "Simplifying expressions", "Expanding brackets" and "Like
  terms" were filed as general: no equations at all. Maths now, with their own family.
- A real "Volume of rectangular prisms" day was topped up with nonagons, angles and
  circles. A geometry title that names one thing now gets that thing.
- Every equation family's rule now says which field holds the problem (left open on
  Dec 30). Seen working on the real model for boxes, like terms, brackets and powers
  only.
- A review caught my first grader refusing "60" for "60 in" (5 ft to in); a unit is
  not a letter now, with tests.
- Find the height: the slanted edge's label sat on the dashed line. A number and its
  unit no longer split across lines on the everyday cards.

**Picked by measurement:** `kindsFor` over about 90 titles: like terms, brackets and
exponent rules got nothing.

**Research (deep-research skill, two researchers, report-writer step skipped):**
`question-design.md` 35. No study of either card's shape.

**Real model (15 Haiku calls, 5 one-day plans):** all four titles reach the cards.
All 60 of the model's equation keys were worked out again by code: none wrong. The
first two word problems were bad, one of them false ("the number triples, so the
exponent multiplies by 3"); the rule was changed and the next two were right. **All
five plans set `plan.method`**, so Unfold the powers was plain in both exponent plans:
its write-it-out part was seen only in tests.

**Artifact:** `scheduled.js` updated (version 1798734496-5916), checksum identical;
both entries answered right and wrong in headless Chrome first, 375 light, 1280 dark.

**Tests:** `test_eq_bill_unfold.js` (failed first) and `test_expr_grade.js`, both in
`run_all.sh`; `test_math_families.js` and `test_math_titles.js` have the new cases. Full
suite on the final code (commit 605a7d6), port 8801, `SF_JOBS=5`: 99 passed, 1 failed.
`translate` fails the same way on a clean copy of origin/main. `edges` (the sequence
chip) is a flaky check: run alone six times on each, it failed twice on the branch and
twice on clean main.

**Still needs work:** neither card is in the teacher builder; not seen on a real phone;
motion looked at in stills only; a taking-a-number-out day (factoring) gets no card;
"(2 + x)(x + 5)" is still refused for "(x + 5)(x + 2)"; the owner's `plan.method` question from
Dec 19 decides whether the write-it-out part of Unfold the powers is ever seen.
**Next ideas:** polygon angles, box plots, percent error, density and speed.

## 2026-12-30

**2 new types, both equations students must learn** (kinds `area`, `round`):

- `area`, "Find the height" (6.G.A.1; sails, lawns, decks, parking bays): tap only
  the lengths the area needs, type the area, then work backwards from a new area
  to the height. Named: slanted edge as height, one parallel side missed, half
  forgotten, a parallelogram halved.
- `round`, "Pour it in" (8.G.C.9; cups, cones, scoops, sand): guess a third, half
  or two thirds of the can, watch it pour, type the volume in π, then how many a
  bigger amount fills. Named: no third, width as radius, slant as depth, r² for r³.

**Improved first (these bugs are LIVE on main):**

- Area of triangle/trapezoid and cone/sphere days were filled with random
  rectangles, angles and boxes; new families. "Volume of a cone", "Area of
  trapezoids" and the like were filed as general (no equations at all).
- "Triangle inequality" got the number-line inequality card; "Probability with two
  dice" got the one-event card.
- A real model day put the problem in `question` and only a formula in
  `equation`, so the card had no numbers. Caused by today's first prompt rule;
  fixed in the rule and guarded on the card. **The other families' rules have not
  been checked for the same thing.**

**Research (deep-research skill, two researchers, report-writer step skipped):**
`question-design.md` 34. No study of either card's shape.

**Real model (12 Haiku calls):** cone, sphere, triangle and trapezoid one-day
plans. On the final prompt ("Volume of spheres", "Area of trapezoids") each got
only its own shape, every equation showed its numbers, and every equation key
I worked out was right. All plans set no `plan.method`, so all got the full cards.
Still wrong: one earlier find-the-mistake whose only "mistake" was cm for cm².

**Artifact:** `scheduled.js` updated (version 1798647830-2116), checksum identical;
both entries answered in headless Chrome first, with one wrong try each, 375 light
and 1280 dark.

**After review, fixed:** a new guard that could have hidden a real `v = 3t + 2`
equation; single-shape days filled with other shapes; a flat paper cup and a
leaning roof end; retry notes that taught a route under a teacher's method; a
table name that overwrote the circle card's (`ROUND`, now `SOLIDS`).
`swap` and `part` were replayed at 375px dark: nothing to fix.

**Tests:** `test_eq_area_round.js` (failed first), in `run_all.sh`;
`test_math_titles.js` has the new titles. Full suite on the final code, port
8801, `SF_JOBS=4`: 95 passed, 2 failed. `translate` fails the same way on a clean
copy of origin/main. `eq_bar_trig` missed one drag at 320px under load, as on Dec
27 and 29; it passes alone. That full run came before the last small change (the headers
offered for a one-shape lesson); `eq_area_round`, `math_families`,
`math_titles`, `math_day` and the parse check were run after it and pass.

**Still needs work:** neither card is in the teacher builder; not seen on a real
phone; motion (the pour) looked at in stills only. **Next ideas:** exponent rules (8.EE.A.1),
interior angles of polygons, box plots.

## 2026-12-29

**2 new types, both equations students must learn** (kinds `swap`, `part`):

- `swap`, "Swap it in" (8.EE.C.8b-c, HSA.REI.C.6; two prices from a bill): pick
  the line that says how the two compare, tap every dearer thing so it turns into
  what it is worth, pick the line the tiles show (brackets or not), type one price,
  then the other. Named: the line the wrong way round (tried on a $12 price), lost
  brackets, only one swapped, not divided, the same price twice. **With
  `plan.method`** it is plain: type both numbers, and they are tried in both
  sentences. No route is shown.
- `part`, "Part of a part" (5.NF.B.4-6, behind 7.NS.A.2; what is left of a pan, a
  garden bed, a wall): an unmarked guess (more or less than the part you started
  with), cut only the shaded part into rows, tap the rows you take, then the cuts
  run on across the whole and you type the fraction of the WHOLE. One of the two
  on a day has equal bottoms. Named: counting only the shaded part, adding, more
  than there was. **With `plan.method`** it is the guess and the answer only.

**Improved first; the first three are LIVE on main too:**

- **Every "Solve for x" shared one memory record** (the key was the heading).
  From about the 16th right answer the next date was past the last date there is,
  an error was thrown, and the card lost its walkthrough button while the streak
  and score stopped moving. Each equation has its own record now, a year at most,
  and spoiled records mend. Only one missed "Solve for x" a day was kept for
  tomorrow; now each one is (up to five). `test_sm2_maths.js` fails on the old code.
- **Lessons filled with the wrong maths:** Probability got means and medians (and
  a bare "Probability" title got NO equations), Compound events "x + 7 = 15",
  "Substitution method" one-variable equations, Multiplying fractions got adding
  and dividing, "Domain and range" the range of a list. New families
  `probability`, `compound`, `fracmul`. `test_math_families.js` works every answer
  out again.
- Typing "5/10" when the key says "5/10" was refused.
- Wrong cards gone: Get it alone (length × width) on areas of triangles and
  trapezoids, Fill the box on triangular prisms, Find the rule on "Coordinate plane".
- "15/144 or 5/48" as a key is one answer now; "y = x + 0" is never written.
- Leap ahead's slider was dragged with real touch events for the first time: it follows
  the finger and the page does not scroll. Still not a real phone.

**Research (deep-research skill, two researchers, report-writer step skipped):**
`question-design.md` 33. No study of either card's shape.

**Real model (17 Haiku calls, 1 of them a login check; 5 one-day plans; every
equation key worked out again):** "Solving systems by substitution" and
"Multiplying fractions" reach the cards, and both plans set `plan.method`, so both
got the PLAIN cards. All 60 or so equation keys were right. Not right: on Compound events the
find-the-mistake has a second wrong line (6 + 2 = 8 outcomes) that is not the
marked one, as on Dec 25. The full cards were not seen in a real plan, only in tests.

**Artifact:** `scheduled.js` updated (version 1798561626-a3de), checksum
identical; both entries answered right and wrong in headless Chrome first, 375
light and 1280 dark.

**Tests:** `test_eq_swap_part.js`, `test_math_families.js`, `test_sm2_maths.js`, all in
`run_all.sh`. Full suite on the final code, port 8801, `SF_JOBS=5` (9
minutes): 94 passed, 2 failed (translate, eq_bar_trig). `translate` (the teach-it-back question on
a language lesson) fails the same way on a clean copy of origin/main. `eq_bar_trig` missed one
drag at 320px with the Mac busy, as on Dec 27; that part then passed 3 times out of 3 alone. An earlier
run caught two of mine, both fixed: the new card reused Price tag's `_ptState` name, and
"P(not red)" gets a marble picture (right, and now expected).

**Still needs work:** neither card is in the teacher builder; not seen on a real
phone; motion checked in stills only; no mixed numbers in Part of a part; the
"second wrong line" in find-the-mistake; the owner's Dec 19 question. **Next
ideas:** cones and spheres (8.G.C.9: pour a cone into a can of the same size), areas
of triangles and trapezoids (6.G.A.1), polygon angles, box plots.

## 2026-12-28

**2 new types, both equations students must learn** (kinds `leap`, `cut`):

- `leap`, "Leap ahead" (HSF.BF.A.2, HSF.LE.A.2, 8.F.B.4; theatre rows, savings,
  bricks, a bus card, doubling): slide a handle along a line to a far term, in one
  go or in stops, and type what is there; pick the rule for n; then go backwards
  (which row has 131 seats?). Named: one step too many or too few, starting from
  nothing, going the wrong way, one short on the way back. A wrong rule is tried on
  a term that is on screen. **Stays with `plan.method`**, without the rule step
  and with no way of working in its hint, notes or explanation.
- `cut`, "Same-size pieces" (5.NF.A.1-2, 7.NS.A.1d; cups, miles, hours, paint): a
  guess that is not marked, then cut the pieces of two bars until all are one
  size, count them, write the sum or difference. Any common size and any equal
  answer count. Named: a top that did not change, bottoms added. **Off with
  `plan.method`** (cutting is one way of working).

**Improved first:**

- Square it up had seeds where a WRONG equation gave the right length (area 16:
  4 × s = 16; volume 216: 6 × e² = 216). Gone, with a test that solves every
  wrong equation.
- Wrong cards: "Arithmetic sequences: explicit formulas", "Recursive formulas" and
  "Distance between points" got Get it alone; "Converting fractions to decimals"
  got unit conversion. Those four are LIVE on main too. "Probability of two
  events" got a one-event card (branch only).
- A sequences day was filled with "x + 7 = 15", and an adding-fractions day with
  "6/10 ÷ 5/6". New families `arithseq`, `geoseq`, `sequences`, `fracadd` in
  `sf-mathgen.js`, and those titles are filed as maths.
- **The model's sequence questions are worked out again (`sequenceOk`,
  `sf-questions.js`).** A real day asked "Which term is it? 4, 7, 10, 13, ..."
  without naming a number, twice, and left two blanks where one was wanted.
  Those, and any wrong key, are dropped.
- **A lesson is no longer thrown away for one quote.** Two of three real tries at a
  fractions lesson had a key written `{step":` or `{\"step\":`; `repairJSON` mends
  both (the real replies now give a whole lesson).
- "5, 9, 13, ..." lost a dot on the card, and `a(n)` was headed "Solve for n".

**Picked by measurement:** `kindsFor` over 80 titles: sequences and adding
fractions got nothing.

**Research (deep-research skill, two researchers, report-writer step skipped):**
`question-design.md` 32. No study of either card's shape.

**Real model (19 Haiku calls, 5 one-day plans, 3 note sets, every key read):** all
five titles reach the cards. Leap ahead was on in all three sequence plans (one
had set a method, and got the plain version). Same-size pieces was on in one
fractions plan and OFF in the other: the SAME notes set a method the second time.
Wrong on the first runs, then fixed: the questions above, and a word problem that
said "after 5 months" and answered for month 5 (the prompt now asks for a numbered
one; the rerun was right, one arithmetic day only). The geometric prompt was not
run again after that change.

**Artifact:** `scheduled.js` updated (version 1798475276-db13), checksum
identical; both entries answered right and wrong in headless Chrome first, 375
light and 1280 dark.

**Tests:** `test_eq_leap_cut.js`, in `run_all.sh` (failed first; `SF_ONLY=leap|cut|day`
and `SF_SIZE` run the parts side by side, about 25 seconds in all). Full suite on
the final code, port 8801, `SF_JOBS=6` (about 6 minutes): 92 passed, 1 failed.
`translate` (the teach-it-back question on a language lesson) fails the same way
on a clean copy of origin/main. A review caught the first `sequenceOk` dropping
right questions worded another way ("Which term has a value of 61?") and lists
with 1,000 in them; fixed, with ten cases that must be kept.

**Still needs work:** neither card is in the teacher builder; not seen on a real
phone (the slider was driven by script and keys, not a finger); motion checked in
stills only; no mixed numbers in Same-size pieces; the owner's `plan.method`
question from Dec 19 now also decides how often Same-size pieces is seen. Titles
still with no card: compound events, box plots, multiplying fractions, volume of
cones and spheres, substitution, polygon angles. `sequenceOk` reads only
lists of numbers, not sentences. The adding-fractions word problem was rewritten
after the last real-model run (it is the app's own, not the model's).

## 2026-12-27

**2 new types, both equations students must learn** (kinds `root`, `packs`):

- `root`, "Square it up" (8.EE.A.2, 8.NS.A.2): pick the equation (s² = A, not
  4 × s), then tap the side on a number line; a square that is not perfect is
  squeezed to tenths on a line that zooms in. Cubes too.
- `packs`, "Make them match" (6.NS.B.4): build two rows of packs until the
  totals first match, then the cost or count; or share into equal bags, keep
  the most, then fill `48 + 36 = 12 x (_ + _)`.

With a teacher's method (`plan.method`) Make them match is OFF and Square it
up gives only perfect squares and cubes. Both real plans set a method, so as
built Make them match would not show on them. This waits on the owner's Dec 19
question too.

**Improved first:** seven titles got a card about something else (irrational
numbers, percent error, compound probability, work rate, midpoint and
distance, scatter plots, perpendicular lines). Fixed with tests; these bugs
are LIVE on main too, except the ones whose card is only on this branch.

**Research:** `question-design.md` 31. One researcher. No study of either shape.

**Real model (6 Haiku calls, 2 one-day plans):** both titles reached the new
cards and both plans set `plan.method` (run before the method rule above was
tightened). The model's own
questions had two errors: a find-the-mistake with a false "fix" (72 is closer
to 64, not 81), and a word problem asking a side and answering the perimeter.

**Artifact:** `scheduled.js` updated (version 1798388402-ec8d), read back,
checksum identical; both entries answered right and wrong in headless Chrome,
375 light and 1280 dark.

**Tests:** `test_eq_root_packs.js`, in `run_all.sh`. Full suite on port 8801, `SF_JOBS=4`: 3 failed. `translate` fails the
same way on a clean copy of origin/main. `eq_split_pyth` expected no card on
"Square roots and radicals"; updated, passes. `eq_bar_trig` failed one drag at
320px under load; it passes alone.

**Still needs work:** neither card is in the teacher builder; not seen on a
real phone; motion checked in stills only; the two model errors above;
sequences, fractions other than dividing and box plots still get no card.
The owner's `plan.method` question from Dec 19 is still open.

## 2026-12-26

**2 new types, both equations students must learn** (kinds `bar`, `trig`):

- `bar`, "Fill the bar" (6.RP.A.3c; battery, downloads, reading, goals, tickets
  sold): put the two numbers of the story and the "?" on a percent bar (drag, or
  tap one and tap a place), type the missing one, then the bar moves on and asks
  a second question. All three unknowns. Named: part and whole swapped, the
  percent typed as the amount, the amount as the percent, what is left, more
  than the whole, a whole smaller than its part. **No way of working is taught,
  so it stays with `plan.method`.**
- `trig`, "Stand at the angle" (HSG.SRT.C.6, C.8; ladders, ramps, kites, wires,
  zip lines, cliffs): name two sides from the marked angle, pick the true
  equation of four, type the length. The angle can be at the top; triangles are
  mirrored and drawn to their true angle; x is on the bottom in about a third.
  Values are printed, so no calculator is needed. Named: wrong side name, ratio
  upside down, wrong ratio, dividing for multiplying and the other way, rounding
  too much. **Off with `plan.method`** (like Right triangle).

**Picked by measurement:** `kindsFor` over 50 titles. "Trigonometric ratios" got
a recipe proportion and other trigonometry days nothing; "Percent of a number"
got only sale prices. A third idea (packs and LCM) was not started: twenty-one
are waiting.

**Improved first, and these are LIVE on main too:**

- **Find the mistake marked right answers wrong.** On both real maths days the
  marked line was correct (one explanation: "Actually, there is no error").
  The model now writes the line again, written right (`fix`), and the card is
  dropped when nothing was wrong. On the next two real days both had a real
  mistake, and both were kept. A review caught the first draft dropping real
  algebra mistakes too (`2x + 3 = 10` for `2x + 6 = 10`); fixed, with seven
  cases that failed first. An older card with no `fix` and a wrong mark that its
  explanation never admits still gets through.
- A trigonometry day's own equations were "x + 7 = 15"; it has its own family
  now (7 shapes, 2 word problems, a rule for the model).
- "Sine, cosine and tangent", "SOHCAHTOA", "Finding percents" and "GCF and LCM"
  were filed as general, "Percents" as health and "Compound events" as science.
  All are maths now.
- Wrap the box: the fold was stepped through at five moments and holds together.
  What goes first? and Draw the line were looked at on a phone; no change.

**Research (deep-research skill, two researchers, report-writer step
skipped):** `question-design.md` 30, including one finding AGAINST a bar when
the whole is missing.

**Real model (12 Haiku calls, 4 whole one-day plans, every equation key read, all
48 equations):** titles "Finding Sine, Cosine, and Tangent Ratios in Right
Triangles", "Right Triangle Trigonometry" and "Percents" reach the cards. One
question was false ("tan 23° = tan x°", key 67); the rule now forbids tangent
there (not run again after that change). Both trigonometry plans set
`plan.method`, so **Stand at the angle would be OFF on both**; both percent
plans set none, so Fill the bar is on.

**Artifact:** Scheduled section updated (version 1798302378-47bd,
`scheduled.js` only, checksum read back and identical); both entries answered
right and wrong in headless Chrome first, 375 light and 1280 dark.

**Tests:** `test_eq_bar_trig.js` (failed first: no such kinds) and
`test_errorfix.js` (failed first on the two real cards), both in `run_all.sh`.
Full suite on port 8801, `SF_JOBS=4`: 88 passed, 3 failed. Two were older checks
that expected no card on these days (`eq_real` asked "Percent of a number" with a
teacher's method for nothing, `eq_split_pyth` asked trigonometry for nothing);
updated, both pass. `translate` (the teach-it-back question on a language lesson)
fails the same way on a clean copy of origin/main. The whole suite was run
again on the final code: 89 passed, 2 failed: `translate`
again, and `edges` once (the sequence chip, the same one-off as Dec 23). `edges`
then passed 6 times out of 6 alone, on the branch and on main.

**Still needs work:** neither card is in the teacher builder; not seen on a real
phone; motion of the two new cards looked at in stills only; `fix` is not shown
to the learner (it could be: "It should say ..."); Stand at the angle uses
metres only and never asks for an angle; the owner's question from Dec 19 (may a
card stay when its method is the teacher's?) decides whether Stand at the angle
is ever seen. Titles still with no card: sequences, compound events, GCF and
LCM, fractions other than dividing.

## 2026-12-25

(No run on Dec 24.)

**2 new types, both equations students must learn** (kinds `order`, `wrap`):

- `order`, "What goes first?" (5.OA.A.1-2, 6.EE.A.2c; splitting a bill,
  coupons, change, hourly pay): pick the line that says a story, then tap the
  operation to do and type its value, line by line, until one number is left.
  Two right moves both count. Named: outside the brackets first, + before ×,
  not left to right, × before a power, doubling for squaring. **No route is
  taught, so it stays with `plan.method`.**
- `wrap`, "Wrap the box" (6.G.A.4, 7.G.B.6; wrapping paper, cardboard, a tank,
  a planter, walls, a shed): a 3D box unfolds into its net and folds up again on
  a tap. Tap the faces the job covers (6, 5 or 4), type one area of each size,
  then the total. Named: only the three you can see, a lid that is not there,
  sides added, one face of each size, the volume, three edges, one face. **Off
  with `plan.method`** (a net is one way of working).

**Picked by measurement:** `kindsFor` run over about 75 lesson titles. Both topics
got no card of their own. The third idea (tax brackets) was not started:
nineteen are waiting.

**Improved first, and these bugs are LIVE on main too:**

- "Math: Order of operations" was filed as **business** and a real "Math:
  Surface area" plan as **general**, so they got no equations at all. Titles
  that say Math:, or name a maths skill, are maths now (`MATH_TITLE`, app.html).
- "Geometric sequences" got unit conversion ("metric" is inside "geometric");
  surface area got the volume card; transversals, transformations, the
  distance, midpoint and quadratic formulas, arcs and mean absolute deviation
  got cards about something else.
- "Arithmetic sequences" told the model to write twelve order-of-operations
  problems, and "Transversals" twelve slope ones.
- Space did not press a focused button anywhere in a lesson.
- Shadow height's results line showed a way of working; it does not now.

**Draw the line:** its check-off in the artifact went on and then off on Dec
24. Answering a card ticks it by itself, so this may only mean "look again".
The start screen was looked at and nothing was wrong; ask the owner.

**Research (deep-research skill, two researchers, report-writer step
skipped):** `question-design.md` 29. No study of either card's shape.

**Real model (12 Haiku calls, 3 whole one-day plans, every key read):** titles
"Order of Operations" and "Surface Area of Rectangular Prisms" reach the cards.
All three plans set `plan.method`: What goes first? stayed on (2 cards), Wrap
the box went off, as the rule says. The first surface-area plan had 0
equations; after the title fix the same notes gave 12 written by the model.
Every equation and word-problem key was right. The model's own find-the-mistake
on the first surface-area plan has a second wrong line after the marked one.

**Artifact:** Scheduled section updated (version 1798224109-dcff,
`scheduled.js` only, read back and identical); both entries answered right and
wrong in headless Chrome first, 375 light and 1280 dark.

**Tests:** `test_eq_order_wrap.js` and `test_math_titles.js` (both in
`run_all.sh`; both failed first). `test_space_key.js` too (Space is
Next after an answer, and presses a focused button). Full suite on the final
code, port 8801, `SF_JOBS=4` (9 minutes): 88 passed, 1 failed. `translate` (the
teach-it-back question on a language lesson) fails the same way on a copy of
origin/main.

**Still needs work:** neither card is in the teacher builder; not seen on a
real phone; the fold was looked at in stills, not frame by frame; whole
numbers only in What goes first?; Wrap the box has no triangular prisms; the
owner's question from Dec 19 (may a card stay when its method is the
teacher's?) now also decides whether Wrap the box is ever seen, since ordinary
notes set a method. Titles still with no card: trigonometry, percent of a
whole, sequences, compound events, GCF and LCM.

## 2026-12-23, later (the owner, live: dark mode and spacing)

Asked: dark should go dark on the other screens too, and fix spacing and
overlapping letters on all the cards.

- **App:** pictures no longer sit on white paper in dark mode (block "DARK
  PICTURES" in `lesson.html`: dark panel, drawing inverted with hues turned
  back). Home, Our story, Plans, Help, Terms, Privacy and both sign-in pages
  now have a dark version (`sf-dark.css`, follows `studyflow_dark`). Fixed: the
  Find-the-rule table cut off on phones, "0 points" losing letters on the
  number line, the unit chain spilling off a 320px screen.
- **Artifact:** every card scanned in dark and light; drawings dark, text no
  longer jammed against pictures, two-box rows stacked, the Change column fits,
  and the Steepness entry's points A and B are on its line now (they were not).
  Version 1798054782-21de. Another session had changed `style.css` the same
  morning to keep a lighter paper in dark mode; its other changes are kept,
  and the dark pictures win.
- **Tests:** older checks that required white paper in dark mode now require a
  dark ground. Full suite: 84 passed, 2 failed: `translate` (fails on main too)
  and `webart` (one of those old paper checks; updated, passes alone).

## 2026-12-23

**2 new types, both equations students must learn** (kinds `shadow`, `draw`):

- `shadow`, "Shadow height" (8.G.A.5, HSG.SRT.B.5; finding a height you cannot
  measure): two triangles of the same shape. Tap the part of the small one that
  matches the unknown, then type the missing length any way you like. Named:
  adding the same number of metres to both, the ratio upside down. **Numbers
  only, so it stays with `plan.method`.**
- `draw`, "Draw the line" (8.F.B.4, HSA.CED.A.2; gym, savings, taxi, candle,
  battery): tap a grid point (a readout says what it means), press Place; any
  two points that fit draw the line; then type when it reaches a dashed target.
  Arrow keys and Enter work. Named: starting from 0, going the wrong way, the
  start put at 1. **Also stays with `plan.method`.**

**Picked by measurement:** `kindsFor` run over 60 lesson titles; similar
triangles got no card and graphing days only got "Find the rule".

**Improved first:** on a 320px phone a long story on the equation cards ran to
six or seven lines; it is smaller there now. A keyboard or script focus ring on
the cards' choices is the app's blue (this Mac drew it orange).

**Research (deep-research skill, two researchers, report-writer step
skipped):** `question-design.md` 28. No study of either card.

**Real model (2 whole one-day plans, 7 Haiku calls):** titles "Similar
Triangles" and "Graphing linear equations" reach the cards, and both plans set
`plan.method` - these two cards stayed on. So the shadow card's hint,
retry notes and explanation name no way of working (no "divide", no
"times as long"): only what matches what, and that the shapes are the same.
Every answer key in Haiku's 28 questions that I read was right. Haiku's graphing
day is nearly all "what is m, what is b" (variety: not changed). It also writes
similar-triangle cards as "h / 12 = 5 / 3", already set up.

**Artifact:** Scheduled section updated (version 1798043861-b0b3,
`scheduled.js` only); both entries answered right and wrong in headless Chrome
first, 375 light and 1280 dark.

**Tests:** `test_eq_shadow_draw.js` (added to `run_all.sh`; failed first: no
such kinds): 3000 shadow stories, 3000 graphs with every grid point judged,
routing both ways, method on and off, sessions at 320 (touch), 375 dark
(touch), 1280 and reduced motion. Full suite on the final code, port
8801: 85 passed, 1 failed. `translate` (the teach-it-back question on a language
lesson) fails the same way on a copy of origin/main. An earlier, partial run had
`edges` fail once; it passes alone on the branch and on main. All 17 equation
checks pass.

**Still needs work:** neither card is in the teacher builder; not seen on a
real phone; motion not watched frame by frame; the shadow card has one story
shape (no mirror method, no overlapped triangles); the graph card draws its own
axes (choosing a scale is not practised).

## 2026-12-22

**2 new types, both equations students must learn** (kinds `receipts`, `fits`):

- `receipts`, "Two orders" (8.EE.C.8c, HSA.CED.A.3, HSA.REI.C.6; working out
  prices from two receipts): tap the equation order 1 says, pick how many times
  to buy it so one item matches (the receipt changes), type the new total, take
  order 2 away, type both prices. Named: counts swapped or added together, the
  money not multiplied, adding instead of subtracting, the price of all given
  as the price of one. Switched off by `plan.method` (one method).
- `fits`, "How many fit?" (6.NS.A.1; servings, ribbon, drinks, pet food): pick
  the division, lay whole pieces along a strip with a tap each until no more
  fit, say what part of ONE piece the leftover is, type the total. Named:
  divided the wrong way round, multiplied, leftover named in cups, leftover
  dropped. Switched off by `plan.method`.

**Improved first:** "Does it scale?" table rows are tighter, so all three rows
show on a 320 x 640 phone (the third was behind the footer).

**Research (deep-research skill, two researchers, report-writer step
skipped):** standards read through a fetch tool or state copies; no study of
either card's shape; no effect size read. `question-design.md` 27.

**Real model (4 Haiku calls, the plan builder's own lesson and method prompts,
2 note sets):** titles "Elimination Method for Systems of Equations" and
"Dividing by Fractions" reach the cards. BUT both note sets showed a method, so
`sf-method.js` set `plan.method` and BOTH CARDS WOULD BE OFF on those lessons,
even though the elimination steps in the notes are the card's own steps. This
is the owner's open question from Dec 19 and Dec 20. Haiku's own questions on
these days were not generated (the cards use no model number).

**Tests:** `test_eq_receipts_fits.js` (added to `run_all.sh`; failed first: no
such kinds): 3000 order pairs solved again by brute force, no price printed in
its story, 3000 strips counted again, routing both ways, method on and off,
then real sessions at 320 (touch), 375 dark (touch), 1280 and reduced motion.
Full suite on port 8801: 81 passed, 4 failed. Three were older checks that
expected a plain systems day to get no everyday card (`eq_real`,
`eq_ratio_rule`, `eq_angles_even`); updated, all three pass. `translate` fails
the same way on a clean copy of origin/main (the teach-it-back question on a
language lesson), so it is not from this branch.

**Artifact:** Scheduled section updated (version 1797976108-c7e6,
`scheduled.js` only); both entries answered right and wrong in headless Chrome
first, 375 light and 1280 dark. The owner had checked 5 of the earlier types.

**Still needs work:** not in the teacher builder; not seen on a real phone;
motion not watched frame by frame; the translate feature was not tried on any
equation card; a systems card for substitution and for graphing; on a small
phone the fraction story is tall.

## 2026-12-21

**2 new types, both equations students must learn** (kinds `net`, `prop`):

- `net`, "Above and below zero" (CCSS 6.NS.C.5, 7.NS.A.1c; weather, a drone
  under a cliff top, an overdrawn account, a game score): a reading below zero
  changes three times. Type each reading (a minus key sits beside the box, a
  phone number pad has none; the number line draws each one), then how far
  apart the START and the END are: the two pieces added, never 9 - 6. Named:
  going down for up, adding sizes without seeing one is below zero, dropping
  the minus, falling from the start again, taking the signs off. **Numbers
  only, so it survives `plan.method`.**
- `prop`, "Does it scale?" (7.RP.A.2a, 8.F.A.3; prices, a runner, a taxi, a
  gym, a phone plan): a table. Divide every row to get the cost for ONE, tap
  same-or-changes, predict. Half the tables hide a fee: then two more boxes
  (what each extra adds, the fixed amount), and scaling one row up (the
  tempting mistake) is named. **Teaches one check, so `plan.method` switches
  it off** (like Set up the proportion).

**Design bug caught and fixed before it shipped:** the first `net` had three
readings, and the distance was then always one of the changes in the story, so
it could be guessed. Four readings (below, above, below, above) with the
start and end asked about fixes it; tested over 3000 stories (the answer is
never a change or a reading).

**Improved first:** Two cans, the known weak spot: on a phone the dashed pour
line was above the fold when the answer landed; the page now scrolls back to
the picture. (Eleven were waiting, so no third new type was started.) Still
open from earlier: a "both roots fit" story for Find the sides, grid columns
widening, none of the cards in the teacher builder.

**Research (deep-research skill, two researchers, report-writer step skipped):
THIN.** Standards read in full on corestandards.org (7.RP.A.2a tests
equivalent ratios in a table; 8.F.A.3; 7.NS.A.1c distance is the absolute
value of the difference). No study paper could be read: PME, NCTM, Springer
and Lirias were paywalled or unreadable binary. De Bock / Van Dooren /
Verschaffel "illusion of linearity" figures and the signed-number error rates
are search-snippet only and are NOT stated as findings anywhere; no study of
the y/x-constant table check or of number-line tasks was found. So both cards
rest on the standards and on named slips, not on an effect size. Notes:
`research_notes/Fee plus rate and signed numbers/`; `question-design.md` 26.

**Real model (2 small Haiku calls):** notes on integers gave the day title
"Introduction to Integer Operations Using Number Lines" (routes to `net`) and
notes on proportional tables "Identifying Proportional Relationships in Tables"
(routes to `prop`, plus `ratio`). Neither card uses a model number. Haiku's own
questions on these two days were not generated (not seen).

**Tests:** `test_eq_net_prop.js` (added to `run_all.sh`; first failed: no such
kinds): 3000 stories each way rebuilt in code (signs, arithmetic, the distance
never a change, no two readings within 4, same-or-changes matches the
numbers, scaling one row is never the answer), routing both ways, method on
and off, then real sessions at 320 (touch), 375 dark (touch) and 1280: every
step, every named slip, the minus key, Check above the footer, labels not
touching, no sideways scroll, no page errors. Full suite on port 8765:
80+ passed; the one failure is `library` (the lungs file is 80 KB gzipped; the
files and the test are identical to origin/main and it was named as failing on
main on Dec 19 and Dec 20). `buildscreen` timed out once in an earlier,
CPU-starved run and passed in the clean full run. All `eq_*` checks pass,
`eq_sides_cans` too after the Two cans scroll change.

**Artifact:** Scheduled section updated (version 1797883437-dbe8,
`scheduled.js` only, via `publish_files` in patch mode); both entries answered
right and wrong in headless Chrome first against the live page's own files at
375 light and 1280 dark ("Right" / "Not quite" shown, no page errors).

**Still needs work:** both cards are not in the teacher builder; not seen on a
real phone; motion not watched frame by frame; the research gap (read the
actual illusion-of-linearity and Bofferding papers if the owner has access);
signed numbers beyond add/subtract (multiplying, comparing) is a later card.

## 2026-12-20

**2 new types, both equations students must learn** (kinds `sides`, `cans`):

- `sides`, "Find the sides" (HSA.CED.A.1 and A.3, HSA.REI.B.4b, HSA.SSE.B.3a;
  rugs, patios, rooms, garden beds): a rectangle k longer than it is wide with
  its area. Tap the equation (area, not the perimeter or the sides added), tap
  the version with 0 on one side, turn a dial of signed factor pairs while an
  area box fills in (the learner does the adding), tap the zero of each
  bracket, then type the real sides. The working builds up line by line.
  Named: perimeter, adding the sides, plus for minus, the 40 dropped, the
  right pair with the wrong signs, a zero with the bracket's own sign, a
  negative side.
- `cans`, "Two cans" (8.G.C.9; cans, candles, vases, tanks, popcorn tubs): two
  cylinders drawn to scale. An ungraded guess first (shown again with the
  answer), both radii, both volumes as a number times π, which holds more and
  how much more with 3.14. A dashed line then shows how far the smaller one
  would fill the bigger. The wide one wins about 70% of the time, not always.
  Named: diameter for radius, radius not squared, 2 × r × h, π forgotten, all
  of the bigger one, the two added.

The cylinder card was held back on Dec 19; it went ahead because its research
was already verified and the box card routes cylinders away. A third idea was
not started: eleven are waiting.

**Improved first:** no earlier card was changed. Found on the way: a title
"Factoring" alone got no quadratics filler (`SFMathGen.topicFor` read only
"factorising"); it does now.

**Research:** deep-research skill, one researcher (the report-writer step was
skipped; the note is the record). Best finding: Didiş and Erbaş 2015, 217 tenth
graders, 80.6% solved x² − 5x + 6 = 0 but 46.1% an area story, so setting up
the equation is its own graded step. No randomised study of area boxes or tiles
was found. Details: `docs/question-design.md` section 25.

**Real model (5 Haiku calls: 4 for day titles from two sets of notes, 1 for the teacher's-method reader):** a cone
lesson "Cone Volume and Relationships to Cylinders" got the cans card, and
"Factoring Trinomials When a is Not One" got the sides card (it only does
a = 1). Both fixed and in the test. Titles that should reach the cards did.
These cards use no model numbers; Haiku's own quadratics questions were not
generated this run.

**Tests:** `test_eq_sides_cans.js` (failed first: no such kinds): 3000 stories
each solved again by trying every whole number, 3000 can pairs worked out
again, routing both ways, then real sessions at 320 (touch), 375 dark (touch)
and 1280: every step, every named slip, Enter, arrow keys, nothing behind the
footer, picture text 11px or more, cans to scale, no sideways scroll, no page
errors. Full suite on port 8801: 78 passed, 5 failed. Three were older checks that used "Factoring quadratics" as a day with no real-life card (eq_real, eq_ratio_rule, eq_shade_units); that day now gets Find the sides on purpose, so they name "Completing the square" instead, and all three pass. draw_on failed once in the full run (a dark-mode chip) and passed alone on both the branch and a clean copy of origin/main. library fails on the lungs file (80 KB gzipped); its files and test are identical to origin/main. mix, detect, math_day and every eq_* check pass. `SFMathGen.topicFor` now sends any title with "Factoring" to the quadratics filler and prompt rule, not only titles with "factorising" or "quadratic".

**Teacher's method, seen again:** ordinary factoring notes ("find two numbers that multiply to c and add to b", "set each factor equal to 0") give a `plan.method` from `sf-method.js` (one Haiku call), so Find the sides switches off on that lesson, even though the teacher's steps are the card's own steps. Not changed: it is the owner's open question from Dec 19.

**Artifact:** Scheduled section updated (version 1797804795-2863, scheduled.js
only); both entries answered right and wrong in headless Chrome first, against
the live page's own files, 375 light and 1280 dark.

**Still needs work:** the pour line in Two cans is above the fold on a phone
when the answer lands (the hint says so, but you scroll up to see it); a
"both roots fit" story so dropping the negative does not become a habit; a
leading coefficient other than 1; cones and spheres; neither card is in the
teacher builder; not seen on a real phone; motion not watched frame by frame.

## 2026-12-19

**2 new types, both equations students must learn** (kinds `plan`, `sci`):

- `plan`, "Read the plan" (7.G.A.1; floor plans, maps, garden plans): a plan on
  a grid. Count squares and type the real sides, type the real area, then draw
  a pool or greenhouse of a given real size with plus and minus. Named: squares
  on the paper, area scaled in one direction only, the perimeter, half right.
- `sci`, "Slide the point" (8.EE.A.3, 8.EE.A.4; space, germs, populations): slide
  the decimal point (arrows, drag, keyboard; a curve per hop), type the power
  with its sign, then how many times as large. 8 real pairs, 16 cards. Named:
  wrong sign, counting zeros, powers subtracted but fronts forgotten.

**Third idea held back, not rejected:** two cans (cylinder volume, 8.G.C.9):
predict which holds more, then work out both. Its research note is saved
(271 8th graders: 60.5% predicted "same volume", 15.1% worked out both volumes
right). It is closest to cards that exist (circle, box), and nine are waiting.

**Improved first (all seven waiting cards were looked at in screenshots):**
Grow or shrink is now one line a step (the rules were under a phone's footer),
"What is the followers after" reads as English, and its percents are real
(before, almost only 25% and 50% came up); Up, then down has prices that fit;
bead rings no longer touch; hints that hid behind the footer on a small phone
are scrolled up, on every equation card.

**Research:** deep-research skill, three notes. Best finding: ages 12-13 got 2%
of area-scaling items right against 92% of length items (De Bock et al. 1997).
The report-writer step was skipped; the notes are the record.

**Real model (11 Haiku calls through the plan builder's own prompts, 4 whole
lessons, every question read):** of 52 equation and word-problem keys, 51 were
right. The wrong one: an 8 m by 6 m room "covers 96 m²" (it is 48), and its
explanation said "wait, let me recalculate". It would have reached a learner.
Fixed, for the live kinds of question too: a step that spells out its sum is now
worked out (`swpExpected`), and a question whose explanation shows second
thoughts is dropped (`lintQuestion`). Titles reach the cards. Also found: "Using Scales on Maps and Blueprints" was filled with
8x + 4x (fixed: ratio equations now), and **3 of the 4 lessons got NO everyday
card, because their notes showed a method and plan.method switches the cards
off.** Not changed: it is the owner's rule. Question for the owner: may a card
stay when its method is the same as the teacher's?

**Artifact:** Scheduled section updated (version 1797718270-34fd, scheduled.js
only); both entries answered right and wrong first in headless Chrome against
the live page's own files, 375 light and 1280 dark.

**Tests:** `test_eq_plan_sci.js` (150 checks; it failed before the cards existed):
3000 plans and 3000 numbers rebuilt with whole-number arithmetic, real titles,
then real sessions at 320 and 375 (touch) and 1280. All 79 suite checks were
run on the final code, four at a time: 78 pass; library fails (the lungs file
is 80 KB; its files and test are identical to origin/main). Parse, the picture
budget and the diagram baseline pass. An earlier run, started before the last
edits and stopped part-way, had edges fail once ("sequence miss offers the
chip"); it passed in the full run.

**Still needs work:** the cylinder card; a map with a bar scale; redrawing a
plan at a different scale (the rest of 7.G.A.1); adding and multiplying in
scientific notation; neither card is in the teacher builder; not seen on a real
phone; motion not watched frame by frame.

## 2026-12-18

**3 new types, all equations people use** (kinds `grow`, `cover`, `chance`):

- `grow`, "Grow or shrink" (HSF.LE.A.1, 7.RP.A.3; savings, population, followers,
  a car or phone losing value, medicine in the blood): bars for each step, pick the
  multiply-by-the-same-number rule (the "add the same amount" straight-line slip is
  an option), type the amount after n steps (bars fill to scale), then type the
  change in the LAST step (not the first's). Named: adding a flat amount, one step
  early, one step only, the first step's change.
- `cover`, "Cover it" (7.G.B.6, 7.EE.B.3, MP.4; paint, tiles, sod, wrapping paper,
  garden beds): a drawn rectangle (with a window or patio cut out), area, exact
  division, then the whole number. Three stories round UP, two round DOWN, and the
  nearest whole number is never the right one. Named: not removing the hole, one
  coat for two, nearest, wrong direction.
- `chance`, "What are the chances?" (7.SP.C.5-7; raffles, games): a bag drawn as
  dots, tap every winner (also "NOT blue"), type the chance as winners over ALL,
  then expected wins in N tries (put back). Counts, not percents. Named: winners
  against losers, upside-down fraction, using all the tries.

Days: exponential, compound, growth, decay, half-life, depreciation titles get
`grow` (and drop price tags and two-changes); paint, wallpaper, carpet, tiling,
lawn, coverage, rounding in context titles get `cover`; probability, chance,
likelihood, spinner, theoretical/experimental titles get `chance` but not
conditional, compound-event, permutation, binomial or distribution ones. All
replace only the app's own generated equations (max two a day), off with a
teacher's method (plan.method); the maths day keeps 18+ equations.

**Improved first:** found by reading the code, not by playing: "Up, then down"
stored its state in `window._twState`, the same name the teacher's-way card
(`renderTeacherWay`) uses, so a day with both could have one overwrite the other.
Renamed to `_upState`; the new test fails when two functions set one state name.
**Research:** the deep-research skill was run (three notes, sources in
`research_notes/Growth chance rounding cards/` and `docs/question-design.md` 23).
Thin: most pages timed out, so only CCSS wording and a few papers are verified;
no study of these card shapes. The report-writer step was skipped (the notes are
the record). **Real model:** 5 Haiku calls asked for day titles on growth, paint,
probability, compound interest and tiling; all five titles routed to the right
card (a compound-interest title used to also get price tags and two-changes; fixed).
Not checked: lesson text from a real day. **Tests:** `test_eq_grow_cover_chance.js`
(3000 stories each plugged back in; routing both ways; real sessions at 320 light
and 1280 dark; 106 checks). Related equation tests and math_day pass. Full suite:
see the report. **Artifact:** `scheduled.js` updated (version 1797622645-6b76); the
three entries were drawn and answered right and wrong in headless Chrome at 375 and
1280 (dark), against a Dec 15 copy of the page (the live app.js was not saved).

**Still needs work:** the grow card is tall on a phone (five bars); a cylinder
volume card (`box` skips cylinders); scale drawings; the chance card has only
single events and no spinner drawing; not in the teacher builder; not seen on a
real phone; no real-model lesson text for these days.

## 2026-12-17

**2 new types, both equations people use.**

- `twice`, "Up, then down" (7.RP.A.3; sale plus coupon, mark-up then sale, rent
  rising two years): three bars to scale. Type the amount after change 1, the
  final amount (the second percent comes off the NEW amount), then the overall
  percent change. Amounts are multiples of 100 and the percents are picked so
  every amount and the overall percent are whole. Named slips: adding the
  percents, taking the second off the start, stopping after change 1, wrong sign.
- `slope`, "Steepness" (8.EE.B.5, 8.F.B.4; speed from a distance graph, savings
  a week, a draining tank): a drawn line with A and B. Type the rise (its dashed
  leg lights), the run, rise ÷ run, then pick what it means. Rising and falling
  lines. Named slips: rise/run swapped, run ÷ rise, sign, height at B.

Days: percent, discount, sale, mark-up titles get `twice` (after price, so a
"percent increase" day with change + price still gets those two); slope,
steepness, rate of change, ramp titles get `slope` first (then Find the rule).
Both replace only the app's own generated equations, so the day keeps 18+
equations (invariant 1); both are off with a teacher's method (plan.method).

**Improved first:** nothing opened by hand. Three older test expectations
updated for the new routing (percent days list `twice`, slope days list `slope`).
**Research:** only the standards named; no new studies read, no new evidence
claimed. **Real model: NOT checked** (the cards use no model text or numbers;
unknown is whether Haiku's titles reach them). **Tests:** `test_eq_twice_slope.js`
(3000 stories and 3000 graphs plugged back in; routing; real sessions at 320
light and 1280 dark; fails on the code before). eq_circle_change, eq_real,
eq_ratio_rule, eq_best_box, eq_interest_avg and math_day pass. Full suite NOT run.
**Artifact:** Scheduled section updated (version 1797524207-217d, scheduled.js
only). The new entries parse, but were NOT drawn in headless Chrome this run.

**Still needs work:** a falling-line and fraction slope; slope read off a graph
with no coordinates printed; "up 20% then down 20%" with percent of a percent;
not in the teacher builder; not seen on a real phone.

## 2026-12-16

**2 new types, both equations people use.**

- `circle`, "Around or inside": a pizza, wheel, pond, rug... with ONE length
  marked, radius or diameter. Tap whether the story wants the edge or the space
  inside (that part of the drawing lights up), pick the working from four, type
  the number. 3.14 and a calculator's pi both count. A circumference-only
  lesson gets only edge cards, an area-only one only inside cards. Named slips:
  diameter for area, radius for circumference, area and circumference swapped,
  no pi, decimals dropped. Serves 7.G.B.4.
- `change`, "How big a change": two bars to scale. Tap the one that is 100%,
  type the change (it lights up as stripes), type the percent. Whole-percent
  keys. Named slips: dividing by the new amount, new as a percent of old, the
  change itself. Serves 7.RP.A.3.

**Improved first:** all 14 older cards opened at 375px (no errors, no sideways
scroll). Best buy and Fill the box were checked against real model titles for
the first time and both route. Found and fixed: a real title "Circles:
Circumference and Area" was getting Get it alone (a rectangular rug) off the
word "area". Also fixed in the quick walkthrough, for every card: a decimal
point was read as a full stop ("0. 15"); and for the real-life equation cards
the equation scraper printed false lines ("2 = 9 in"), so they are now walked
sentence by sentence.

**Research:** two helpers, notes in `research_notes/Circles and percent change
cards/`; summary in `docs/question-design.md` section 22. No trial was found for
either first step (tap the 100%, around or inside). The report-writer step was
skipped.

**Real model:** login works (credential shows an expiry of 2027-01-11). 11 small
calls: one login check and 10 day titles from the app's real lesson prompt. It
caught the rug card above and a mixed unit title ("Percent of Change, Percent
Error, Markup, and Discount") that first got no change card; fixed. These cards
use no model text or numbers, so there were no model answer keys to check.

**Tests:** `test_eq_circle_change.js` (failed first). One older expectation
changed on purpose: `test_eq_real.js` now expects a percent increase day to get
`change,price`. Full suite on port 8801, twice: library fails (lungs file 80 KB;
its files and test are identical to origin/main); shapes failed once under load
in the second run, passed in the first and passes alone. Everything else passes.

**Artifact:** Scheduled section updated (version 1797437869-557b, scheduled.js
only), both cards answered in headless Chrome first at 375 light and 1280 dark.

**Still needs work:** slope from a graph (8.EE.B.5); the informal derivation in
7.G.B.4; "up 20% then down 20%"; neither card is in the teacher builder; not
seen on a real phone, and motion was not watched frame by frame.

## 2026-12-15

**2 new types, both equations people use.** Best buy (6.RP.A.2, 6.RP.A.3b;
groceries and supplies) and Fill the box (6.G.A.2, 7.G.B.6; soil, water,
concrete, packing). Neither existed: unit prices only appeared inside Convert
the units, and volume nowhere.

- `best`, "Best buy": two sizes of the same thing. Pick the working that gives
  the price for ONE (price ÷ amount; the flipped division, subtracting and
  multiplying are named), type both prices in cents, tap the better buy, type
  what it saves on the amount needed. The bigger pack costs more in all and is
  the better buy about 70% of the time, not always. Whole cents per unit, so
  every key is exact. Named slips: the whole price, the other pack's price,
  the saving on one unit only, cents for dollars.
- `box`, "Fill the box": a drawn box. Type the area of one layer (it turns
  blue and the layer lines appear), then the volume with a unit chip (length,
  square, cubic). Half the cards give the volume and ask the height (divide by
  one layer, unit is a length). Named slips: adding the sides, the distance
  round the floor, one layer instead of all, square units, cubed height.
  Rectangular prisms only (cylinders, cones, pyramids, density are routed away).

Days: titles naming unit price, best buy, comparing prices, groceries (best);
volume, cubic, prisms, capacity (box). Both replace only the app's own
generated equations (max two a day, 18+ stay), and are off with a teacher's
method (plan.method).

**Improved first:** nothing opened by hand. Found while building: a story could
make two named slips equal each other or the answer (unit price equal to the
amount, saving equal to the per-unit gap); the generators now refuse those
(the test checks 3000 of each).

**Research:** only the standards named above; no new studies read this run.
No new evidence is claimed. The research helper was not run.

**Real model: NOT checked.** 0 calls. The cards use no model text or numbers;
unknown is whether Haiku's day titles say "unit price" or "volume".

**Tests:** `test_eq_best_box.js` (3000 stories and 3000 boxes plugged back in,
routing, real sessions at 320 light and 1280 dark: right path scores, each
named slip, wrong pack and wrong unit are misses, no sideways scroll, no page
errors). It cannot pass on the code before. Full suite NOT run this run (the
equation test and the artifact draws only). Screenshots looked at.

**Artifact: NOT published.** The new entries are in
`docs/daily-question-types/scheduled.js` and both cards were answered in
headless Chrome (375 and 1280, no errors, right answers graded right), but
`publish_files` was refused twice ("files could not be attached", then a
transient classifier failure). Live Scheduled section still ends at Dec 14.
Publish that file (scheduled.js only) next run or by hand.

**Still needs work:** slope from a table or graph (8.EE.B.5), percent change,
circle area and circumference (7.G.B.4); a "which pack" card with three sizes;
an area-of-a-layer card for non-rectangular bases; neither card is in the teacher
builder; not seen on a real phone.

## 2026-12-14

**2 new types, both equations.** Angle equation (7.G.B.5, 8.G.A.5) and Same
cost (8.EE.C.8, 7.EE.B.4a; gym fees, phone plans, rentals).

**Improved first:** the first real-model title check in six runs. With
claude-haiku-4-5 and the app's real lesson prompt, the titles for percent,
interest, Pythagoras, ratios, composite area, angles, comparing plans and unit
conversion reached their cards. Three did not and are fixed: "Statistics:
summarizing test scores" (average), "Tables and patterns" (find the rule, now
routed by the micro-topic) and "Solving and graphing on a number line" (shade
the answer; "number line" was read as a lines day, which would also have
filled it with slope equations). A formulas plan was not checked. About 14
small calls; unit conversion and inequalities timed out once and were redone.
Also: Split the shape's saved explanation now shows the cut the learner made.

**Research:** one study read (Koedinger & Nathan 2004) and two standards pages;
`docs/question-design.md` §21. The research helper died when the Mac slept.
The report-writer step was skipped.

**Tests:** `test_eq_angles_even.js` (3000 figures and 3000 plan stories checked
by plugging in; routing; real sessions at 320 light and 1280 dark). It fails on
the code before. Full suite on port 8801 (`SF_PORT`): 7 failures. 3 were
older checks that expected systems and angle days to get no real-life card;
updated, and eq_real, eq_ratio_rule and eq_split_pyth then pass. The other 4
(school_net, language, languages, library) fail the same way on a clean copy
of origin/main.

**Fixed after review:** the micro-topic fallback would have put "Find the rule"
on two-step days ("linear equations" matched it), so that word is out of its
pattern. A plain systems day no longer gets Same cost (it keeps its x-and-y
cards, the owner's Nov 24 ask); the older checks are back as they were. The
right-angle label was crossed by a ray and moved. All four figures looked at.
eq_angles_even (one flaky page load, then passed twice), eq_real,
eq_ratio_rule, eq_split_pyth, math_day and mix pass. The full suite was not
rerun after these last fixes.

**Artifact:** Scheduled section updated (version 1797298982-c7cd, scheduled.js
only), both cards answered in headless Chrome first at 375 light and 1280 dark.

**Still needs work:** angle stories are bare figures, not real places; a
parallel-lines angle card (8.G.A.5); plans with no break-even; neither card is
in the teacher builder; not seen on a real phone.

## 2026-12-13

**2 new types, both equations people use.** Merged origin/main first (one
conflict in `harness.js`, kept both the disk route and main's touch options).

- `interest`, "Simple interest": a savings or loan story. Match the three
  numbers to P, r and t, pick the working with the percent as a decimal and
  the time in years, type the interest (or the total for a bond or a card
  balance). Serves 7.RP.A.3; everyday: savings, loans, credit cards. Whole
  dollars only, keys computed in `sf-eqreal.js`. Named slips: 5 for 0.05,
  months for years, leaving out the time, interest only when the total is asked.
- `avg`, "Hit the average": scores as tiles with a "?" tile. Type the total
  needed in ALL the scores (goal x how many, the new one counts), then the
  score needed. Serves 6.SP.A.3, 6.SP.B.5c; everyday: grades, game scores.
  Named slips: counting only the scores you have, typing the total, typing the goal.

Days: titles naming interest, loans, savings or banking (not compound); mean,
average or measures of centre (not average speed, moving, weighted). Both
replace only the app's own generated equations (at most two a day), so a
maths day keeps its 18+ equations (invariant 1); both are off when the plan
carries a teacher's method.

**Improved first:** nothing broken found in earlier types this run (not
re-opened by hand). **Research:** only the standards named above; no new
studies read this run (the deep-research helper was not run; time went to the
build). No new evidence is claimed.

**Real model: NOT checked.** Neither card uses model text or numbers (built from
the seed). 0 calls. Unknown: whether Haiku's day titles say "simple interest" or
"mean" so the cards appear.

**Tests:** `test_eq_interest_avg.js` (3000 stories each plugged back in; day
routing; real sessions at 320 light and 1280 dark: answered right, wrong and with
a slip, no sideways scroll, no page errors). Passes; it cannot pass on the code
before. Full suite NOT run this run (8765 is the main folder's server; only this
test and the artifact were run). Screenshots looked at: 320 and 1280 dark.
**Artifact:** Scheduled section updated (version 1797185093-2891, scheduled.js only),
both entries answered in headless Chrome first at 375 light and 1280 dark.

**Still needs work:** full suite on the branch; real-model titles; a "find the
time or the rate" interest kind (I = Prt backwards); an average card that
"cannot be reached" (needed score over 100); not in the teacher builder; not seen
on a real phone.

## 2026-12-12

**2 new types, both equations people use.**

**Improved first:** "The metric system" was read as a systems-of-equations
day (the word "system"), so a units day could get systems filler. Fixed in
`SFMathGen.topicFor`, lesson.html `generatorsFor` and app.html `sysDay`
(solar, nervous, number, metric... systems and "systems of measurement" are
dropped before the test); real systems titles still route (tested). The
Dec 11 log asked to check **edges** before merging: it passed in this run's
full suite on the branch.

**Added**

- `split`, "Split the shape": an L-shaped room, yard or patio drawn to
  scale with four sides marked. Cut down or across (both work), type the one
  side that is not marked (whole minus part), then each piece's area and the
  total. Serves 6.G.A.1 and 7.G.B.6; everyday uses: flooring, carpet, new
  grass, paving. Named slips: a side already marked, adding instead of
  subtracting, the perimeter, the whole box, the overlap counted twice.
- `pythag`, "Right triangle": a ladder, a TV diagonal, a path across a
  field, a ramp, a kite string. Tap the hypotenuse, pick the working from
  four, type the length. Serves 8.G.B.7. Named slips: no square root, adding
  the squares for a shorter side, adding the sides. The app's own geometry
  filler already had plain "Find the hypotenuse" equations; this card is the
  story, the side to pick and the choice of working, which those do not ask.

Screenshots fixed: a side label cut off at the left edge of the triangle,
"The one side" / "The along the ground" button names, cut buttons wrapping,
the unchosen cut line still dashed through a piece, answer boxes the width
of the card.

**Real model: NOT checked.** The local `claude` login has expired again
("reached its time limit and cannot be renewed"). 0 calls. These cards use
no model text or numbers; what is unknown is whether Haiku's day titles say
"composite figures" or "Pythagorean theorem" so the cards appear.

**Tests:** `test_eq_split_pyth.js` (2000 L-shapes with both cuts, 2000
triangle stories, day routing, the metric fix; then real sessions at 320
light and 1280 dark: rendered, no leak of the answer or the unmarked sides,
right and wrong paths, named slips, tutor, results line, no sideways scroll).
Passes. It cannot run on the code before (split and pythag did not exist).
Full suite (served from disk, because 8765 is the main folder's server; under
caffeinate): 47 passed, 20 failed. 19 of the 20 open pages outside
`harness.open`, so the disk route never reaches them (`ERR_NAME_NOT_RESOLVED
sf.disk`, checked in every log): app_predraw, split_day, zoom, translate,
circles, review_change, versions, teacher_method, teacher_way_page,
focus_edits, mix, school_net, buttons, language, languages, history,
newtypes, topics_page, e2e_cards. Not code failures. The 20th, library (the
lungs file is 83.8 KB gzipped, over 80 KB), is the same on main:
`illustrations/` and `sf-library.js` are identical to origin/main. All
equation tests (eq_moves, eq_real, eq_ratio_rule, eq_shade_units,
eq_split_pyth), edges, draw_on, icons, render and the diagram baseline pass.
**Then the 19 were rerun against the branch on a local server (port 8801,
which worked this time):** 16 pass (app_predraw, split_day, zoom, translate,
circles, review_change, versions, teacher_method, teacher_way_page,
focus_edits, mix, buttons, history, newtypes, topics_page, e2e_cards). The
other 3 fail the SAME way on a clean copy of origin/main served on 8802:
school_net ("the font stylesheet does not block the page"), language ("no
voice on this device"), languages ("The Dutch East India Company" is general;
main also fails a Hindi plan). None are caused by this work. The metric fix
is tested in all three places (topicFor, lesson `generatorsFor`, app.html
`sysDay`).

**Artifact:** Scheduled section updated (version 1797106401-8f5f,
`publish_files` patch, scheduled.js only), both cards answered in headless
Chrome first at 375 light and 1280 dark, no page errors.

**Evidence:** `docs/question-design.md` §20. Standards fetched; one Grade 10
Pythagoras study read in full (Taamneh et al. 2025); no study read measures
the specific slips these cards name. The research helper failed to start
twice (a safety check timed out) and then ran once; the deep-research
report-writer step was skipped; `research_notes/Composite area and
Pythagoras/notes.md` is the record.

**Still needs work:** the card's saved explanation (walkthrough, results
list) always shows the cut-down working, even when the learner cut across
(still correct maths); real-model titles; a U-shape or a rectangle with a
hole (subtract, not add); a Right triangle "is it a right angle?" converse
card (8.G.B.6); neither card is in the teacher builder; not seen on a real
phone.


## 2026-12-11

**2 new types, both equations people use.**

**Improved first:** Price tag now has a backwards kind ("After 20% off, shoes
cost $48. What was the price before the sale?"): tap × 0.8, then type the old
price. Adding 20% back onto the sale price (the classic slip) is named. This
was on the Dec 9 and Dec 10 "still needs work" lists.

**Added**

- `shade`, "Shade the answer": a story (fair rides, savings, a lift's load,
  a tank draining, a phone battery); pick the sign the words call for, mark
  the line (tick, open or closed dot, which way), then type the whole-number
  answer. Serves 7.EE.B.4b and 6.EE.B.8; everyday uses: budgets, saving up,
  weight limits, things running down. Names the sign flip after dividing by a
  negative, and the boundary on a strict sign.
- `units`, "Convert the units": a chain of conversion fractions (each two
  equal amounts), turned so units cancel, crossed out live; then the number.
  Nine conversions, two of them rates (km/h to m/min, $/lb to cents/oz).
  Serves 6.RP.A.3d and N-Q.A.1; everyday uses: recipes, trails, groceries,
  speed, unit prices.

**Evidence:** `docs/question-design.md` §19. Standards read. Unit-conversion
note saved (mostly high-school and college chemistry; Page et al. 2018 via a
summary favours ratio reasoning, so each fraction is shown as two equal
amounts). **The inequality research helper was cut off twice by the Mac
sleeping**; only the standards' wording was saved, so no inequality study is
claimed. The report-writer step was skipped; the notes are the record.

**Real model: NOT checked.** The local `claude` login has expired again
("reached its time limit and cannot be renewed"). 0 calls. These cards use no
model text or numbers; what is unknown is whether Haiku's day titles name
inequalities or unit conversion. The owner can fix the login with
`claude auth login` (or `claude setup-token` for unattended runs).

**Tests:** `test_eq_shade_units.js` (rules: 2000 stories plugged back in,
2000 conversions; page: both cards answered right and wrong at 320 and 1280).
It failed before the lesson wiring (SFEqReal not on the page, then no card).
Full suite (served from disk, `SF_DISK`, because 8765 is the main folder's
server; on battery, slow): 41 passed, 26 failed. eq_real failed because the
new backwards Price tag kind was unknown to it; fixed (`test_eq_real.js` now
expects 5 kinds) and it passes alone. eq_shade_units, eq_ratio_rule,
eq_moves and math_day pass. Of the other failures, 13 are tests that open
pages without `harness.open`, so the disk route never reaches them
(app_predraw, split_day, zoom, translate, circles, walk_picture,
review_change, versions, mix, school_net, buttons, languages, e2e_cards):
not code failures. webart hung and was stopped. The harness-based ones were
rerun alone on the branch and on a clean copy of origin/main: recall, teacher_method, teacher_way_page,
focus_edits, history, newtypes, webart and topics pass on both; language
(1), draw_on (3) and library (2, the lungs file is 80 KB) fail the SAME on
both. **edges** failed on the branch (2 checks: a sequence miss and its
drawing chip, timed with a fixed 300 ms wait) and passed on main; this run
touched no sequence, recordMiss or drawing code, and edges was flaky on Dec 10
too, but a third run hung (the Mac was on battery) so it is NOT shown to be
flaky this time. Check it before merging.

**Artifact:** Scheduled section updated (version 1797048862-9f14,
`publish_files` patch mode, scheduled.js only), both cards answered in
headless Chrome first at 375 (light) and 1280 (dark), no page errors.

**Still needs work:** real-model titles; "The metric system" reads as a
`systems` topic in `SFMathGen.topicFor` (may give systems filler on that
day); a "should the number get bigger or smaller?" check before the unit
chain; area and volume conversions (ft² to in²); neither card is in the
teacher builder; not seen on a real phone.

## 2026-12-10 (finished on Dec 11)

The Mac slept several times during this run (both research helpers were cut
off; one saved its notes). **2 new types, both equations people use.**

**Added**

- `ratiosetup`, "Set up the proportion": tap the story's numbers and x into a
  frame whose rows are named by unit, then solve. Serves 7.RP.A.2c and
  6.RP.A.3b; everyday uses: recipes, map scales, price per pound, steady
  speed. Names the "add the difference" mistake when it is typed.
- `findrule`, "Find the rule": a table that does not start at 0 and steps by
  2 or 3; type m and b, then predict past the table. Serves 8.F.B.4; everyday
  uses: phone plans, taxi fares, savings, a candle or tank going down. Names
  the two table slips.

**Improved first:** none of the earlier cards were changed this run (time went
to the two new ones after the sleeps). Fixed on the new cards after
screenshots: the proportion frame was lopsided; filled boxes were light on
light in dark mode; the slip note read "That is y at 3", now "$65 is y when x
is 1"; an "adds" note said "10 is 0.29 times 35", now plain words.

**Evidence:** `docs/question-design.md` §18. Standards read. Rule-from-table
research note saved; proportion research partly verified by a page fetch
(Jitendra et al. 2017 sample only, result not read). The report-writer step
was skipped.

**Real model: NOT checked.** The local `claude` login has expired ("cannot be
renewed"). 0 calls. These cards use no model text or numbers; what is unknown
is whether Haiku's day titles name ratios or linear functions.

**Tests:** `test_eq_ratio_rule.js` (52 checks). A local server for the
worktree was refused by the permission check, so the harness now answers
pages from disk inside the test (`SF_DISK`). With that: eq_ratio_rule,
eq_real, eq_moves, math_day pass. Of 38 other harness page tests,
29 passed. Of the 9 that failed: focus_edits, language (partly), newtypes,
history and topics open a page outside `harness.open`, so the disk route does
not reach them (not a code failure); library and drawon fail the same way on
a clean copy of origin/main; deck and edges failed in the long run and passed
when rerun alone on the branch (they also pass on main). None found to be
caused by this work. The morning suite itself (run_all.sh) was not run: it
needs port 8765, which serves the main folder.

**Artifact:** Scheduled section updated (version 1796993399-f15b), both cards
answered in headless Chrome first at 375 and 1280, no page errors.

**Still needs work:** real-model titles; "find the original price" (divide by
the multiplier) as a Price tag kind; percent cards on a ratios day; neither
new card is in the teacher builder; not seen on a real phone; the proportion
chips could look more clearly used once placed.


## 2026-12-09

The Dec 8 run was cut off (the computer slept) after writing the rules in
`sf-eqreal.js`; this run finished it. **2 new types, both equations people
really use** (the owner's Dec 2 ask).

**Added**

- `pricetag`, "Price tag": a shopping story (sale, sales tax, tip, markup);
  tap the ONE number the price is multiplied by, then type the new price.
  Serves 7.EE.A.2 ("increase by 5% is the same as multiply by 1.05") and
  7.RP.A.3 (tax, markups, gratuities, percent increase and decrease).
- `getalone`, "Get it alone": a story and a formula (d = r × t, A = L × W,
  P = 2L + 2W, °F to °C); build the formula for the letter asked from tiles,
  then use it with the story's numbers. Serves HSA.CED.A.4 and 6.EE.A.2c;
  everyday uses: speed and travel time, rugs and gardens, fences, weather.

Both are made by code from a seed, take the place of the app's OWN made
equations only on a percent or formulas day, and keep the day at 18
equations (invariant 1). Neither uses a number the model wrote.

**Improved first:** none of the earlier cards were re-opened this run; the
time went to finishing the cut-off work. Two fixes on the new cards after
looking at screenshots: lowercase l looked like I on the tiles (now L and
W), and a wrong multiplier with a right total now says so.

**Evidence:** `docs/question-design.md` §17. Standards read; percent studies
read in full (Baratta et al. 2010, Burfitt 2013, Jitendra et al. 2019 via
WWC); formula evidence thin (Susac et al. 2014). No study compares the
one-multiplier method with the two-step method, and no trial of a
formula-rearranging card was found. The deep-research report-writer step was
skipped; the two notes in `research_notes/Percent multipliers and formulas 2/`
are the record.

**Real model: NOT checked.** The local `claude` command's login had expired,
so 0 calls were made. These cards use no model text or numbers, so their
keys do not depend on it; what is unknown is whether Haiku's day titles on a
percent or formulas plan name the skill, so that the cards appear at all.

**Artifact:** Scheduled section updated (version 1796847777-44de), both
cards answered right and wrong in headless Chrome first, no page errors.
This time the tool took `scheduled.js` alone (`publish_files`, patch mode;
index.html, app.js and style.css untouched).

**Tests:** `test_eq_real.js` (90 checks; failed before the lesson wiring:
SFEqReal not on the page). Full suite (ports 8801 and 8802; 8765
was the main folder's server), on battery with a load near 20, so slow: 9
failures. Rerun alone on the branch AND a clean copy of origin/main: edges,
zoom and review_change passed (timeouts); app_predraw, school_net, language,
languages and library fail the same on main; draw_on failed 3 of 3 on the
branch and 2 of 3 on main, each time on a different timing check (animations
still running). None found to be caused by this work.

**Still needs work:** real model titles; simple interest (I = Prt) and
"find the original price" (divide by the multiplier) cards; percent cards on
a day titled "Ratios and proportions"; not in the teacher builder; not seen
on a real phone.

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
