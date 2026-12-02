# Daily question types - run log

Branch `daily-question-types`. Nothing here is live until the owner says merge.

## Waiting to be merged: 4 types (`fairtest`, `twocases`, `ripple`, `wordparts`)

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
