# How StudyFlow should teach something new

`question-design.md` covers what to ASK. This covers what to SHOW AND SAY before
that, subject by subject. Written 2026-12-29, after a Korean-speaking adult used
the app through the translator and said the teaching part was confusing.

It is the research behind lessons in bites, which `sf-bites.js` writes and
checks (see "Lessons in bites" in `CLAUDE.md`).

## 1. What the lesson does today

Measured on four real lessons (photosynthesis, two-step equations, the American
Revolution, Spanish -ar verbs). They were written on 2026-12-29 by the app's own
prompt and model, for a learner who chose "Start me from zero" and "Not in school".

| What the learner meets | Why it confuses |
|---|---|
| On day 1, a three-question quiz before any teaching | It asks about things never taught. "Start me from zero" gets it too |
| A list of steps in untaught words, then "Explain Inverse operations" as a goal | The words are explained two pages later, or never |
| **The maths lesson explains two-step equations without showing one** until the last page (98.6°F) | The method is described, never done |
| Photosynthesis says "ATP and NADPH" with no meaning given, on the first page | The prompt asks for plain words; the shape of the lesson has no place to explain one |
| A leaf picture naming ten parts (cuticle, palisade mesophyll...). The text beside it uses none of the ten | Two lessons at once. The labels also stay in English under the translator |
| **"Watch out: Colonists objected because taxes were too high"** | That is the WRONG belief, printed as a fact. In the science lesson "Watch out" holds TRUE statements. Nothing tells the learner which is which |
| Three or four pages of reading with nothing to do | No way to find out you are lost until the practice starts |
| The first practice card can be "Explain it in your own words" on an empty box | The hardest task comes first |

The shape is the same for every subject: picture, prose, steps, ideas, real world.

## 2. What the research says, for any subject

How sure we are is marked. **Read** means the paper or page itself was read (some
long pages partly through an extracted summary). **Summary** means an abstract or a
search summary, so check the paper before quoting the number anywhere public.

| Finding | Evidence | What it means here |
|---|---|---|
| Teach a small amount, have the learner use it, then go on | Rosenshine 2012, **read**. The most effective maths teachers spent about 23 of 40 minutes explaining and working examples, the least effective 11 | One idea per screen, each with something to do |
| Aim for about 80% right while learning | Rosenshine 2012, **read** | Checks inside a lesson are easy on purpose. They are not the test |
| A quiz before the lesson helps only with the exact things it asks | St. Hilaire et al. 2024, **read**: g = 0.54 for what was asked, 0.04 for everything else, and about half the studies found no gain or a loss for the rest | Drop the general quiz. If a question comes first, it must be about the very next idea |
| Ask during the lesson, not only after | IES guide 1, **read**: quizzes to re-expose, Strong. Pre-questions, Minimal | A check after every idea |
| Join pictures to words, and concrete to abstract | IES guide 1, **read**: Moderate for both | The example comes first and stays on screen while it is explained |
| Point at the part that matters | Richter 2016, Alpizar 2020, summary: small to medium, larger for beginners | A picture shows only what this screen teaches |
| Say a wrong belief is wrong, then why | Refutation text, summary: g = 0.41, 44 comparisons | "Many people think… Actually…", never a bare wrong sentence |
| Beginners need every link spelled out. Experts do not | McNamara et al. 1996, summary (middle school, a text on heart disease) | Name the thing again; avoid "it" and "this". Let people who know the topic go faster |
| A few key words, taught deeply, inside the content | IES guide 19 (English learners), **read**: Strong for both | One school word a screen, meaning first, word second |
| Two examples side by side beat one | Alfieri et al. 2013, summary: d about 0.50, 57 experiments | A second, different-looking case, then one that only looks like it |
| Short, plain, literal sentences translate better | EU Translation Centre and controlled-language papers, summary. Mostly older translation systems | No idioms or wordplay in teaching text |

**Where the evidence is weak or disagrees.** Do not build a claim on these.

