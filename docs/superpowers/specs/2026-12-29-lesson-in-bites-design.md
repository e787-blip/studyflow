# Lesson in bites: the design

Date: 2026-12-29. Branch: `teach-in-bites`. **Status: approved by the owner 2026-12-29.**
Why each choice: [docs/teaching-design.md](../../teaching-design.md). Clickable mock-up: `prototypes/lesson-bites/index.html`.
Real, unedited AI lessons: `prototypes/lesson-bites/real.html`.

## 1. Why

A Korean-speaking adult used the app through the translator and found the teaching part
confusing. Reading four real lessons showed it is confusing in English too: words used
before they are explained, an equations lesson with no equation until its last page, 3 to 5
pages with nothing to do, and wrong beliefs printed as facts under "Watch out".

**It works if** a beginner can finish the lesson without meeting an unexplained word, does
something on every screen, and the first practice question feels familiar.

**It fails if**, even with every test green: the lesson teaches something false; it feels
like a quiz with no teaching; it is slower to get through than today's; or every subject
feels the same.

## 2. Approaches

| | What | Trade-off |
|---|---|---|
| A | Keep today's pages, fix the worst | Quick. Still 3 to 5 pages of reading |
| **B, picked by the owner 2026-12-29** | **Lesson in bites** | New prompt, checker and card. Best fit with the research |
| C | A tutor chat that teaches | Most flexible. Slow, a paid call per message, hard to translate |

## 3. What the learner sees

1. **Today** (the welcome card). The title, one plain sentence, "5 short steps". It no longer
   lists the steps or "Explain X" goals, which use words not taught yet.
2. **Bites**, 4 to 6 screens. Each: **Look** (one concrete thing) → **Get it** (a heading of at
   most 9 words, 1 or 2 sentences, at most one new word) → **Check me** (one question, 3
   options). When the question opens, Look stays at the top and the question takes the place of the
   heading and sentences, so nobody copies the answer from them. "Read it again" brings them back. First miss: a hint, try again. Second miss: the answer and why. Then Next.
3. **Your teacher's way**, when the notes show one. As today.
4. **The numbers**, when the notes have a table. As today.
5. **Many people think... / Actually...** The wrong belief is crossed out and always labelled.
6. **The whole idea.** The lesson picture and the lesson again in three sentences.
7. **Words**: the flashcards, with only the words the bites taught. Skipped when there are
   fewer than 3. The wrong belief is not repeated there.
8. **Practice**, starting with an ordinary question. The rest of the session is unchanged.

A paid picture (Watch and Learn) stays the first screen where there is one.

**"I know it pretty well."** Each bite opens on its question. Right first time: straight to the
next bite. "Show me" or a miss opens the teaching. Everyone else gets the teaching first.

**Going back** shows a bite as it was left: answered stays answered.

**Checks never count.** Not in the score, the streak, the results list, spaced review or a
teacher's numbers. They are part of the teaching.

## 4. The order of the bites

`orderFor(family, subtopicKey, kind, material, pass)` in `sf-bites.js`. One place decides, for
all three routes: a premade subtopic, a part the notes map made, and maths.

| Order | Used for |
|---|---|
| `works` | science life, physical, earth; geography physical; psychology bioCog; economics macro; cs systems; health clinical |
| `method` | all maths; geography maps; psychology methods; cs programming, algorithms; arts craft; business accounting; practical cooking, trades; study skills |
| `story` | history social, era; geography human |
| `idea` | history civics; psychology social; economics personal, micro; arts theory; health nutrition, wellbeing; business marketing, venture; social law, ideas, society; practical rules |
| `reading` | english reading, literature; arts history, appreciation |
| `language` | language grammar, reading |
| `grammar` | english grammar: two sentences, one that works; then one fix per bite on a real sentence |
| `facts` | language vocab |
| `again` | a part the learner had on an earlier day of this plan |
| `final` | the last day of a plan of 3 days or more |

**Later days.** Days are built one at a time, so each lesson call is given what the earlier days taught
(titles, headings, words, worked problems): "never explain these again, never use these problems".
Code also drops a "new word" an earlier day already taught.

| Plan | Day 1 | Middle days | Last day (3 or more) |
|---|---|---|---|
| several parts | first part | the next part, each in its own order. A part coming round again: `again` | `final` |
| one part | its order | `again`, a harder or different case each day | `final` |
| maths | `method`, one problem | `method` again with the NEXT form of problem (a minus, a fraction, brackets), never the first form again | `final`: choosing which method fits |

