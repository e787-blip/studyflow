# Daily question types - run log

Branch `daily-question-types`. Nothing here is live until the owner says merge.

## Waiting to be merged: 2 types (`fairtest`, `twocases`)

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