- *Struggle first, then teach* ("productive failure"): g = 0.36 overall, but it
  reverses for grades 2-5 (summary) and needs a teacher who builds on the attempts.
  Not used for beginners.
- *Asking for self-explanations inside worked examples*: helps in Bisra 2018
  (`question-design.md`), but in Barbieri 2023 adding the prompts made worked
  examples LESS effective. So checks ask for the next move, not for an essay.
- *Concrete, then pictures, then symbols*: some support in maths, mixed in science.
- *A gloss in the first language*: one small trial found no gain over English
  glosses. Translation is there for access. It is not a learning technique.
- *Fewer steps for older adults*: one study found a familiar comparison beat plain
  step-by-step instructions. A reason to start from something known.

## 3. The shape: a lesson in bites

Every screen does the same three things, in this order:

1. **Look.** One concrete thing: numbers, an event, a sentence, a case.
2. **Get it.** One or two short sentences about that thing. One new word at most.
3. **Try.** One easy question about it, answered with a tap. A miss gets a hint and a
   second go, then the answer.

Four to six bites, then the common wrong belief with its correction, then the lesson
again in three sentences. The practice questions follow as they do now.

What changes between subjects is the ORDER of the bites, and what "look" shows.

## 4. Seven orders, one for each kind of knowledge

| Kind | Order of the bites |
|---|---|
| **How something works** | something you can see happen → what goes in and out → one step per bite, each caused by the last → change one thing, what happens? |
| **A method** | one real problem → solve that same problem, one move per bite → check it → a new problem with only the last move missing |
| **A story with causes** | who wanted what → one event per bite and what it made the other side do → which cause mattered |
| **An idea that decides cases** | an everyday case, idea not named → name it by pointing at the case → a very different case → one that only looks like it → you decide |
| **Reading or looking closely** | a short text or work first → one move per bite, done aloud on that same text → a new text, your move |
| **Using a language** | a tiny real exchange with its meaning → two forms side by side → the pattern in one line → build one yourself |
| **Facts to remember** | the set and why it is grouped → two or three at a time, each tied to something known → name them without looking |

## 5. Every subject and subtopic

"Basis": **R** a source we read, **S** search summary, **J** our judgement (a
search found nothing that tests it). The subject source covers its rows unless a
row says otherwise.

### Maths
IES 26 (elementary intervention: systematic teaching, mathematical language,
representations, number lines and word problems all Strong), IES 20 (algebra: solved
problems Minimal, structure Minimal, choosing between strategies Moderate), IES 16
(problem solving: visual representations Strong): all **R**. Worked examples, Barbieri
2023, g = 0.48: **S**.

| Topic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Integers, order of operations | method | a number line, one jump at a time | reading left to right whatever the signs | R |
| Fractions, decimals, percent | method | a bar or number line cut into equal parts | treating top and bottom as two whole numbers | R |
| Ratios and proportions | method | two quantities growing together in a small table | adding instead of multiplying | R, S |
| Equations, inequalities, systems | method | one equation as two equal bars | undoing in the wrong order; doing one side only | R |
| Exponents, radicals | method | the long multiplication written out | multiplying base by power | J |
| Lines, functions | method | a small table beside its graph | graph seen as a picture, not pairs of numbers | R |
| Quadratics, factoring | method | a rectangle split into parts | losing the middle term | J |
| Geometry | method | the shape with only the needed lengths | using a formula without seeing what it counts | S |
| Data and probability | method | "8 out of 20 people", as 20 dots | percentages of different wholes | S (counts help; dots alone mixed) |
| Number theory | facts, then method | the numbers laid out as rows | mixing factors with multiples | J |
| Word problems | method | the story, then its type | grabbing every number and an operation word | R (Strong), S |

### Science
Ofsted science review, **R**: small steps with none skipped, everyday and particle
level linked out loud, models with their limits, teaching before practical work.

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Life | works | something visible (a plant in a dark cupboard) | names of parts before what they do | R |
| Physical | works | an everyday push, drop or mix | formula before the idea; atoms and beakers mixed up | R, S |
| Earth and space | works | a photo-like scene, then the slow process behind it | huge times and sizes | R |