A day that failed to build is not counted as taught. When the last day is the first time its part is
taught (3 parts in 3 days), it is that part's own lesson, not `final`: nothing in the notes is skipped.

A part made from the notes uses the row it is `like`. With no `like`, its kind decides:
mechanism → works, procedure → method, facts → facts, interpretation → reading,
application → idea, language → language. In the history family, mechanism and facts → story.
Anything unknown → idea. `final` beats `again`; both beat the rest.

Each premade subtopic also carries two short lines from the research table, `first` (what to
look at first) and `lost` (where beginners go wrong). Maths gets them by its
`SFMathGen.topicFor` family.

## 5. What "Look" can be

The model writes facts, the code draws. Ten shapes, and each order may use only its own:

| `is` | Holds | Drawn as |
|---|---|---|
| `scene` | 1 or 2 sentences about a person or thing | text, with an icon when `SFIcons.match` names one |
| `pair` | two labelled sides | two panels, icons when both sides have one |
| `flow` | what goes in, what comes out | icons and an arrow |
| `event` | date, who, did | a dated card on a line that grows bite by bite |
| `lines` | a line of working, the move, the next line | large maths. The next line is COVERED until answered. A one-letter linear equation with positive whole numbers also gets the two equal bars |
| `bars` | 1 to 3 bars of one length: parts, how many are filled, a label | real bars cut into equal parts (fractions, percent, "8 out of 20"). Without it the model described bars in words. Tried once, on fractions: right |
| `text` | a passage and words to mark | text with highlights |
| `talk` | lines in the language and their meaning | large line, small meaning |
| `table` | 2 or 3 columns, 1 to 7 rows | a table |
| `code` | lines, and what they print | code. The output is COVERED until answered |

A real illustration or the kit's diagram appears on "The whole idea", not on a bite, because a
picture naming ten untaught parts was one of the confusions. The labelling card in practice asks only
about parts whose names the bites taught, and is skipped with fewer than 3.

## 6. Writing it: the lesson call

- The lesson call gets **its own short prompt** (about 4,400 characters without the notes; today's
  is 27,000 to 30,000, mostly question rules). It keeps: the notes, today's part, the day, the
  learner brief, `SFRequest.lines`, `SFMethod.lines`, the topic-only rule, the language rules, the
  numbers table where allowed, and the marker `THIS CALL WRITES THE LESSON ONLY`.
- One sample bite from an unrelated topic sets the size and tone, because this model copies
  examples more than rules.
- Reply: `{title, microTopic, briefing, bites:[{look, head, say, word, check}], myth, recap, data}`.
- The questions call keeps its prompt and is also given each bite's heading, word and check
  question, with "do not ask these again; ask what they make possible". The problems
  worked in the lesson go too, and code swaps out any practice equation that matches one (invariant 7).

## 7. Checking it

**In code, always** (`SFBites.check`, run by the builder and again by the lesson page, since a saved
plan can be older than the rules):

- the shape is whole, 4 to 7 bites, 3 different options, the answer is one of them
- every written sum is true; in `lines`, when both lines are one-letter equations, they
  have the same solution
- a school word is explained where it is first used: when an earlier bite uses it and has no word of
  its own, code moves the word there. Otherwise it is a soft fault
- highlighted words are really in the text
- options are shuffled by code

**By a second AI look** (`api/generate`, a short call after the lesson): reads the bites against the
notes and reports only what is false, wrongly keyed, unanswerable, added, **a school word or short form
nobody explained**, or a teacher's step left out. It is told what earlier days taught. On about 30 real
lessons it caught a false vote count, two unfair questions, two verb forms named the wrong way round and
a claim that is too strong in law. **It is not perfect:** it found one wrong driving detail in 1 of 3
tries, and missed a sentence saying Spanish "drops habl-" (it drops -ar). The unexplained-word test
flagged "ATP and NADPH", the exact thing that lost our test user. With the final wording of the lesson
prompt, the next photosynthesis lesson did not use them at all. If this call fails, the
lesson goes ahead without it.

**When something is wrong:** one repair call rewrites only the named bites. If a bite is still bad:

| Order | Then |
|---|---|
| idea, reading, grammar, facts, again, final | drop that bite, if 4 or more are left |
| works, method, story, language | end the bites before it, if 3 or more are left, since the next ones need it |
| too few left | ask for the lesson once more, then show what is good as a plain lesson page |

