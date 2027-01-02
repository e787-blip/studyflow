# Why each subject gets the questions it gets

The per-subtopic mixes in `app.html` are design decisions, and this is what they
rest on. Written down because "reading comprehension should get passage
questions" is obvious enough to go unexamined, and some of what follows
contradicts the obvious version.

Read alongside `SUBTOPICS` in `app.html`. If you change a mix, change this too.

## 1. Producing an answer beats choosing one — but not by as much as you think

Retrieval practice beats rereading, and formats that make the learner *generate*
an answer (short answer, fill, free recall) generally produce larger testing
effects than formats where they *select* one.

The qualifier matters, though: a meta-analysis finds multiple-choice testing is
**at least as effective** as recall formats for producing testing effects, and
that the best format depends on the goal — recognition practice helps
recognition-oriented goals, recall practice helps recall-oriented ones. Short
answer sharpens the specific fact retrieved; free recall carries more of the
surrounding material with it.

**What this justifies:** fill and write appear in every subtopic mix, and no
subtopic is built only from MCQ. **What it does not justify:** removing MCQ.
An earlier instinct to strip it out was wrong; a well-built MCQ with plausible
distractors is real retrieval, which is why the prompt spends as much space on
distractor quality as it does.

## 2. Novices need worked examples; experts do not

The worked-example effect is one of the most replicated results in instructional
design: learners with low prior knowledge do better studying a worked solution
than solving the equivalent problem, because problem-solving by trial and error
consumes the working memory that schema-building needs.

It reverses with expertise. The same worked examples that help a novice stop
helping — and can hurt — once the learner has the schema.

**What this justifies:** the errorspot format (read a worked solution, find the
one wrong step) as a genuine learning format rather than a novelty, and the
difficulty ramp. StudyFlow already sends `Easy` on day 1, `Medium` in the
middle, `Hard` on the last day, which is where scaffolding should decay.
**Not yet done:** the mix does not itself shift with difficulty. That is the
obvious next move and it is not implemented.

## 3. Interleaving helps confusable things, not everything

Interleaving improves learning of **similar, easily confused** categories,
because it forces between-category comparison. For categories that are
internally varied and not confusable, blocked practice can be better — it
directs attention to what members of one category share.

The strongest classroom evidence is in mathematics strategy selection.
Outside maths, applied evidence is thin, and classroom recommendations are
design suggestions rather than proven outcomes.

**What this justifies:** classify cards, which exist to make two confusable
categories sit side by side, concentrated in subtopics where confusion is the
actual difficulty (psychology/methods, cs/systems, geography/human). **The
caveat is load-bearing:** this is the weakest evidence of the four, and the
mixes should not be defended as if it were settled.

## 4. "Why" and "how" questions, for this age group especially

Elaborative interrogation (explain *why* a fact is true) and self-explanation
(explain your own reasoning) both earn moderate-utility ratings in Dunlosky et
al.'s review — below practice testing and distributed practice, above
highlighting and rereading. They work best for upper-elementary through
high-school learners who already have some background knowledge.

That is exactly StudyFlow's audience and exactly its position in a session:
the learner has just read the lesson card.

**What this justifies:** the write/Feynman cards, and the wording of every
subtopic guide — they ask for a mechanism, a cause, or an application, and
`AVOID` lines rule out naming and definition-recall.

## 5. Six formats the original twelve could not express

The research above kept pointing at interactions, not topics — and the same
interaction kept coming up in different subjects under different names.

**Two-tier diagnostics** (science) ask for an answer and then the reasoning
behind it, so a right answer reached by guessing can be told apart from one
that is understood; the reason tier is what makes that visible, and adding it
measurably cuts guessing. **Evidence-based selected response** (English, and
the STAAR/PARCC family) asks Part A for the answer and Part B for the line of
text supporting it. Those are the same card. That is `twopart`, and it is why
credit requires both parts — and why Part B stays hidden until Part A is
committed, since the reason list otherwise gives Part A away.

**Corroboration** is one of the four historical reading skills in Stanford's
Reading Like a Historian framework, alongside sourcing, contextualisation and
close reading. StudyFlow could already ask the other three; corroboration needs
two documents on screen at once, which no existing format allowed. That is
`corroborate`. **Close reading** of a specific line is `highlight`.

**Multiple representations** — translating between an equation, a table, a
graph and a description — is a core NCTM process standard and associated with
higher conceptual understanding than working in one representation alone. That
is what `matchpairs` is for outside vocabulary.

`tracetable` is the worked-example effect made active: the procedure is given
and the learner carries the values through it. `estimate` exists because
reasoning to the right order of magnitude is a different skill from computing
an exact value, and marking 47 wrong against a key of 50 tests neither.

**What this does not establish:** that these six are the best six, or that the
per-subject assignment is optimal. They are formats with research behind the
*interaction*; which subtopic gets which is judgment.

## 6. What the walkthrough board is shaped like, and why

The board behind the **Walkthrough** button, and the one the session opens on,
are the same scene. Four findings decide its shape, and a fifth is not
implemented yet.

**Worked examples beat unguided problem solving for novices** — section 2
above. That is why the button exists at all, rather than showing the right
answer and moving on.

**Segmenting: one step at a time, learner-paced.** Presenting a complex
sequence in learner-controlled parts beats presenting it whole. The board is
`manual: true` for this reason — every other scene reveals on a 1.5s timer,
which for a solution walks off the answer before the line has been read.

**Coherence, and the seductive-detail effect: cut what is interesting but
not needed.** The strongest version of this in the codebase was the
`progressStrip` that used to fill each panel — a diagram of the list of steps,
drawn inside the list of steps. It was not decoration anybody chose; it was
the fallback firing because nothing better was available, which is the same
thing from the learner's side.

**Signaling: cue the organisation once.** Four simultaneous encodings of
"which step" (count, rail, dots, numbered disc) is not four times the
signalling. The two that survived are the two the learner can act on.

**Spatial contiguity: words next to what they explain.** A reason pinned to
the bottom edge of a card with the line it explains at the top is the split
the principle is about, and it is why a panel with no picture now centres
line and reason together.

**Not implemented: self-explanation prompts, and fading.** Asking the learner
to explain why a step works before revealing the reason reliably beats showing
the reason alone, and *backward fading* — blanking the last step, then the
last two — is the evidence-backed way to hand the work back as skill grows.
Both would change this board from something you read into something you do.
Neither is built.