### English
EEF secondary literacy, **S**; IES 22 (writing: model, practise, reflect, Strong) and
IES 29 (reading practices, Strong), **R**.

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Reading comprehension | reading | four sentences to read | told to "find the main idea", never shown how | R |
| Grammar and mechanics | language | two sentences, one that works | rule names without sentences. Isolated grammar -0.32, combining sentences +0.50 | S |
| Literary analysis | reading | one striking line | a list of device names | R |

### History
Ofsted history review, **R**: overview and depth together, stories to carry hard
material, abstract words met through repeated concrete examples. Stories are also
remembered better than plain explanation (Mar 2021, **S**).

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Civics and government | idea | one person's case or a rule being used | words like "representation" with no example | R |
| Social and economic | story | one family or worker, then the numbers | "the economy" doing things by itself | R |
| Events and eras | story | who wanted what | a list of dates with no because | R |

### Geography
Ofsted geography review, **R**: teach the parts before the whole, start from familiar
places, maps throughout, avoid a single story about a place.

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Physical | works | one real place that shows it | everyday meanings of technical words | R |
| Human | story | one city or family, on a map | one case taken as the whole country | R |
| Maps and regions | method | a small map of somewhere ordinary | symbols and scale at the same time | R |

### Psychology
A definition followed by several varied examples helps people recognise new cases
(Rawson 2015, **S**).

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Research methods | method | one study told as a story | variables named with no study to point at | S |
| Biological and cognitive | works | a thing your own mind just did | brain-part names first | S |
| Social and developmental | idea | a short scene | similar terms never compared | S |

### Economics
Class market experiments help beginners (Emerson & Taylor 2004, **S**). In one study
only 7.4% of students who had taken economics answered an opportunity-cost question
correctly (**S**), so the definition alone is not enough.

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Personal finance | idea | a decision with real amounts | advice with no decision attached. Teaching works best near a real decision | S |
| Macro | works | a shop, a wage, then the country | country-size words first | J |
| Micro | idea, then graph | a choice between two things | the graph before the behaviour it draws | S |

### Computer science
Ofsted computing review, **R**: idea, then unpack it with an example, then back to
the idea; label the parts of worked examples. PRIMM (predict, run, look into it,
change it, make one) beat a control group in 13 schools, **S**.

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Programming | method | three lines of code. What will it print? | writing before being able to read | R, S |
| Algorithms | method | a row of cards being sorted | code before the idea. Watching is not enough; predicting the next step is what helps | S |
| Theory and systems | works | one message or file making its trip | acronyms | R |

### Languages
Ofsted languages review, **R**: a brief explanation before practice, a few features at
a time, listening and reading before speaking and writing.

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Grammar and conjugation | language | two real sentences that differ in one ending | a full table on the first screen | R |
| Reading and conversation | language | a two-line exchange | every word looked up | R |
| Vocabulary | facts, in sentences | three words that belong together, in use | a list of twenty | R |

### Arts
Ofsted music and art reviews, **R**.

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Music theory | idea | the sound or keys, then the symbol | symbols with no sound (thin evidence) | R, S |
| Art and music history | reading | one work. What do you see? | dates and movements first (promising, mostly small studies) | S |
| Technique, design, craft | method | the finished step, then how | several techniques at once | R |
| The arts in general | reading | two works side by side | taste mistaken for analysis | R |

### Health
Always a study aid, never medical advice. Learning from cases beat lectures on theory
tests (**S**).

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Nutrition and fitness | idea | one real plate or label | rules without a plate | J |
| Body and care | works, then case | a patient sign, then what causes it | lists of signs with no cause | S |
| Wellbeing and prevention | idea | a short everyday scene | knowledge rises, habits mostly do not. Do not promise more | S |