**A bad "Many people think" screen is dropped**, whatever the order.

**Soft faults never change a lesson:** a long sentence, `say` repeating `look`, an answer that can be read in
Look, a hint that says too much. They are noted for the tests only. Tried on 38 saved real lessons, the
code rules above let 37 through untouched and stopped 1 (two options the same).

## 8. What the rest of the app reads

The other features read the old fields. `SFBites.derive(day)` fills them from the bites, before the
"is this a lesson" test, so nothing else changes:

| Old field | Filled from | Read by |
|---|---|---|
| `content` | the recap | tutor, top-up, model answer, "is there a lesson" |
| `keyTerms`, `concepts` | each bite's word, its meaning and its sentence | flashcards, matching (only with 4 or more), questions call, results |
| `steps` | headings and sentences, for works, method and story | the kit's picture, tutor |
| `misconceptions` | the myth | tutor, top-up (not the flashcards on a bite day) |

No longer asked for: `pillars`, `trap`, `anchor`, `caseStudy`, `diagram`, `visual`, per-idea pictures.

## 9. What changes that the owner approved before

- The three-question quiz before day 1's lesson goes away on bite days.
- The empty "explain it before you practise" card goes away on bite days. The one at the end stays.
- The lesson's pages (The big idea, How it works, Key ideas, In the real world) are replaced.
- A worked example comes back for maths, inside the bites: one problem solved move by move.

## 10. Languages

- On a language day the studied language is marked `translate="no"` with its `lang`; meanings,
  headings and questions are translated. `code` is already skipped.
- The translator gets the polite-Korean rule (`api/translate.js`).
- The grade screen gains one line: "I read best in: English". It is remembered with the account and
  turns Translate on by itself. No extra screen. Someone whose grade is already saved skips that screen, so
  the same line is on the review screen; `login.html` keeps it across sign-ins, as it keeps the grade.

## 11. Not in this work

Old saved plans keep today's lesson card. Teacher assignments and `teacher-build.html` keep theirs.
No typing inside the lesson, no learning styles, no different screen per subject, no sound.

## 12. Where it lives

- **`sf-bites.js`** (new, ES5, no page needed): order table, `first`/`lost` lines, prompt, second-look and
  repair prompts, checker, `derive`, and the HTML of a bite. Every model string escaped. Loaded by
  `app.html` and `lesson.html`; if it fails to load, both do what they do today.
- **`app.html`**: the lesson call, second look, repair, the "read best in" line, and a shorter-retry note that
  names the new fields (today's names the old ones).
- **`lesson.html`**: `type:'lesson'` stays and branches on `day.bites`. Check state lives beside the pages
  list, not in the HTML. `applyLessonArt` finds the page holding `#lesson-art` instead of assuming the
  first. `buildQueue`, `applyFeynmanOrder`, the welcome card and the deck each ask "is this a bite day".
- New motion is only a covered line uncovering and the question opening (once, never again on each tap).
  Both off under reduced motion. DM Sans, solid colours, no amber.

## 13. Building it, in order

1. **Live bugs first, on their own:** stop printing the old "Watch out" row (code cannot tell which are
   false; the flashcards already show the pair properly), and the polite-Korean rule.
2. `sf-bites.js` with its tests, no page.
3. The lesson card, from saved real lessons.
4. The plan builder: prompt, second look, repair.
5. The questions call, the welcome card, the deck, the quiz and explain cards.
6. "I read best in".
7. The whole suite, then real plans for every order, read by eye, in English and Korean, at 375
   and 320 pixels. The owner sees it before it goes live.

Tests that change on purpose: `census`, `test_e2e_cards`, `test_split_day`, `test_predraw`, `test_data_page`,
`test_versions`, `test_teacher_method`, `test_buildscreen`. Each keeps a case for an old plan.

## 14. Known risks

- **Time.** A day becomes three calls, sometimes four. The lesson call is shorter than today's; the
  second look is a few hundred characters back. Real speed is not measured: the trial ran through a
  slower route. Measure on a preview before going live. If it is slow, the second look runs after the
  plan is saved.
- **Truth.** The model can still say something false that both checks miss. The lesson keeps its
  "written from the topic name" notice, and topic-only plans need the most care.
- **Reach.** 41 subtopics are described; 16 topics were tried. Step 7 covers one per order.