**Correction (Dec 2026).** "Reliably" was too strong. In the maths meta-analysis by
[Barbieri et al. 2023](https://doi.org/10.1007/s10648-023-09745-1), worked examples
helped, but adding self-explanation prompts to them made them LESS effective. So
lessons in bites (`teaching-design.md`) ask for the next move, not for an essay.

## 7. What each subject should ask — measured, then checked against the evidence

### First, what the palettes actually do now

Every subtopic's `types` list was classified as **producing** an answer
(`fill`, `write`, `sentence`, `estimate`, `tracetable`, `bigequation`,
`wordproblem`) or **choosing / arranging** one (`mcq`, `truefalse`,
`matchpairs`, `highlight`, `classify`, `sequence`, `errorspot`, `passage`,
`readingset`, `corroborate`, `scenario`, `twopart`):

| Subject | Produce share | | Subject | Produce share |
|---|---|---|---|---|
| history | **14%** | | geography | 33% |
| general | 22% | | science | 33% |
| english | 25% | | language | 38% |
| psychology | 26% | | economics | **48%** |
| cs | 30% | | | |

**A 3.4× spread, and nothing decided it.** These lists were written subject
by subject; no one ever put them side by side. Two caveats on the number
before drawing conclusions from it: `twopart` is counted as *choosing*
although its Part B is usually a written justification, so every
twopart-heavy subject is understated; and section 1 of this document already
warns that producing beats choosing **less than people assume**. The spread
is the finding, not the direction.

The sharper version of the same measurement: **six subtopics contain no
written production at all** — `history/civics`, `history/era`,
`english/reading`, `english/literature`, `language/grammar`,
`language/vocab`.

### Language, since it was asked about specifically

Language already has three subtopics — `grammar`, `reading`, `vocab` — like
every other non-maths subject. Maths is the only one without, deliberately.

The finding that matters for it is **symmetry of practice and outcome**:
productive retrieval practice produces productive knowledge, receptive
practice produces receptive knowledge, and on a productive test the
productive condition wins outright while on a receptive test the two tie
([receptive vs productive retrieval](https://www.researchgate.net/publication/303939278_The_Effects_of_Receptive_and_Productive_Word_Retrieval_Practice_on_Second_Language_Vocabulary_Learning);
[retrieval formats](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/effects-of-learning-direction-in-retrieval-practice-on-efl-vocabulary-learning/159EE50F4B8835207764FB1B11077F29)).
Recall formats beat recognition for productive orthographic knowledge;
recognition is the reasonable choice only when spelling is not the point.

`language/vocab` currently reads `matchpairs, matchpairs, fill, fill, mcq,
mcq, sentence, twopart, truefalse` — **five of nine are recognition**
(2 matchpairs, 2 mcq, truefalse). If the goal of studying vocabulary is to
be able to *use* the word, that mix trains the half the learner is not being
tested on. The cheap correction is to drop one `matchpairs` and one `mcq`
for a `write` and a second `sentence`.

For grammar the meta-analytic picture is that **explicit instruction beats
implicit**, and explicit explanation combined with *guided production*
beats exposure alone
([Norris & Ortega revisited](https://benjamins.com/catalog/sibil.48.18goo);
[forms of explicit instruction](https://onlinelibrary.wiley.com/doi/10.1111/flan.12726);
[35 years of form-focused instruction](https://journals.sagepub.com/doi/10.1177/1362168818776671)).
`language/grammar` has `sentence` twice, which is exactly right, and no
`write` at all.

### Computer science — the clearest single win available

**Parsons problems** — reorder given code lines into a working program —
produce the same pre-to-post learning gains as writing the equivalent code,
significantly faster, at lower cognitive load
([Parsons vs writing/fixing code](https://dx.doi.org/10.1145/3141880.3141895);
[efficiency and cognitive load](https://dl.acm.org/doi/10.1145/3411764.3445292)).

StudyFlow already has the format. `sequence` is a Parsons problem the moment
its items are lines of code, and `cs/programming` and `cs/algorithms`
already carry `sequence:trace`. What is missing is telling the model that is
what it is. One caveat from the same literature and it matters for this
audience: **distractor lines reduce learning efficiency for young novices**,
so a school-age Parsons problem should contain only lines that belong.

### Science — the format is already right, one addition

Two-tier diagnostics are validated for exposing misconceptions: tier one
asks the fact, tier two asks the reason, and the pair distinguishes
understanding from a lucky guess. `twopart` is that format and it already
leads all three science subtopics.

The addition worth making is **Predict–Observe–Explain**: commit to a
prediction *before* being shown the outcome. One study reports
misconceptions falling from 57% to 5%
([POE and misconceptions](https://www.atlantis-press.com/article/125928573.pdf);
[POE as diagnosis](https://www.academia.edu/26222673/The_Effectiveness_of_Predict_Observe_Explain_Tasks_in_Diagnosing_Students_Understanding_of_Science_and_in_Identifying_Their_Levels_of_Achievement)).
That is the same mechanism as the prediction step now on the maths worked
board — withhold the answer until the learner has committed — and it needs
no new question type, only a `twopart` whose Part A is a prediction.

### History — the outlier, and the missing skill

Reading Like a Historian names **four** skills: sourcing, contextualization,
corroboration, close reading. A document-based intervention built on them
showed significant effects on historical thinking, transfer to contemporary
issues, factual knowledge **and** general reading comprehension
([RLH intervention](https://www.tandfonline.com/doi/abs/10.1080/07370008.2011.634081);
[AIR project summary](https://www.air.org/project/reading-historian-preparing-students-understand-past-and-present)).

StudyFlow covers three of the four: `passage:sourcing`, `corroborate`, and
`highlight`/`passage` for close reading. **Contextualization is absent** —
nothing asks the learner to place a document in its moment. And history is
the least productive subject in the app at 14%, with two of its three
subtopics containing no writing at all, in a discipline whose assessed
output is an argument from evidence.

### What this does not establish

- **The 3.4× spread is not itself evidence of a problem.** Disciplines
  differ in what competent performance looks like, and the produce/choose
  classification above is crude — `twopart` is scored as choosing even
  though its second tier is usually written.
- **No effect size here is specific to a 30-minute phone session with a
  generative model writing the questions.** Parsons problems were studied in
  CS1 courses, POE in classrooms with an actual demonstration to observe,
  RLH over six months of document work. Nothing says the gains survive the
  translation.
- **Nothing was measured on StudyFlow's own learners.** Every number above
  comes from the literature; the only thing measured here is what the
  palettes currently contain.

## 8. Language cards: listening, self-repair, and the keyboard (Oct 2026)

Language was the one subject whose cards ignored how language is learned.
Three findings, and what each changed.

**Prompting a learner to fix an error beats telling them the right form.**
Lyster and Ranta's classroom study (four immersion classes, 18 hours) found
recasts - repeating the learner's sentence corrected - were 55% of all
feedback and the *least* likely to be taken up, while prompts that withhold
the correct form (elicitation, metalinguistic clues) were the most likely to
end in the learner repairing it themselves. So:

- **A fill-in answer that is right except for its accents gets one prompt,
  not the answer**: "Almost - look at the accents". The accent still counts:
  *hablo* (I speak) and *habló* (he spoke) are different words, which is the
  whole point of a preterite lesson. A second accent-only miss is graded wrong
  and shows the answer.
- **The sentence builder's first wrong check marks which words are already in
  place** and hands the line back; only the second shows the sentence.

**A learner without the keys cannot produce the form.** A school Chromebook
has no ñ. So every language answer box carries the letters for that language
(Spanish á é í ó ú ñ ü ¿ ¡, French, German, Italian, Portuguese and Hawaiian
sets), typed at the caret. Leading ¿/¡ and closing punctuation never count.

**Listening had no card at all, and partial dictation is the cheap, measured
way in.** Dictation studies with school learners found listening gains over
controls; partial dictation (a transcript with gaps, heard while read)
slightly outperformed dictogloss, and reading-while-listening dictation beat
listening alone. That is the new `dictation` card: the sentence on screen with
one word missing, read aloud by the browser's own voice at normal or slower
speed, the learner types the word. Only a voice FOR that language is used -
an English voice reading Spanish teaches the wrong sounds - and with none the
card says so and stays answerable as a reading gap-fill.

**The mixes.** Every language subtopic traded its true/false (a coin flip on a
sentence, and recognition) for a dictation; conversation, the subtopic most
about hearing, asks for two. The sentence builder became a real word bank:
the old card was the ordering list - "put these events in order" - and HTML
drag-and-drop barely works on a phone.

**Not established:** that the gains above transfer to a 9-question app
session; the dictation studies ran for weeks. Translation direction (L1->L2
vs L2->L1) has no consensus in the literature, so the mixes keep both.

## 9. History cards: the skills nothing asked for (Oct 2026)

The history mixes already covered Reading Like a Historian's four reading
skills - sourcing, contextualization, corroboration, close reading - and that
programme is the strongest evidence in the subject: six months of
document-based lessons in five urban high schools beat control classrooms on
historical thinking, transfer, factual knowledge AND general reading
comprehension (Reisman 2012). Mapped against Seixas's six historical thinking
concepts, three were missing entirely.

**Continuity and change.** Nothing asked what changed and what did not. The
sorting card now has a variant, `classify:change`: three things that really
changed across the period and three that really continued ("Then and now").

**Historical perspectives.** The passage card had a "Historical Perspective"
label that no mix ever asked for. `passage:perspective` is a source written at
the time and the question is why its author saw or acted as they did, given
what they knew. Students judge the past by present standards - "presentism" -
and Lee and Ashby frame perspective-taking as understanding a belief without
sharing it. So one wrong option is always the presentist reading, and the
explanation names the trap.

**Argument from evidence, and significance.** History writing was "explain a
cause in a sentence". A historian argues: claim, evidence, and why the evidence
supports the claim. De La Paz's cognitive-apprenticeship work moved
middle-school students' argument writing with exactly that structure. The new
**Make your case** card (`write` with `"mode":"claim"`) asks a question that can
be answered either way - was it a turning point, which cause mattered most - and
gives three boxes. The tutor grades the ARGUMENT (claim 3, evidence 4, reasoning
3), never agreement with the model answer, and flags presentism kindly. Like
teach-it-back it is not in the percentage.

**True/false is out of every history mix.** Think-aloud studies of short
history assessments found multiple-choice items drew more "construct-
irrelevant" thinking - recall, recognition and test-taking - than short
written ones (Smith, Breakstone & Wineburg). A true/false is the thinnest
multiple-choice item there is. Its slot went to the perspective card.

**Not established:** the Reisman and De La Paz gains came from months of
teacher-led lessons, not a 10-card session; the cards borrow the TASKS those
studies used, not their dose. The ethical dimension, Seixas's sixth concept,
is deliberately not a card - it has no answer key, and a tutor grading a
child's ethics is not a line this app should cross.

## 10. Mixes for subjects nobody wrote a list for

Since Sept 2026 the day mixes are composed by `sf-topics.js` from what the
notes contain, so a subject with no premade entry — music, law, cooking — is no
longer handed one generic mix. The composition rules are this document's
findings written as code, not new claims:

| Rule | Rests on |
|---|---|
| every kind's core has fill and write, and a new mix keeps **3 of 9** producing | §1 — production generally beats selection, and no mix is MCQ only |
| `facts` puts fill and matchpairs first, recall before recognition | §7 — productive retrieval builds the knowledge the learner uses |
| `mechanism` leads with `twopart`, its rule asks for a prediction first | §5 two-tier diagnostics; §7 Predict–Observe–Explain |
| `procedure` leads with `errorspot`; calculation earns `tracetable` | §2 worked-example effect; §5 tracetable as the active form |
| code earns `sequence:parsons` (never distractor lines) and `tracetable` | §7 Parsons problems |
| sources earn corroborate and sourcing, and **with dates** contextualisation | §7 all four Reading Like a Historian skills |
| categories earn one `classify`, never more | §3 — interleaving helps confusable categories, and it is the weakest evidence here |
| an ordering card only with a real order, a labelling card only with real parts | invariant 6; the labelling card's own section in `CLAUDE.md` |
| an inherited premade mix keeps its own producing count | §7 — the spread between subjects is not itself a defect |

**What this does not establish:** that the model describes material honestly
(nothing has been measured against a real model yet), or that six kinds are
the right six. They are the distinctions §1–§7 already draw — mechanism,
procedure, fact, reading, application, language production — and nothing more
was invented to fill the table.

## 11. Five formats for what the others could not ask (Oct 2026)

The 19 formats before this covered recognising, filling a blank, ordering,
sorting, reading, tracing, estimating and writing. Laid against the
learning-science literature, five well-evidenced *interactions* were still
missing - not five subjects, five things a learner can do. Each was chosen
because the evidence is about that interaction, and each was built so the
card can be graded honestly by the app, with no model call at answer time.
Candidates that were researched and **rejected** are at the end; they matter
as much as the five.

### `recall` - name them all (cued free recall)

Retrieving a set from memory is the strongest form of retrieval practice in
the lab: free recall beat elaborative study with concept maps on a delayed
test, even when that test asked for a concept map (Karpicke & Blunt 2011),
and generating an answer beats reading it, d = .40 across 86 studies
(Bertsch et al. 2007). Nothing in the app asked for more than one thing
from memory at a time - a fill-in is one word.

**The design change the evidence forced:** children asked to free-recall a
whole text produced about a tenth of it (Karpicke et al. 2014). Uncued free
recall is too hard for this audience. So the card is *cued*: the set is
named ("the four chambers of the heart"), there is one slot per answer, and
the hint gives first letters. Order never matters. Spelling slips and
plurals are forgiven everywhere except a language day, where spelling is the
skill and an accent-only miss gets the same one prompt as the fill-in (§8).

### `selfcheck` - explain it, then check yourself (idea-unit standards)

Explaining is the strongest thing a learner can produce, and the app already
asks for it - but only through the tutor-graded teach-it-back card, which is
slow, costs a model call, and is out of the percentage. The question was
whether a learner can grade a short explanation themselves. The research
says: not unaided, but yes with the right standard.

- Students scoring their own recall with no answer to compare against gave
  credit to **83%** of their completely wrong answers (Rawson & Dunlosky
  2007); middle-school students, this app's audience, to **73%** (Lipko et
  al. 2009).
- Showing the full correct answer cut that to **44%** for the middle
  schoolers.
- Judging the answer **idea unit by idea unit** - "did I say this?" -
  reduced overconfidence further (Dunlosky et al. 2011), and is how the
  successive-relearning studies score definitions (Rawson & Dunlosky).

So: write first (at least three words, or "I don't remember"), then the
full answer, then one yes/no per idea, and the score is the ideas you had.
**One addition is ours, not the studies':** a "yes" to an idea whose words
the answer never uses gets a note under it ("Your answer doesn't use
'valves' or 'behind' - choose Yes only if you said the same thing in other
words"). It asks; it never decides. The `:code` variant is **Explain in
Plain English** - say what a snippet is *for* - which correlates strongly
with the ability to write code (Murphy, McCauley & Fitzgerald 2012).

### `conceptmap` - complete the map (retrieval-based concept mapping)

Learning with concept maps beats the comparison conditions, g = .58 over 142
effects; building one beats studying a finished one, .72 against .43
(Schroeder et al. 2018). But Karpicke & Blunt's result above says building a
map *while reading* is elaboration, not retrieval - and the fourth graders in
Karpicke et al. (2014) put only a fifth of the ideas on maps they built with
the text open. What worked for them was a **partly completed map filled in
from memory**, which improved later learning. That is this card: 4-7 nodes,
labelled links that each read as a sentence ("Heart -pumps blood into->
?"), 2-3 blanks filled from a word bank with one extra term.

It is the one format whose answer key is *structural*, so the validator does
real work: it refuses maps that are not connected, blanks with no shown
neighbour (a guess, not a recall), two blanks with identical links (one is
wrong whichever way round they go), and blanks whose words appear elsewhere
on the map. A wrong blank is corrected in place, as the labelling card does.

### `whosright` - who's right? (concept cartoons with refutations)

Misconceptions are the hard core of school science and much of everything
else, and a misconception is a belief someone holds, not a wrong option on
a list. Concept cartoons put competing explanations in classmates' mouths
and ask whose you agree with (Keogh & Naylor 1999); the review literature
reports they draw out misconceptions without spreading them, though much of
the early evidence is the developers' own (Naylor & Keogh 2013; Kabapınar
2005 found worksheets as effective as posters).

What makes this more than a relabelled multiple choice is what happens
**after** the choice: every bubble is answered with a **refutation** - what is
wrong with it and what is actually true. Refutation texts beat plain
expository text for changing misconceptions across subjects and test types
(Schroeder & Kucera 2022; Guzzetti et al. 1993), and explanation feedback
beats being told the right answer, .49 against .32 (Van der Kleij et al.
2015). The confidence tap stays on this card, because high-confidence errors
are the ones feedback corrects best (hypercorrection, Butterfield & Metcalfe
2001).

It is **pre-test eligible** - it rides the main question loop, not an
injector - because eliciting a belief *before* teaching and asking again
after is the concept-cartoon method itself, and because it replaced true/false
in five mixes that would otherwise have lost their pre-test. The names come
from the app, never the model.

### `readchart` - read the chart (graph comprehension in levels)

Graph comprehension runs in levels: reading the data, reading *between* it
(compare, find the extreme), reading *beyond* it (predict) and *behind* it
(explain with subject knowledge) (Friel, Curcio & Bright 2001). Students
mostly stop at the first: in one study of ninth graders a third or fewer
answered the higher levels, and reviews call graph reading a skill that
needs explicit practice (Glazer 2011; Shah & Hoeffner 2002). No card in the
app showed a chart outside maths.

So two parts, like `twopart`: **Part A** is a tap on the data itself (between),
**Part B** what the pattern means in this subject (beyond / behind), shown
only once A is committed; credit needs both. The validator checks the one
answer key in the app that can be *verified* rather than trusted: a "most" or
"least" tap is re-pointed at the real maximum or minimum, and a tap about a
change ("rose the most") is dropped because no single point answers it. Data
that is not from the notes is labelled **example data** on the card.

### Rejected after research

- **Multiple true/false** (a stem with several statements, each judged).
  More reliable per minute than multiple choice in some studies, but the
  scoring literature has no consensus on partial credit, and it is still
  recognition - the direction §1 and §7 move away from.
- **Analogy completion** (A is to B as C is to ?). Real evidence for
  analogical reasoning, but as a card it is a multiple choice with a
  different stem. Structure-mapping is better served by `matchpairs`.
- **Speaking practice** for languages. Browser speech recognition sends a
  child's voice to a third party and is unreliable for learners' accents;
  the same reason an earlier microphone feature was removed (CLAUDE.md,
  "Reading what the learner uploads").
- **A cloze paragraph** (several blanks in one text). Mostly the fill-in
  card several times over; the evidence for it is as a test, not as practice.
- **Anything for maths.** Its mix is the point (invariant 1).

### Where they went

One or two per subtopic, each into the slot whose job it does better, with
three rules: no mix loses a producing format, no mix loses its pre-test, and
no older format leaves the table (matchpairs is in 8 mixes, true/false in 11).
`whosright` took true/false in misconception-heavy mixes; `readchart` went
where the notes carry figures; `recall` and `selfcheck` replaced recognition
(matchpairs, a second scenario, an mcq); `conceptmap` went where the knowledge
is how ideas connect (history/era, economics/micro, cs/systems). The table is
the comment above `SUBTOPICS` in `app.html`. Composed mixes for unusual
subjects get them through `sf-topics.js`'s kind cores.

### What this does not establish

- **The effect sizes are not this app's.** Karpicke's children, Rawson's
  college students, Schroeder's 142 effects: none of them used a phone card
  in a 30-minute session written by a model.
- **Self-scoring stays imperfect.** With full standards the middle schoolers
  still credited 44% of their wrong answers. The idea-by-idea judgment and
  the note are there to push that down, not because the problem is solved.
  Nothing here has measured how honest StudyFlow's learners are.
- **The model has not been seen writing these.** The validators were tested
  against hand-written good and bad cards; whether Haiku produces gradeable
  concept maps and real misconceptions at a useful rate is unknown until a
  plan is generated against the live endpoint.

## 12. Reading days: the method, then the passages (Oct 2026)

Explicit comprehension-strategy instruction (what the move is, a modelled
think-aloud on one sentence, why it works) followed by gradual release is among
the best-supported practices for reading (National Reading Panel 2000; Duke &
Pearson 2002; Shanahan et al. 2010, IES practice guide). The practice that
follows is the same method applied to several different texts, which is what
carries a strategy to new text; the formats are mixed only after that.

**Which subtopics:** reading comprehension, literary analysis and reading in a
language, because each is one method applied to many texts. **Not** grammar
(its cases are the confusable ones interleaving is for, section 3) and not the
history mixes (distinct skills that should alternate). **Does not establish:**
the exact count (three passages) or the single card between them; those are
design choices, and the gap card is there so a long run does not read as a
worksheet.

## 13. Fair test, and compare two cases (Nov 30, 2026, first daily run)

On branch `daily-question-types`, not merged. Evidence below was read as
abstracts through search results, not as full papers.

**Set up a fair test (`fairtest`).** The control-of-variables strategy
(change one factor, hold the others) can be taught: a meta-analysis of 72
intervention studies found g = 0.61, 95% CI 0.53-0.69 (Schwichow, Croker,
Zimmerman, Hoeffler & Haertig 2016, Developmental Review). With 7-10 year
olds, explicit instruction with probe questions led to learning and transfer,
and probes alone did not (Chen & Klahr 1999, Child Development). The card has
the learner BUILD two experiments by choosing a setting for every factor,
and grades the structure itself: only the tested factor may differ. Each
wrong row says why, which is the explicit part.

**Compare two cases (`twocases`).** A meta-analysis of 57 experiments (336
tests) found comparing cases beat studying them one at a time or other
instruction, d = 0.50, 95% CI 0.44-0.56; asking for similarities and giving
the principle AFTER the comparison went with larger gains (Alfieri,
Nokes-Malach & Schunn 2013, Educational Psychologist). So two statements are
about what both cases share, and the principle appears only after the check.

**What this does not establish:** neither meta-analysis studied a single
phone card in a short session; the case-comparison work often had learners
state the similarity in their own words, and this card only has them judge
statements; no claim is made for ages beyond what the studies sampled.

**Considered and not built:** sentence combining (Writing Next reports 0.50
from five studies, but a tap version is only picking a joining word);
classifying new examples (promising, but close to the sorting card and the
ages studied were not verified); answer-until-correct (no better than showing
the answer, Marsh et al. 2012, undergraduates); confidence-based marking.

Sources: [Schwichow et al. 2016](https://www.pedocs.de/volltexte/2017/12696/),
[Chen & Klahr 1999](https://eric.ed.gov/?id=EJ597753),
[Alfieri et al. 2013](https://eric.ed.gov/?id=EJ1000186).

## 14. What changes, and break the word (Dec 1, 2026, second daily run)

On branch `daily-question-types`, not merged. Evidence read as abstracts and
catalogue records, not full papers (publisher pages refused). Notes with links:
`docs/daily-question-types/research_notes/Word parts and ripple effects/`.

**What changes (`ripple`).** The misconception it targets is well documented:
grade-10 students did not expect a change in one population to pass along
several food-web pathways (Griffiths & Grant 1985, J. Research in Science
Teaching 22(5), 200 students); high-school students solved food-web problems
only when a single chain was enough (Webb & Boltt 1990). Committing to a
prediction before the explanation has large pooled effects in classroom units
(Predict-Observe-Explain meta-analysis, 35 studies, g = 0.98, ages not
confirmed). Middle schoolers taught causal patterns understood ecosystems more
deeply than comparison groups (Grotzer & Bell Basca 2003, no effect size
found). So the learner predicts every row first, and the reasons arrive after,
in the order the change travels.

**Break the word (`wordparts`).** Teaching word parts: 30 studies, d = 0.34 on
vocabulary and 0.44 on knowledge of word parts, no significant effect on
reading comprehension, smaller effects in older grades (Goodwin & Ahn 2013,
Scientific Studies of Reading). With grades 6-12, the clearest gain is working
out the meaning of UNFAMILIAR words from their roots (Crosson & McKeown 2016;
Crosson et al. 2017, 2019). Bowers, Kirby & Deacon 2010 (22 studies, preschool
to grade 8) found it no less effective for younger students and best combined
with other literacy teaching.

**What this does not establish:** every study was a multi-week classroom
unit, none a single phone card; no study compared indirect-effect practice
with direct-effect practice; nothing was specific to science words; no claim
is made for reading comprehension.

**Rejected today:** supply-and-demand shift prediction (no secondary-level
trial found); ripple cards on climate notes (the real model made every row go
the same way).

## 15. Fill the grid, and why this step (Dec 2, 2026, third daily run)

On branch `daily-question-types`, not merged. Evidence read as abstracts plus
two full texts (Bisra et al. 2018; the 1999 conference version of Aleven &
Koedinger). Notes with links: `docs/daily-question-types/research_notes/Grids and step reasons/`.

**Fill the grid (`grid`).** The strongest support is quizzing in school
classrooms: in 8th-grade science, spaced review quizzes raised unit-exam
scores by 13-25%, lasting to semester and end-of-year exams (McDaniel et al.
2011); a review of 50 classroom experiments from K-12 upward found 57% of
effects medium or large (Agarwal, Nunes & Blunt 2021, no grade breakdown).
Retrieving INTO a partly completed structure helped 4th graders recall far
more than blank paper (Karpicke et al. 2014, concept maps, ages 9-10). Matrix
notes beat outlines for learning how items relate, but every one of those
studies used college students who STUDIED a finished matrix (Kiewra et al.
1988, 1999; Robinson & Kiewra 1995). So the card is retrieval practice laid
out so the comparison is visible; it is not a tested format in itself.

**Why this step (`whystep`).** High school geometry students who picked the
rule for each step from an on-screen glossary, with right/wrong feedback,
improved more than an answer-only group, including on transfer questions
(Aleven & Koedinger, 1999 conference study, one suburban school; 2002
Cognitive Science paper, two classroom experiments). In a high school pilot,
students asked to TYPE explanations without feedback gave reasonable ones
under 10% of the time (Koedinger & Aleven 2007), which is the case for a
graded menu. Fading worked examples plus prompts to name each step's
principle gave medium-to-large transfer gains (Atkinson, Renkl & Merrill
2003, probability). The self-explanation meta-analysis (Bisra et al. 2018,
64 reports, g = .55; high school g = .43) **left out choose-the-rule studies
on purpose**, and its two multiple-choice-explanation studies gave g = .24,
not significant - so its headline number is not claimed for this card.

**What this does not establish:** no study of either card at ages 11-18 in
science, economics or computer science; chips and three options make both
recognition tasks, and whether that loses some of the benefit of typing is
untested; no evidence on spacing these particular cards.

**Rejected today:** nothing new beyond the earlier list. Still rejected:
sentence combining as a tap card, classifying new examples, answer-until-
correct, confidence-based marking, odd one out, supply-and-demand shift
prediction.

## 16. Same to both sides, and write the equation (Dec 3-4, 2026)

On branch `daily-question-types`, not merged. Both are ways of asking an
equation card (`sf-eqmoves.js`), so a maths day keeps its count and mix.

**Standards** (wording read on thecorestandards.org): 7.EE.B.4a, "Solve word
problems leading to equations of the form px + q = r and p(x + q) = r" (Write
the equation covers the first form only, with a whole answer above zero);
8.EE.C.7, solve linear equations in one variable, and HSA.REI.A.1, "Explain
each step in solving a simple equation" (Same to both sides makes the learner
choose each step; it does not ask for an explanation).

**Evidence:** these two are chosen from the standards, not from a study of
either card. The IES algebra practice guide could not be read (the PDF came
back unreadable), so none of its recommendations is claimed. The one trial
page read, Namkung & Bricko 2021 (44 sixth graders with maths difficulties),
found NO significant effect of its equation-solving programme.
Notes: `docs/daily-question-types/research_notes/Equations/standards.md`.

**What this does not establish:** that either card improves learning.

## 17. Price tag, and get it alone (Dec 9, 2026)

On branch `daily-question-types`, not merged. Two equations people use
outside school, both computed by code (`sf-eqreal.js`).

**Standards** (wording read on thecorestandards.org through a page fetch):
7.EE.A.2, "Understand that rewriting an expression in different forms in a
problem context can shed light on the problem... a + 0.05a = 1.05a means that
'increase by 5%' is the same as 'multiply by 1.05'" (Price tag is exactly
this); 7.RP.A.3 lists "simple interest, tax, markups and markdowns,
gratuities and commissions, fees, percent increase and decrease" (its
stories). HSA.CED.A.4, "Rearrange formulas to highlight a quantity of
interest, using the same reasoning as in solving equations", and 6.EE.A.2c,
evaluating formulas from real-world problems (Get it alone's two halves).

**Evidence on percent** (papers read in full): Baratta et al. 2010 (677
Australian Year 8-9 students) - only 39% found 30% of 60, and only 38%
accepted the decimal calculation 0.43 × 65 as right; Burfitt 2013 (489
students, Years 7-9) - on 90 to 99, about half of Years 8-9 answered 10%, and
the commonest wrong answer was 9% (the change, not the change over the
start), the mistake Price tag's "percent alone" choice names. Jitendra et al.
2019, a WWC-reviewed trial (1,411 grade 7 students), taught percent change
with taxes, discounts and tips inside a whole programme and found gains; it
does not show the shopping stories help on their own. **No study was found
that compares the one-multiplier method with the two-step method.**

**Evidence on formulas:** Susac et al. 2014 (311 students aged 13-17) -
younger students were slower and less accurate with equations in letters than
with the same equations in numbers, a gap gone by 16-17 (read through a fetch
summary). Rittle-Johnson & Star 2007 (70 seventh graders) is about number
equations; applying it to formulas is inference. **No trial of a
formula-rearranging card was found.**

Notes: `docs/daily-question-types/research_notes/Percent multipliers and formulas 2/`.

**What this does not establish:** that either card improves learning.

## 18. Set up the proportion, and find the rule (Dec 10, 2026)

On branch `daily-question-types`, not merged. Two equations people use,
computed by code (`sf-eqreal.js`). Notes:
`docs/daily-question-types/research_notes/Proportions and rules from tables/`.

**Standards** (read on thecorestandards.org through a page fetch): 7.RP.A.2c,
"Represent proportional relationships by equations"; 6.RP.A.3b, "Solve unit
rate problems including those involving unit pricing and constant speed" (the
card's prices and speeds); 8.F.B.4, "Construct a function to model a linear
relationship between two quantities. Determine the rate of change and initial
value of the function from a description of a relationship" (the standard
names a table as one source).

**Evidence, and how thin it is.**
- Proportions: schema-based instruction on ratio and proportion word problems
  in grade 7 is a line of work by Jitendra and colleagues; one record read
  (Jitendra, Harwell, Dupuis & Karl 2017, *Journal of Learning Disabilities*)
  drew 806 seventh graders with mathematical difficulties from 1,999. Its
  RESULT was not read, so no effect is claimed here. The "add the
  difference" mistake is the classic proportion error in teaching materials;
  the primary source (Hart 1981) was not opened this run.
- Rules from tables: slope and intercept errors are documented for ages about
  13-17 (Birgin 2012, 115 eighth graders: point order reversed, the x
  coefficient read as the slope; Hattikudur et al. 2012, grades 6-8 found the
  y-intercept harder than slope; both on graphs and equations, not tables).
  **No study of the two table slips this card targets was found** (first y
  taken as the start; change not divided by the step); they are named in
  teaching materials (Albert.io, Bootstrap), so the card cites them as that.
- Neither card has a trial of its own. They are built because the owner asked
  for equations people need, and grade themselves exactly.

## 19. Shade the answer, and convert the units (Dec 11, 2026)

On branch `daily-question-types`, not merged. Two more equations people
use, computed by code (`sf-eqreal.js`). Notes:
`docs/daily-question-types/research_notes/Inequality graphs and unit conversion/`.

**Standards** (read on thecorestandards.org through page fetches by the
research helpers): 7.EE.B.4b, "Solve word problems leading to inequalities of
the form px + q > r or px + q < r ... Graph the solution set of the
inequality and interpret it in the context of the problem"; 6.EE.B.8,
"represent solutions of such inequalities on number line diagrams";
6.RP.A.3d, "Use ratio reasoning to convert measurement units; manipulate and
transform units appropriately when multiplying or dividing quantities";
N-Q.A.1, "Use units as a way to understand problems and to guide the solution
of multi-step problems". 7.RP does not name conversion.

**Evidence, and how thin it is.**
- Inequalities: **the research helper was cut off twice by the Mac sleeping**;
  only the standards' wording was saved. No study of inequality errors or of
  number-line practice was verified this run, so none is claimed. The card is
  built on the standard itself (solve, graph, interpret in context), and the
  two slips it names (not flipping the sign after dividing by a negative;
  giving the boundary when a strict sign leaves it out) are the ones the
  standard's "interpret it in context" makes visible.
- Unit conversion (notes marked by how far each was checked): most studies
  are high-school or college chemistry. Gabel, Sherwood & Enochs 1984 (266
  high-school students, think-aloud) found most followed a procedure without
  understanding it; Dahsah & Coll 2008 (97 grade 10-11 students) found under
  half with an acceptable understanding; Page et al. 2018 (about 270 US
  high-school students over a year, read through a summary article, not the
  paper) found teaching by proportional reasoning did as well as or better
  than dimensional analysis, most of all for lower-attaining students. So the
  card shows each fraction as two EQUAL amounts that equal 1 (ratio reasoning
  made visible), not a bare flip-and-cancel rule. **No study of the
  factor-label method at ages 11-14 was found, and nothing tests feedback that
  names the uncancelled unit**; the card does that because it is exact.
- Neither card has a trial of its own. They are built because the owner asked
  for equations people need, and they grade themselves exactly.

## 20. Split the shape, and right triangle (Dec 12, 2026)

On branch `daily-question-types`, not merged. Two more equations people
use, computed by code (`sf-eqreal.js`). Notes:
`docs/daily-question-types/research_notes/Composite area and Pythagoras/`.

**Standards** (fetched from thecorestandards.org by the research helper):
6.G.A.1, "Find the area of right triangles, other triangles, special
quadrilaterals, and polygons by composing into rectangles or decomposing into
triangles and other shapes; apply these techniques in the context of solving
real-world and mathematical problems"; 7.G.B.6, "Solve real-world and
mathematical problems involving area, volume and surface area of two- and
three-dimensional objects composed of triangles, quadrilaterals, polygons,
cubes, and right prisms"; 8.G.B.7, "Apply the Pythagorean Theorem to
determine unknown side lengths in right triangles in real-world and
mathematical problems in two and three dimensions."

**Evidence, and how thin it is.**
- Composite area: no study read this run measures the slips the card names
  (area mixed up with perimeter on a composite shape, a side found by
  subtraction, an overlap counted twice). Lehmann 2023 (Educational Studies
  in Mathematics, 31 Year 8 students) says many middle school students
  struggle with the area of even simple composite shapes: **abstract only**.
  Bambiso 2026 (150 Grade 6 learners) found area and perimeter formulas mixed
  up, not on composite shapes: **abstract only**. Zacharos 2006 was seen only
  in other papers' summaries, so nothing from it is claimed.
- Pythagoras: Taamneh, Díez-Palomar & Mallart-Solaz 2025 (Bolema; 67 Grade 10
  students in Abu Dhabi, about 15-16), **read in full**: concept errors were
  the most common, then errors turning the words into maths (36.4% / 32.2%),
  e.g. "2 meters less than its hypotenuse" written as "side = 2". It does
  NOT measure the three slips the card names (a leg taken as the hypotenuse,
  adding the squares for a leg, no square root); those come from teacher
  guidance that could not be read. The card's first two steps (name the
  hypotenuse in the story, pick the working) target the word-to-maths step
  that study found common.
- Neither card has a trial of its own. They are built because the owner
  asked for equations people need, and they grade themselves exactly.

## What none of this establishes

- **The specific counts.** That reading comprehension gets four passage
  questions and not three is judgment, not a measured optimum.
- **Any StudyFlow-specific result.** Nothing here was measured on this app with
  these learners. There is no A/B data.
- **That interleaving transfers** to history or English at this age. See §3.

## Sources

The five formats of Oct 2026 (§11):
- [Karpicke & Blunt (2011), retrieval practice produces more learning than elaborative studying with concept mapping (Science) - Purdue summary](https://www.purdue.edu/newsroom/research/2011/110120KarpickeScience.html)
- [Blunt & Karpicke (2014), learning with retrieval-based concept mapping (J. Educational Psychology)](https://andymatuschak.org/prompts/Blunt2014.pdf)
- [Karpicke, Blunt, Smith & Karpicke (2014), retrieval-based learning with children: partly completed concept maps (JARMAC)](https://learninglab.psych.purdue.edu/downloads/2014/2014_Karpicke_etal_JARMAC.pdf)
- [Learning Scientists: retrieval practice activities for elementary students](https://www.learningscientists.org/blog/2017/4/6-1)
- [Bertsch, Pesta, Wiscott & McDaniel (2007), the generation effect: a meta-analytic review](https://pubmed.ncbi.nlm.nih.gov/17645161/)
- [Schroeder, Nesbit, Anguiano & Adesope (2018), studying and constructing concept maps: a meta-analysis](https://summit.sfu.ca/item/17789)
- [Rawson & Dunlosky (2007), improving students' self-evaluation of learning for key concepts](https://www.tandfonline.com/doi/abs/10.1080/09541440701326022)
- [Lipko et al. (2009), using standards to improve middle school students' accuracy at evaluating their recall](https://www.researchgate.net/publication/40755951_Using_Standards_to_Improve_Middle_School_Students'_Accuracy_at_Evaluating_the_Quality_of_Their_Recall)
- [Dunlosky, Hartwig, Rawson & Lipko (2011), improving college students' evaluation of text learning using idea-unit standards](https://journals.sagepub.com/doi/10.1080/17470218.2010.502239)
- [Successive relearning (Dunlosky, Greve, Badali, Wissman & Rawson)](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-successive-relearning-dunlosky-greve-badali-wissman-rawson.pdf)
- [Murphy, Fitzgerald, Lister & McCauley (2012), ability to "explain in plain English" linked to programming proficiency](https://opus.lib.uts.edu.au/handle/10453/22969)
- [Naylor & Keogh, concept cartoons: what have we learnt? (review)](https://www.tused.org/index.php/tused/article/view/273)
- [Concept cartoons as worksheets and posters for misconceptions (Education and Science)](https://educationandscience.ted.org.tr/article/view/841)
- [Refutation texts: pre-registered meta-analysis (NSF)](https://par.nsf.gov/biblio/10629626) and [conceptual change texts meta-analysis](https://scimath.editorialpark.com/download/effectiveness-of-conceptual-change-texts-a-meta-analysis-9515.pdf)
- [Van der Kleij, Feskens & Eggen (2015), effects of feedback in computer-based learning environments: a meta-analysis](https://acuresearchbank.acu.edu.au/item/86y84/effects-of-feedback-in-a-computer-based-learning-environment-on-students-learning-outcomes-a-meta-analysis)
- [Hypercorrection: high-confidence errors are corrected more often (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3604148)
- [Friel, Curcio & Bright (2001), making sense of graphs](https://www.causeweb.org/cause/node/7832)
- [Shah & Hoeffner (2002), review of graph comprehension research](https://deepblue.lib.umich.edu/items/e347a2b5-1625-442e-9fe3-d09575ad97df)
- [Multiple true-false scoring methods: no consensus (rejected format)](https://pure.psu.edu/en/publications/a-brief-report-on-a-comparison-of-six-scoring-methods-for-multipl/)

Earlier sections:
- [Reisman (2012), Reading Like a Historian, Stanford dissertation](https://purl.stanford.edu/by786ht6640) and [summary](https://historynewsnetwork.org/article/147039)
- [Seixas & Morton, The Big Six historical thinking concepts](https://www.thenhier.ca/en/content/seixas-peter-and-tom-morton-big-six-historical-thinking-concepts-2012.html)
- [Historical thinking concepts (Canadian Encyclopedia)](https://www.thecanadianencyclopedia.ca/en/article/historical-thinking-concepts)
- [Lee & Ashby, empathy, perspective taking and rational understanding](https://www.thenhier.ca/en/content/lee-p-and-r-ashby-“empathy-perspective-taking-and-rational-understanding”-2001.html)
- [Smith, Breakstone & Wineburg, History Assessments of Thinking: a validity study](https://purl.stanford.edu/tj409fm6721)
- [Can multiple-choice items tap historical thinking? (Inquiry Group)](https://inquirygroup.org/node/341)
- [De La Paz et al., disciplinary writing instruction in social studies (IES)](https://ies.ed.gov/use-work/awards/disciplinary-writing-instruction-social-studies-classroom-path-adolescent-literacy)
- [Lyster & Ranta (1997), corrective feedback and learner uptake](https://escholarship.mcgill.ca/downloads/3r074z95m)
- [Prompts and recasts in immersion classrooms (McGill eScholarship)](https://escholarship.mcgill.ca/downloads/3f462923r?locale=en)
- [Dictation and listening comprehension (Kindai University repository)](https://kindai.repo.nii.ac.jp/records/14254)
- [Frequent dictation and EFL listening (TESL Canada Journal)](https://teslcanadajournal.ca/index.php/tesl/article/download/938/757/965)
- [Reading-listening integrated dictation (Chinese Journal of Applied Linguistics)](https://www.degruyterbrill.com/document/doi/10.1515/CJAL-2021-0026/html)
- [Partial dictation vs dictogloss](https://research.vit.ac.in/publication/partial-dictation-vs-dictogloss-effect-on-listening-comprehension)
- [L1->L2 vs L2->L1 retrieval direction, review (HSJ Filología)](https://revista-hsj-filologia.unavarra.es/hsj-Filologia/en/article/view/2663)

- [Retrieval Practice in Classroom Settings: A Review of Applied Research](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2019.00005/full)
- [It matters how to recall – task differences in retrieval practice](https://link.springer.com/article/10.1007/s11251-020-09526-1)
- [Why is free recall practice more effective than recognition practice?](https://www.sciencedirect.com/science/article/abs/pii/S0749596X19300026)
- [Cognitive load theory: Research that teachers really need to understand (NSW CESE)](https://education.nsw.gov.au/content/dam/main-education/about-us/educational-data/cese/2017-cognitive-load-theory.pdf)
- [Effects of worked examples, example-problem, and problem-example pairs on novices' learning](https://www.sciencedirect.com/science/article/abs/pii/S0361476X1000055X)
- [Spacing and Interleaving Effects Require Distinct Theoretical Bases](https://link.springer.com/article/10.1007/s10648-021-09613-w)
- [Interleaved Training and Category Learning (Kang)](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-interleaved-training-and-category-learning-kang.pdf)
- [Improving Students' Learning With Effective Learning Techniques (Dunlosky et al., 2013)](https://iverson.cm.utexas.edu/courses/310M/Handouts/Dunlosky%20et%20al.%20-%202013%20-%20Improving%20Students%E2%80%99%20Learning%20With%20Effective%20Learni.pdf)
- [Strengthening the Student Toolbox (Dunlosky, American Educator)](https://www.aft.org/ae/fall2013/dunlosky)
- [Informing the uninformed: a multitier approach to uncover students' misconceptions](https://journals.physiology.org/doi/pdf/10.1152/advan.00130.2018)
- [Development of two-tier diagnostic instrument in chemistry](https://www.researchgate.net/publication/254383547_Development_of_two-tier_diagnostic_instrument_and_assess_students'_understanding_in_chemistry)
- [Stanford History Education Group — Reading Like a Historian](https://csaa.wested.org/resource/stanford-history-education-group-reading-like-a-historian/)
- [Historical Thinking Chart (SHEG)](https://www.trumanlibrary.gov/sites/default/files/2019-10/Copy%20of%20Historical%20Thinking%20Chart.pdf)
- [Principles for reducing extraneous processing: coherence, signaling, redundancy, spatial and temporal contiguity (Mayer & Fiorella)](https://edtechuvic.ca/wp-content/uploads/sites/11/2022/09/principles-for-reducing-extraneous-processing-in-multimedia-learning-coherence-signaling-redundancy-spatial-contiguity-and-temporal-contiguity-principles.pdf)
- [Cognitive architecture and instructional design: 20 years later (Sweller et al.)](https://link.springer.com/article/10.1007/s10648-019-09465-5)
- [How fading worked solution steps works — a cognitive load perspective (Renkl & Atkinson)](https://link.springer.com/article/10.1023/B:TRUC.0000021815.74806.f6)
- [Transitioning from studying examples to solving problems: self-explanation prompts and fading](https://mrbartonmaths.com/resourcesnew/8.%20Research/Making%20the%20most%20of%20examples/Fading%20out%20and%20Prompts.pdf)
- [The effect of worked examples on learning solution steps and knowledge transfer](https://www.tandfonline.com/doi/full/10.1080/01443410.2023.2273762)
- [Receptive and productive word retrieval practice in L2 vocabulary](https://www.researchgate.net/publication/303939278_The_Effects_of_Receptive_and_Productive_Word_Retrieval_Practice_on_Second_Language_Vocabulary_Learning)
- [Effects of learning direction in retrieval practice on EFL vocabulary (SSLA)](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/effects-of-learning-direction-in-retrieval-practice-on-efl-vocabulary-learning/159EE50F4B8835207764FB1B11077F29)
- [Norris & Ortega revisited: implicit and explicit L2 instruction](https://benjamins.com/catalog/sibil.48.18goo)
- [Effects of different forms of explicit instruction on L2 development (meta-analysis)](https://onlinelibrary.wiley.com/doi/10.1111/flan.12726)
- [Thirty-five years of ISLA on form-focused instruction (meta-analysis)](https://journals.sagepub.com/doi/10.1177/1362168818776671)
- [Solving Parsons problems versus fixing and writing code](https://dx.doi.org/10.1145/3141880.3141895)
- [Problem-solving efficiency and cognitive load for adaptive Parsons problems](https://dl.acm.org/doi/10.1145/3411764.3445292)
- [Predict-Observe-Explain and misconceptions](https://www.atlantis-press.com/article/125928573.pdf)
- [POE tasks for diagnosing understanding](https://www.academia.edu/26222673/The_Effectiveness_of_Predict_Observe_Explain_Tasks_in_Diagnosing_Students_Understanding_of_Science_and_in_Identifying_Their_Levels_of_Achievement)
- [Reading Like a Historian: a document-based curriculum intervention](https://www.tandfonline.com/doi/abs/10.1080/07370008.2011.634081)
- [Reading Like a Historian project summary (AIR)](https://www.air.org/project/reading-historian-preparing-students-understand-past-and-present)
- [Multiple representations (mathematics education)](https://en.wikipedia.org/wiki/Multiple_representations_(mathematics_education))
- [Multiple Representations — SERP Institute](https://www.serpinstitute.org/sensemaking/multiple-representations)
- [Evidence-Based Selected Response questions](https://support.focalpointk12.com/hc/en-us/articles/115002565992-How-do-I-create-an-Evidence-Based-Selected-Response-Question-EBSR)
- [Text Dependent Questions (Wisconsin DPI)](https://dpi.wi.gov/sites/default/files/imce/ela/bank/RI.RRTC_Text_Dependent_Questions.pdf)

## 21. Angle equation and Same cost (Dec 14)

Two equation cards, built in `sf-eqreal.js` and `lesson.html`; every number is
made by code.

- **Angle equation** serves CCSS 7.G.B.5: "Use facts about supplementary,
  complementary, vertical, and adjacent angles in a multi-step problem to write
  and solve simple equations for an unknown angle in a figure" (read on
  Illustrative Mathematics; triangle angles are 8.G.A.5).
- **Same cost** serves 8.EE.C.8 ("Analyze and solve pairs of simultaneous
  linear equations"; part a, points of intersection satisfy both; part c,
  real-world problems; read on Illustrative Mathematics).
- **Why try numbers first:** Koedinger & Nathan (2004, Journal of the Learning
  Sciences 13(2)) report 76 students doing better on story problems (66%) than
  on equations (43%), and on start-unknown problems guess-and-test (71%) and
  unwinding (69%) led to a right answer more often than symbol manipulation
  (51%). This is about which strategies succeed, NOT a trial of this card:
  no study here shows that trying numbers first teaches equation writing.
- **Not verified:** no study read on angle-equation formats or on the slips the
  cards name. The research helper was cut off when the computer slept, so the
  claims above are from reading that one paper's results directly.


## 22. Around or inside, and How big a change (Dec 16)

Two equation cards (`sf-eqreal.js`, kinds `circle` and `change`), for 7.G.B.4 and
7.RP.A.3. Notes with sources: `research_notes/Circles and percent change cards/`.

What was read:

- [CCSS 7.G.B.4](https://www.thecorestandards.org/Math/Content/7/G/B/4/) asks for
  both circle formulas, using them, and an informal derivation. These cards do the
  first two; nothing here covers the derivation.
- [CCSS 7.RP.A.3](https://www.thecorestandards.org/Math/Content/7/RP/A/3/) lists
  percent increase and decrease and prescribes no method.
- The circle slips the card names (diameter used as radius, area and circumference
  swapped) are listed as expected errors in an
  [i-Ready Grade 7 teacher guide](https://capubstore.blob.core.windows.net/mathresources/resources/Grade_07_Concept_4/I-Ready_At-Home_Math_G7_C4_Teacher_Guide.pdf).
  That is a curriculum guide; no readable study with circle error rates was found.
- For percent change, [Jitendra et al. 2017](https://files.eric.ed.gov/fulltext/EJ1139512.pdf)
  taught diagrams relating the change to the original amount (806 students, as part
  of a multi-week program): the percent gain was significant at posttest (p = .002)
  and not after 9 weeks (p = .286). [Dole 1999](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/1999%20Annual%20Conference%20Proceedings/Practical_Dole_1999.pdf)
  put the original at 100% on a double number line (one class, no control group).

What this does not establish: no trial of a "tap the 100%" or "around or inside"
first step was found, and nothing specific to phones. The first steps are a
reasoned design, not a tested one.


## 23. Grow or shrink, Cover it, What are the chances? (Dec 18)

Three equation cards (`sf-eqreal.js`, kinds `grow`, `cover`, `chance`), for
HSF.LE.A.1, 7.G.B.6 with 7.EE.B.3 and MP.4, and 7.SP.C.5-7. Notes with sources:
`docs/daily-question-types/research_notes/Growth chance rounding cards/`. The
research helpers had thin access (several pages timed out), so only what each
note marks as verified is claimed here.

What was read:

- [CCSS HSF.LE.A.1](https://www.thecorestandards.org/Math/Content/HSF/LE/A/1/)
  (verified verbatim): exponential functions grow by equal FACTORS over equal
  intervals. The card has the learner pick the factor and apply it each step.
- Exponential growth bias (underestimating compounding) is documented from
  Wagenaar and Sagaria 1975 and Stango and Zinman 2009, in adult samples; the
  1975 design is disputed and so is the 2009 interpretation. Doubling-time
  framing and short interventions reduced it in adult studies. No study of
  grades 7-10 and no meta-analysis on tables or repeated multiplication was found,
  so the card's "the last change is bigger than the first" step is a reasoned
  design, not a tested one.
- Probability: Fischbein and Schnarch (JRME 1997, grades 5, 7, 9, 11) found some
  misconceptions fade with age and others persist. Konold 1989 describes the
  "outcome approach" in 16 undergraduates. Natural frequencies ("out of 20")
  helped 12-year-olds in Zhu and Gigerenzer 2006, though a 2022 review says the
  effect is not uniformly replicated. This is why the card asks for COUNTS ("about
  how many wins in 60 picks") and not a percent. 7.SP.C.6-7 themselves ask for
  predicting approximate frequencies. Equiprobability bias and part-to-part "odds"
  were NOT verified at source, so the card does not claim them; it names
  winners-against-losers as a slip because that is a plain wrong fraction, not
  because a study says it is common.
- Rounding in context: Verschaffel, De Corte and Lasure 1994 (Flemish 10-11 year
  olds) and Silver, Shapiro and Deutsch 1993 (remainder problems) report students
  giving unrealistic answers; a search summary put realistic responses at about
  17%, which is not verified at source. MP.4 and 7.EE.B.3 ask students to
  interpret results in context and judge reasonableness; no CCSS line says "round
  up" outright and 7.G.B.6 is only about area.

What this does not establish: no study of these three card shapes, nothing
specific to phones, and no effect sizes. Dot-tapping for a probability, the
"nearest is never right" rule and the last-change step are design choices.


## 24. Read the plan, Slide the point (Dec 19)

Two equation cards (`sf-eqreal.js`, kinds `plan`, `sci`), for 7.G.A.1 and
8.EE.A.3-4. Notes with sources:
`docs/daily-question-types/research_notes/Scale cylinders and big numbers/`
(it also holds a cylinder note for a card that is not built yet).

Scale drawings and area:

- [CCSS 7.G.A.1](https://www.thecorestandards.org/Math/Content/7/G/) asks for
  actual lengths AND areas from a scale drawing, and for drawing to scale. The
  card does all three.
- [De Bock, Verschaffel and Janssens 1997](https://pedagogischestudien.nl/article/download/15009/16458/32404)
  (in Dutch, page images read): ages 12-13 (n = 120) got 92% of the length
  items right and 2% of the area items; ages 15-16 (n = 222) 93% and 17%.
  Almost all the errors scaled the area like a length. That is the slip the
  card names ("one direction only").
- Being told to draw, or being given a drawing, did not help significantly in
  that study, so the card does not rest on the picture: the learner must count
  its squares, convert BOTH sides before multiplying, and then sees what one
  square really covers.

Scientific notation:

- 8.EE.A.3 and A.4 read in full. The standard's own example (7 x 10^9 against
  3 x 10^8) shows why subtracting the powers is not enough; the card names
  that slip, though no study measuring how common it is was found.
- [Karadeniz and Caliskan 2023](https://dergipark.org.tr/en/download/article-file/3074200)
  (40 Turkish 8th graders): 37.5% could pick the number that is NOT in
  scientific notation (0.3 x 10^8), and the power was moved the wrong way when
  the front number was fixed. The card keeps the front number and the hops on
  screen together for that reason.
- The quantities are rounded figures from NASA, nano.gov, the UN and Cell
  Biology by the Numbers, listed with links in the note. Two are not in it:
  once round the Earth (40,000 km) is worked out from NASA's 12,756 km width
  (× π = 40,074), and the 40,000-seat stadium is an example size, worded as
  such.

What this does not establish: no trial of scale-drawing practice or of
scientific notation for ages 11-18 was found, nothing tested these two card
shapes, and nothing is specific to phones.

## 25. Find the sides, Two cans (Dec 20)

Two equation cards (`sf-eqreal.js`, kinds `sides`, `cans`). Notes with
sources: `docs/daily-question-types/research_notes/Quadratics with an area box/`
and, for the cans, `research_notes/Scale cylinders and big numbers/cylinder_volume.md`.

Find the sides (HSA.CED.A.1 and A.3, HSA.REI.B.4b, HSA.SSE.B.3a; standards
read on thecorestandards.org through a tool that returned them in pieces):

- [Didiş and Erbaş 2015](https://open.metu.edu.tr/bitstream/handle/11511/46867/index%20(6).pdf)
  (217 Turkish tenth graders, full text read): x² − 5x + 6 = 0 was 80.6%
  right, an area story about a rectangle 6 m longer than wide 46.1%, an
  open-box story 3.7%. So writing the equation from the story is graded as
  its own step, and the perimeter and adding-the-sides equations are named.
  The paper reports wrong pairs and signs (−6 and 1 for −2 and −3) and lost
  roots, without counts; the card shows both 8, −5 and −8, 5, because only
  the sum tells them apart, and asks for the zero of each bracket as a tap.
- No rate was found for keeping the negative side, using zero-product when
  the right side is not 0, or giving the bracket's number as the root. The
  card names them; it does not call them common.
- Area models and algebra tiles: no randomised study found. A Spanish study
  (two classes of 15, ages 12-13) was significant midway and not at the end
  (p = .083); a Thai study of 26 had no comparison group; the WWC algebra
  guide rates its related advice "minimal" evidence. The area box is
  scaffolding the card does not claim is proven, and it is never drawn as the
  rug (its edges are w + 8 and w − 5, and one cell is −40).

Two cans (8.G.C.9): [Işıksal, Koç and Osmanoğlu 2010](https://educationandscience.ted.org.tr/article/download/861/846)
(271 eighth graders): 60.5% predicted two cylinders made from one sheet hold
the same and 15.1% worked out both volumes. The card asks for a guess first,
never marks it, and shows it again beside the answer; evidence that predicting
first helps at these ages is small and from other topics (Kim and Kasmer 2007,
two classes; Theobald and Brod 2021, ages 6-9).

What this does not establish: no study tested either card shape, nothing is
specific to phones, and the real model's own quadratics and cylinder
questions were not generated this run (only its day titles).


## 26. Above and below zero, Does it scale? (Dec 21)

Two equation cards (`sf-eqreal.js`, kinds `net`, `prop`). Notes:
`docs/daily-question-types/research_notes/Fee plus rate and signed numbers/`.
**The evidence here is thin and the log says so.** Two researchers ran; the
study papers (PME, NCTM, Springer, Lirias) were paywalled or came back as
unreadable binary, so every study figure is marked unverified in the notes and
is NOT repeated here as a finding.

What WAS read in full, on corestandards.org:

- 7.RP.A.2a: decide proportionality "by testing for equivalent ratios in a
  table" or a graph through the origin. This is Does it scale?'s first step.
- 8.F.A.3: y = mx + b is linear; give examples of functions that are not
  linear. A fee plus a rate is linear but fails the 7.RP test.
- 7.NS.A.1c: distance between two numbers on the number line is the absolute
  value of their difference, in real-world contexts; 6.NS.C.5 is signed
  quantities in real contexts. So "how far from -5 to 7" is a grade 7 task.

Seen only in search snippets (unverified): De Bock, Van Dooren, Verschaffel and
colleagues call the habit of treating everything as proportional the "illusion
of linearity" (a ceiling-painting task, "more than 80%" linear answers on a
bag-counting task, ages and sample not seen); Van Dooren et al. 2004 report ten
lessons for 8th graders breaking it for most students. No study of a
y/x-constant table check, and no number-line error rates, were found.

Design, from the standards and the named slips (not from an effect size):

- Above and below zero: four readings (below, above, below, above) so the
  start and the end are never next to each other, which makes the distance
  (7 + 9 style, the two pieces added) differ from every change in the story;
  the first draft had three readings and the answer was always one of the
  changes, so a learner could guess it. Numbers only: it stays when a
  teacher's own method is set. Named: down for up, adding sizes without seeing
  one is below zero, dropping the minus, falling from the start again, taking
  the signs off the distance.
- Does it scale?: divide every row (the learner's job, one retry), tap
  same-or-changes, then predict; a table with a fee takes two more boxes (what
  each extra adds, the fixed amount). Scaling one row up is never the answer
  (tested over 3000 tables). Switched off by a teacher's own method, because it
  teaches one check.

## 27. Two orders, How many fit? (Dec 22)

Two equation cards (`sf-eqreal.js`, kinds `receipts`, `fits`). Notes:
`docs/daily-question-types/research_notes/Two prices and fraction division/`.
**No study of either card's shape was found, and no effect size was read.**

**Two orders.** CCSS 8.EE.C.8c asks for real-world problems leading to two
linear equations in two variables (read through a fetch tool that shortens
quotes). Booth, Barbieri, Eyer and Pare-Blagoev 2014 (565 Algebra I students,
symbolic elimination, not word problems) found negative-sign errors most common
on systems, and name "solving for only one variable", so the card asks both
prices. Buying one order twice and taking the other away appears in an Open Up
Resources lesson (a curriculum, not a study). The WWC algebra guide rates
filling in missing steps as "minimal" evidence. No study of errors in writing
two equations from a story was read.

**How many fit?** CCSS 6.NS.A.1 names "how many 3/4-cup servings" (read in a
state copy of the standard). Naming the leftover as part of a cup instead of a
serving is a documented mistake (Illustrative Mathematics task commentary; no
rate). Siegler and Lortie-Forgues 2015: 59 US 6th and 8th graders computed
fraction division 82% correctly but judged the direction of the result 47%
correctly (operands below 1). The strip comes from the IES 2010 fractions guide
(panel advice; the recommendation is rated Moderate and rests mostly on decimal
studies).

## 28. Shadow height, Draw the line (Dec 23)

Two equation cards (`sf-eqreal.js`, kinds `shadow`, `draw`). Notes:
`docs/daily-question-types/research_notes/Graphing lines and shadow heights/`.
**No study of either card's shape was found.**

**Shadow height.** CCSS 8.G.A.5 gives the angle-angle criterion and HSG.SRT.B.5
asks for similarity used to solve problems (the second read through a
summarising fetch tool, so check the page before quoting it). No measured rate
was found for the additive or upside-down ratio mistakes on shadow problems;
one upside-down ratio appears as a worked student example (Wirawong et al.
2026). Biber 2020 (55 Grade 9 students, one selective school): 92% correct with
the two triangles apart, 53% overlapped; this card draws them apart. Tapping
the matching side is a design choice, not a research finding.

**Draw the line.** CCSS 8.F.B.4 (rate and starting value of a linear
relationship) and HSA.CED.A.2 (graph it, with labels and scales: the card
draws the axes itself, so it covers only part). Hattikudur et al. 2012 (180
students, grades 6-8, "$7 to start, $3 a week"): the start plotted at week 1
14.4%, a wrong intercept 20%, and on a separate item a line from the origin
33.9%. Both first two are named slips here. No study showing that plotting
teaches more than reading a graph was found, so the card does not claim it.

## 29. What goes first?, Wrap the box (Dec 25)

Two equation cards (`sf-eqreal.js`, kinds `order`, `wrap`). Notes:
`docs/daily-question-types/research_notes/Order of operations and nets/`.
**No controlled study of either card's shape was found** ("choose the next
operation"; nets for surface area at ages 11-18).

**What goes first?** CCSS 5.OA.A.1 (brackets) and 6.EE.A.2c (evaluate in the
conventional order); 5.OA.A.2 (write an expression that records a calculation)
was confirmed from a search summary of state guides only. Tabak 2019 (240 students, grades 6-8, Turkey): 19% got
6 + 5 × 2 right; 93% got 60 ÷ 4 + 23, where left to right happens to work. So
an item where left to right gives the right answer tests nothing, and here every
early tap has to change the answer (checked over 2000 stories, on every route).
Bye et al. 2024 (837 US seventh graders, observational game data): 47% made at
least one precedence error, about three times as likely when the leftmost
operation could not go first; only 5.3% erred on both such problems, so it is
usually a lapse, which is why the first early tap gets a named hint and a retry.
Harrison et al. 2020 (2152 students, grades 5-12, randomised): misleading
spacing hurt (d = 0.34), so the line is spaced evenly. No measured rate was
found for "multiply always before divide" or for a power on the wrong base; both
are named slips anyway. The From Here to There! game refuses invalid moves; its
trials (g = 0.16) support this format by analogy only.

**Wrap the box.** CCSS 6.G.A.4 (nets to find surface area) and 7.G.B.6, read in
the official PDF. Tan Sisman 2010 (445 sixth graders in Ankara, after the unit;
not to be quoted as typical of the US): a box's surface area worked out right
6.3%, as a word problem 3.6%; the edges added 30.5% and the volume 27.1% on the
word problem; one of each face, not doubled, 3%. All three are named slips, and
the last is documented but rare, so do not call it the common one. Only 27%
matched a box to its net. Classroom reports of folding and unfolding are
encouraging but had no control group (Dogruer & Akyuz, one class of 35).

## 30. Fill the bar, Stand at the angle (Dec 26)

Two equation cards (`sf-eqreal.js`, kinds `bar`, `trig`). Notes:
`docs/daily-question-types/research_notes/Percent bars and trig ratios/`.
**No controlled study of either card's shape was found.**

**Fill the bar.** CCSS 6.RP.A.3c names finding a part and finding the whole;
finding the percent is not named there. The standards page was read through a
fetch tool, so check it before quoting. Erdem et al. 2018 (218 seventh graders,
Turkey): 72% had difficulty telling an amount from a percent, 64% finding the
whole, 35% finding the part. That is why every label carries its unit and an
amount typed for a percent is named. Baratta et al. 2010 (335 Year 9 students,
Australia): 39% found 30% of 60. Jitendra et al. 2015 (0.46 SD) tested a six-week
teaching package whose diagram is not a bar; **do not credit this card with
it**. **Evidence against a bar:** Pöhler et al. 2017 (308 German seventh graders)
estimated mastery of finding the whole at 30.5% with a bar and 49.8% as a bare
calculation, though finding the part went the other way (61.7% and 35.3%); one
bar item per type. So the card always asks for the whole in words and keeps
"100%" at the end of the bar. No study read gives a rate for swapping part and
whole; it is a named slip anyway.

**Stand at the angle.** CCSS HSG.SRT.C.8 (use trigonometric ratios in applied
right-triangle problems), with C.6 as the idea behind it; C.7 is only in the
day's plain equations. Kendal & Stacey 1996 (8 randomly allocated Year 10
classes, 178 students, one school): ratio teaching beat unit-circle teaching at
finding sides, and the commonest error in both was multiplying instead of
dividing. Ratio-taught students succeeded on 94% of multiply-only questions and
77% of those needing division. So about a third of the stories put x on the
bottom, and that slip is named. The paper gives no effect size and its table
and F value disagree: do not work one out. Naming the sides first, and turning
the triangle round, are design choices, not findings.

## 31. Square it up, Make them match (Dec 27)

Two equation cards (`sf-eqreal.js`, kinds `root`, `packs`). Notes:
`docs/daily-question-types/research_notes/Roots and common multiples/`.
**No controlled study of either card's shape was found.** Do not call either
one proven.

**Square it up.** CCSS 8.EE.A.2 (use square and cube root symbols for x² = p
and x³ = p) and 8.NS.A.2, whose own example squeezes √2 between 1 and 2, then
1.4 and 1.5. İşleyen & Mercan 2013 (53 Turkish 8th graders): 26.4% placed four
roots on a line correctly, and some used half the area, or the area, as a
square's side. So the card starts by picking the equation (4 × s is offered
and named) and squeezes with each tapped number squared in front of the
learner. No source was found for "side = area ÷ 4" as a student error.
The stories ask for a length, so only the positive root applies.

**Make them match.** CCSS 6.NS.B.4, including a + b = g(m + n), which the card
asks for. The standard does not mention story problems; it limits LCM inputs
to 12, and so does the card. It is off when the notes show a teacher's method
(a teacher may use prime factorization or a ladder), and so is the tenths
squeeze of Square it up. Lestari & Nahdataeni 2022 (59 Indonesian 7th graders) report
students using the GCF method on LCM stories and the other way, with no count
of swaps and a table that disagrees with its own text. The card never says
"GCF" or "LCM" in the story: the learner builds the rows or the bags.

## 32. Leap ahead, Same-size pieces (Dec 28)

Two equation cards (`sf-eqreal.js`, kinds `leap`, `cut`). Notes:
`docs/daily-question-types/research_notes/Sequences and unlike fractions/`.
**No study of either card's shape was found.** Standards wording came through a
fetch tool in pieces: check it before quoting.

**Leap ahead.** CCSS HSF.BF.A.2, HSF.LE.A.2; 8.F.B.4 behind them. "Which term has
this value" is not named in any of them: it is our step. El Mouhayar & Jurdak 2015
(1232 students, grades 4-11, Lebanon; shares of coded answers, linear and
non-linear tasks together, NOT error rates): asked for step 9, 67% went on adding
one at a time; asked for step 100 (grades 4-8 only, 892 answers), 26% did, 32% went from the
start by jumps and 26% scaled up an earlier term. So the card asks for a far term, and the start is
never the change or twice it, or scaling and "one change for every term" would
come out right. No measured rate was found for the one-step-too-many slip; it is
named because the arithmetic makes it easy to spot.

**Same-size pieces.** CCSS 5.NF.A.1 and A.2, whose own example of an answer to
doubt is 2/5 + 1/2 = 3/7, because 3/7 is less than 1/2: that is why the guess
comes first. In US grades 6 and 8, adding and subtracting was right 80% of the
time with like denominators and 55% with unlike ones (cited second hand; see the
notes). Any common denominator is allowed by the standard, so the card takes any.
Bars: the IES guide recommends pictures (moderate evidence); one grade 3 study
found circles added nothing over symbols for LIKE denominators; no direct test of
bars for unlike denominators was found. Do not call the card proven.

## 33. Swap it in, Part of a part (Dec 29)

Two equation cards (`sf-eqreal.js`, kinds `swap`, `part`). Notes:
`docs/daily-question-types/research_notes/Substitution and fraction multiplication/`.
**No study of either card's shape was found.** Standards wording and some papers
came through a fetch tool: check before quoting.

**Swap it in.** CCSS 8.EE.C.8b-c, HSA.REI.C.6 (none of them names substitution; 8b
says "algebraically"). The IES algebra guide (2015) shows substitution where an
equation already says "x =", with the brackets kept. No count was found for lost
brackets, for stopping after one unknown or for checking in only one equation:
they are named because the arithmetic makes them easy to spot, so **do not call
them common**. Johari & Shahrill 2020 (30 Year 9 students, Brunei, topic not yet
taught, not linear pairs): 6 replaced the letter in only one of its two places.
A tap that added the brackets by itself would hide the step the card is for, so
the learner taps each thing, and then chooses the line.

**Part of a part.** CCSS 5.NF.B.4 (4b's rectangle), B.5 (compare the product with
a factor without multiplying: the guess), B.6. Siegler, Thompson & Schneider 2011
(48 US sixth and eighth graders): 34% of students kept a shared bottom number, and
equal bottoms were harder than unequal (38% v 54% in grade 6, 67% v 79% in grade
8; overall difference p < .10). So one of the two stories on a day has equal
bottoms. Siegler & Lortie-Forgues 2015 (59 US students): 31% right on whether a
product of two fractions below 1 beats the larger one, though 81% of their
products were right. That is why the guess is asked; no direct test of asking it
first was found. The IES fractions guide (2010) describes this picture; its
"moderate" rating does not rest on trials of it. No controlled study of area
models for fraction × fraction was found. In a tiny sample only 2 of 5 middle
school TEACHERS found "2/3 of the shaded part" in a finished drawing, so the card
cuts only the shaded part first and runs the cuts across afterwards.

## 34. Find the height, Pour it in (Dec 30)

Two equation cards (`sf-eqreal.js`, kinds `area`, `round`). Notes:
`docs/daily-question-types/research_notes/Area and round volume cards/`.
**No study of either card's shape was found**, and none tests identifying the
needed lengths, working backwards, or predicting before a pour for these topics.

**Find the height.** CCSS 6.G.A.1. Gutiérrez & Jaime 1999 (190 Spanish
preservice teachers, NOT school pupils, drawing altitudes): altitudes outside a
triangle or on a tilted base were the hard ones, and the usual wrong line was
the median. "Slant side used as the height" comes from a teacher handout citing
Van de Walle, not a study. Forgetting the half and using one base of a trapezoid
were seen only on unopened tutoring pages: **do not call them common**. So the
card includes heights outside the shape, offers the slanted edge as a tap, and
names each slip because the arithmetic makes it easy to spot.

**Pour it in.** CCSS 8.G.C.9. Illustrative Mathematics teacher pages name a
width used as the radius, r² for r³, and trouble with the third when working
backwards; a WAEC examiner report names slant height used as height. No rates
for any. IM 8.5.15 asks for a guess of how many cone-fills make the cylinder
before showing it (practice design, not a trial). Predicting first has weak
support (Brod 2021; one study of 25 children against example-making). Animation
beats a still picture a little on average (d or g about 0.23 to 0.37, three
meta-analyses, read second hand). So the guess is never marked, and it is asked
once a session for each solid: a second guess at a known fact is not a guess.

## 35. Same bill?, Unfold the powers (Dec 31)

Two equation cards (`sf-eqreal.js`, kinds `bill`, `unfold`). Notes:
`docs/daily-question-types/research_notes/Like terms and exponent laws/`.
**No study of either card's shape was found**, and no trial of number-checking,
factor write-outs or crossing out for these skills.

**Same bill?** CCSS 6.EE.A.3, 6.EE.A.4 (two expressions are equivalent when they
name the same number "regardless of which value is substituted"), 7.EE.A.1.
Küchemann 1978 (England, about 3,000 pupils; figures for mean age 14.3): "add 4 onto
3n" got 7n from 31%; "multiply n + 5 by 4" got n + 20 from 31% and the right
answer from 17%; 39% read 4c + 3b (prices) as "4 cakes and 3 buns". Joining unlike
terms ranges from under 10% (MacGregor & Stacey 1997) to 47-57% (Lesotho, 2022):
**never quote one rate**. One tested number can mislead (Küchemann again), and the
joined line is equal at exactly 1. So the dial starts at $1, one match is never
accepted, the wrong lines offered are those two, and the letter is always a price
or a width, never a thing. No rate was found for 3(x + 4) = 3x + 4 itself.

**Unfold the powers.** CCSS 8.EE.A.1. Ulusoy 2019 (165 Turkish eighth graders,
written answers): 24.8% right on 5^-2 × 5^4, 8.4% multiplied the exponents; 24.2%
right on 2^-4, with -16 from 23.6%. Every item there has a negative exponent, so
there is **no rate for 2^3 × 2^4 or a power of a power**. Weber 2002: 6 of 15
college students simplified b^x · b^y, none could say why a rule works. So the
factors come first, a wrong rule is tried on the learner's own small example, and
a negative power is a part of something real, not a pattern going down (a falling
pattern does not convince everyone: Rabin 2013, cited in Ulusoy, not opened).

## 36. Pass or fail?, Cut into triangles (Jan 1)

**Pass or fail?** CCSS 7.RP.A.3 names percent error in its examples list
(thecorestandards.org/Math/Content/7/RP/A/3). No study of percent error itself
was found. The closest read directly is Akpinar & Soybas 2025 (255 Turkish
seventh graders, IJSE 8(2)): percent items that turn on what the base is were
mostly missed (44.7% found the price before a 30% discount, many took a further
30% off; 22.4% right on a speed-up-then-reduce item). So the card asks which
number the error is measured against as its own tap. **No study tests this
card's shape.** Research notes:
`docs/daily-question-types/research_notes/Percent error and polygon angles/`.

**Cut into triangles.** England's KS3 curriculum requires deducing "the angle sum
in any polygon"; Texas lists interior and exterior angles of polygons in high
school geometry; the Common Core Grade 8 and high school congruence pages read
name triangle angle sums only, so do not call this a Common Core polygon
standard. Solving for the missing angle is ordinary equation work (7.G.B.5).
Oak National Academy's lesson advice (not research) lists crossing cut lines and
taking 180 x the number of triangles as slips. **No study with readable results
tests the one-corner cut**, and the card claims none.