### Business
Comparing two cases led to nearly three times the transfer of studying them apart
(Gentner et al. 2003, **S**).

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Accounting | method | one sale, and the two places it is written | debit and credit defined before a sale exists. Worked examples help beginners most | S |
| Marketing and management | idea | two shops that did it differently | frameworks as lists | S |
| Starting a business | idea | one tiny business in numbers | sales mistaken for profit | S |

### Law, philosophy, society
Ofsted RE review, **R**: words and facts before the text that needs them; broad first,
exceptions later.

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Law and justice | idea | a short case: who should win? | the rule before any case | J |
| Philosophy and ethics | idea | a dilemma | whose view is being described. (School philosophy trials: first promising, larger one no gain) | S |
| Society and culture | idea | one custom, from inside | one example taken as everyone | R |

### Practical skills
Show the step and point at what matters: beginners look at the wrong thing (**S**).

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Rules, signs, licence tests | idea | the situation from the driver's seat | the rule book order. (Training to spot hazards works; signs are untested) | S, J |
| Cooking and food | method | the step, and how it looks when right | times without signs of done | J |
| Trades and tools | method | the finished joint, then the first move | tool names first | S |

### Anything else, and study skills

| Subtopic | Kind | Look at first | Where people get lost | Basis |
|---|---|---|---|---|
| Study skills | method | the skill used on today's own notes | advice with no material. Teaching when and why helps in every subject (Donker 2014) | S |
| No match | from the notes map's `kind` | the most concrete thing in the notes | — | J |

## 6. Tried on the real model

One prompt, six topics (photosynthesis, two-step equations, American Revolution,
Spanish -ar verbs, opportunity cost, main idea), the app's own model, 2026-12-29.

- All six came back as valid JSON with 5 or 6 bites.
- 2,300 to 4,500 characters each. The same model's current lessons were 4,600 to
  5,900. So this is less to write, not more.
- The order of bites changed with the kind, as asked.

**What went wrong, and has to be guarded in code, not only asked for:**

| Seen | Guard |
|---|---|
| Economics: a hint said "2 hours × $30 = $30". The real sum is 2 × $15 | read every sum in the text and drop the bite if it is false |
| Spanish: "Estudiar is different from hablar. But you use the same endings: -o, -a, -amos" (muddled, two endings missing) | conjugation tables come from the notes, not prose |
| History: every "look" was a sentence that the "say" then repeated | "look" becomes structured (date, who, what), drawn by code |
| Science: "carbon dioxide" used before it was explained | a word check against the words taught so far |
| Right answers gathered in the middle | shuffle, as the question lint does |

## 7. Not doing

- **A different screen design for each subject.** Seven orders, one screen. Learners
  should not have to learn the app again.
- **Free typing inside the teaching.** It is slow on a phone and hard through a
  translator. It stays in the practice.
- **Learning styles** (visual, auditory...). Matching teaching to a style has no
  good support. Do not ask about it.
- **Pictures placed by the model.** Already rejected by the owner. "Look" is facts the
  model writes and code draws, or a real illustration.

## Sources

