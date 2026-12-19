# Plan: redesign app.html (the "build my plan" page)

Version 2, 2026-12-13. **Built on branch app-redesign. Not on the live site yet.**
Pictures of the page today are in `tasks/app-redesign-shots/`.

This version is built on how good real products and services handle the same screens.
We borrow the **idea**, not the look. Our paper background, blue, logo and words stay ours.

## The real examples

| Example | How I checked it | Idea we borrow |
|---|---|---|
| [ChatGPT](https://chatgpt.com/) and [Perplexity](https://www.perplexity.ai/) | Looked at the screen | One question and one box. Attach and mic live inside the box. |
| [GOV.UK "check your answers"](https://design-system.service.gov.uk/patterns/check-answers/) | Looked at the screen | A plain list: what you said, with "Change" beside each line. No decoration. |
| [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages) | Read a summary | One question per screen, one column, Back at the top. |
| [Apple's rules for waiting](https://developer.apple.com/design/human-interface-guidelines/loading) | Read the rules | Say exactly what is happening. Show real content as soon as you have it. Keep it moving. |
| [Nielsen Norman Group on waiting](https://www.nngroup.com/articles/progress-indicators/) | Read part of the article | Over 10 seconds, tell people how long is left. |
| [Domino's pizza tracker](https://thehustle.co/originals/how-the-dominos-pizza-tracker-conquered-the-business-world) | Read summaries | Named stages that light up. It only helps if the stages are true. |
| [Study on showing the work](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.1110.1376) (Buell and Norton, 2011) | Read a summary | In travel and dating sites, people valued the result more when they saw the work being done. |

**What I did not see:** a real screen that fills in while AI builds something. I found a teardown
video of one (the Gamma slide maker), but it would not play past its ad. So the build screen below
is built from the written rules and the Domino's articles, not from a screen I watched.

I could not use Mobbin (a library of app screenshots). It needs a paid plan.

## Screen 1: add your lesson

**Today:** a drop area, two buttons, a divider, a notes box, a title box, then Continue.
Continue is off the screen on a laptop and covers the notes box on a phone.

**New:**

```
What are you studying?

+--------------------------------------------+
| Type or paste your notes, or drop a file   |
|                                            |
| [cells-slides.pdf x]                       |
| (file)  (camera)  (mic)         [Continue] |
+--------------------------------------------+
Lesson title: Cell division  (change)
In a class? Join with a code
```

- One box does everything: typing, pasting, dropping, photo, recording.
- Added files sit inside the box as small tags. You can still open one to check its words.
- The title is filled in for you as one small line, not a second big box.
- **What must not be lost:** while a file is being read, or if it fails, its tag grows into a full
  row under the box, with the reading bar (page by page for a scanned PDF), the fix, and
  Try again. "Check text" still opens the exact words.

## Screens 2 to 7: the questions
- Keep one question per screen.
- Take away the floating box and its shadow. The question sits on the paper, like the lesson page.
- Back arrow at top left, progress line beside it.

## Screen 8: check your answers
- Plain rows with "Change", like GOV.UK.
- Say "Not chosen" in words instead of a dash.

## The build screen, with the orange ball

```
Making your 5-day plan
About 3 minutes left

     Day 1: What a cell is        Ready
     Day 2: The cell cycle        Ready
 (o) Day 3: Mitosis               Writing the questions
     Day 4                        Waiting
     Day 5                        Waiting
```

- The **orange ball** sits beside the day being made. It gives a small hop now and then,
  and jumps down to the next day when one is finished.
- **Real titles appear** as each day is written, so you watch your plan fill in.
- **The words say the real step:** reading your notes, writing the lesson, writing the
  questions, saving. The code needs one small new signal when a lesson is written.
- **"About 3 minutes left"** is worked out from how long the finished days really took.
- The list goes downward, so it fits a phone. Long plans show the days near the current one
  and "8 more".
- A retry says "Trying day 3 again". A skipped day says "Skipped".
- Leaving the tab and coming back shows where things really are.
- "Reduce motion" on: the ball sits still and just moves down the list.
- Orange is for the ball only. I will note your choice in CLAUDE.md so it is not removed later.

This replaces the three ball choices from version 1. A list that goes downward works for
a 1-day plan and a 14-day plan.

## Smaller screens
- **Upgrade pop-up:** match our own Plans page. No purple, gradient or blur.
- **Errors and the tab-switch message:** same plain style, no amber.
- **Fonts:** DM Sans headings, no Instrument Serif. The logo stays.
- **Words:** short and plain, no long dashes, fewer small labels.

## Steps

| Step | What happens | Done when |
|---|---|---|
| 0 | Make a clean copy from the live code (your folder is 41 updates behind). Check the three other branches that change app.html: `daily-question-types`, `extra-method`, `quirky-ramanujan`. Run the tests and take "before" pictures. | Old failures are written down and no two chats are editing the same lines. |
| 1 | Build screen and orange ball. | Pretend 1, 7 and 14-day builds look right on phone and laptop. |
| 2 | First screen, the single box. | Every way of adding notes still works: type, paste, drop, photo, record, each file type. |
| 3 | Question screens and check-your-answers. | Keyboard, back button and saved drafts still work. |
| 4 | Pop-up, errors, fonts, words, small press and slide motion. | Slop counter is CLEAN and the button test passes. |
| 5 | Full tests, dark mode, 200% zoom, screen reader check. **You see it before it goes live.** | You say yes. |

Step 2 is the riskiest, because every way of adding notes runs through that screen.

## Design skills used
- **Used so far:** redesign-existing-projects, slop-check, apple-design, emil-design-eng
  ("ML design" sounded like Emil's design skill), animate, design-taste-frontend (wording
  rules only), brainstorming.
- **Later:** design:ux-copy (words), review-animations (motion), mobile-native, break-ui and
  design:accessibility-review (testing), morning-check (tests).

## Bigger ideas, only if you want them
These change how the app works, so they are not in the plan above.
- **Start day 1 while the other days are still being made.** Today you wait for all of them.
- **A "Stop" button** on the build screen.
- The same orange ball inside lessons (lesson.html), while questions or grading load.

## Change, Dec 17: the ball

The owner picked style 1 (a big bouncer, shaded) and asked for the site's own
palette. The ball is now the brand blue. It bounces on a shadow above the days, a
bar fills as days really finish, and the list of days with real titles stays below.