Read:
[Rosenshine 2012](https://www.aft.org/sites/default/files/Rosenshine.pdf) ·
[Prequestions meta-analysis](https://par.nsf.gov/servlets/purl/10511812) ·
IES guides [1](https://ies.ed.gov/ncee/wwc/PracticeGuide/1), [16](https://ies.ed.gov/ncee/wwc/PracticeGuide/16), [19](https://ies.ed.gov/ncee/wwc/PracticeGuide/19), [20](https://ies.ed.gov/ncee/wwc/PracticeGuide/20), [22](https://ies.ed.gov/ncee/wwc/PracticeGuide/22), [26](https://ies.ed.gov/ncee/wwc/PracticeGuide/26), [29](https://ies.ed.gov/ncee/wwc/PracticeGuide/29) ·
Ofsted reviews: [history](https://www.gov.uk/government/publications/research-review-series-history/research-review-series-history), [geography](https://www.gov.uk/government/publications/research-review-series-geography/research-review-series-geography), [science](https://www.gov.uk/government/publications/research-review-series-science/research-review-series-science), [languages](https://www.gov.uk/government/publications/curriculum-research-review-series-languages/curriculum-research-review-series-languages), [computing](https://www.gov.uk/government/publications/research-review-series-computing/research-review-series-computing), [music](https://www.gov.uk/government/publications/research-review-series-music/research-review-series-music), [religious education](https://www.gov.uk/government/publications/research-review-series-religious-education/research-review-series-religious-education), [art and design](https://www.gov.uk/government/publications/research-review-series-art-and-design/research-review-series-art-and-design)

Search summaries only:
[Worked examples, Barbieri 2023](https://doi.org/10.1007/s10648-023-09745-1) ·
[Productive failure, Sinha & Kapur 2021](https://journals.sagepub.com/doi/10.3102/00346543211019105) ·
[Refutation text](https://pmc.ncbi.nlm.nih.gov/articles/PMC8784251) ·
[Case comparison, Alfieri 2013](https://www.lrdc.pitt.edu/Schunn/papers/ContrastingCasesMeta-AlfieriEtAl2013.pdf) ·
[Signalling](https://link.springer.com/article/10.1007/s10339-020-01002-5) ·
[Text cohesion](https://escholarship.org/content/qt0tw744hb/qt0tw744hb.pdf) ·
[Writing for machine translation](https://cdt.europa.eu/es/node/54498) ·
[First-language glosses](https://ora.ox.ac.uk/objects/uuid:60434ee9-1bf0-42f7-b69c-ee249ccc6d93) ·
[Concreteness fading](https://link.springer.com/article/10.1007/s10648-020-09581-7) ·
[Older adults and app instructions](https://informahealthcare.com/doi/full/10.1080/10447318.2021.1976506) ·
[Stories vs exposition, Mar 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8219577) ·
[PRIMM, Sentance 2019](https://qmro.qmul.ac.uk/xmlui/handle/123456789/57800) ·
[Algorithm visualisation, Hundhausen 2002](https://www.academia.edu/15636659/A_Meta_Study_of_Algorithm_Visualization_Effectiveness) ·
[Examples for concepts, Rawson 2015](https://doi.org/10.1007/s10648-014-9273-3) ·
[Word problems by type](https://pmc.ncbi.nlm.nih.gov/articles/PMC7989819) ·
[Financial education, Kaiser & Menkhoff](https://documents1.worldbank.org/curated/en/144551502300810101/pdf/WPS8161.pdf) ·
[Opportunity cost](https://opus.lib.uts.edu.au/bitstream/10453/17209/1/2010006302OK.pdf) ·
[Accounting worked examples](https://research.usc.edu.au/esploro/outputs/journalArticle/Empirical-Evidence-on-the-Relative-Efficiency/99449531302621) ·
[Case-based learning in health](https://www.frontiersin.org/articles/10.3389/fmed.2025.1452051) ·
[Mental health literacy in schools](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9026781/) ·
[Hands-on cooking](https://pmc.ncbi.nlm.nih.gov/articles/PMC10260549) ·
[Hazard perception training](https://pmc.ncbi.nlm.nih.gov/articles/PMC4483194) ·
[Visual Thinking Strategies](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10375761/) ·
[Philosophy for Children, larger trial](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/philosophy-for-children-effectiveness-trial/) ·
[Strategy instruction, Donker 2014](https://doi.org/10.1016/j.edurev.2013.11.002) ·
[Counts instead of percentages](https://www.frontiersin.org/articles/10.3389/feduc.2020.00073/pdf) ·
[EEF maths guidance](https://dera.ioe.ac.uk/30457/1/KS2_KS3_Maths_Guidance_2017.pdf) ·
[EEF secondary science](https://dera.ioe.ac.uk/32322) ·
[EEF secondary literacy](https://dera.ioe.ac.uk/33777)
