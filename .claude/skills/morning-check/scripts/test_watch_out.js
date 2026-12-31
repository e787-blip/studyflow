// The lesson card printed each idea's wrong belief under "Watch out" with
// nothing saying it was wrong ("Watch out: All arteries carry oxygen-rich
// blood"). A mix-up is shown only where the true version stands beside it:
// the flashcards.
const h = require('./harness');
let fails = 0; const assert = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + m); };
(async () => {
  const env = await h.open({ modelArt: false, mock: () => ({ json: { result: '{"type":"none"}' } }) }); const p = env.page;
  const seen = await p.evaluate(async () => {
    cardIndex = sessionCards.findIndex(c => c.type === 'lesson'); showNextCard();
    await new Promise(r => setTimeout(r, 500));
    let t = '';
    for (let i = 0; i < sfLesson.panes.length; i++) { if (i) { sfLessonJump(i); await new Promise(r => setTimeout(r, 750)); } t += document.getElementById('session-card').textContent + '\n'; }
    return t;
  });
  assert(/A vessel carrying blood away from the heart/.test(seen), 'the ideas are still on the lesson card');
  assert(!/All arteries carry oxygen-rich blood/.test(seen) && !/Blood in veins is blue/.test(seen), 'no wrong belief is printed there as if it were true');
  assert(!/Watch out/.test(seen), 'and no "Watch out" label is left behind');
  const deck = await p.evaluate(async () => { showNextCard(); await new Promise(r => setTimeout(r, 400)); return document.getElementById('session-card').textContent; });
  assert(/A common mix-up/.test(deck) && /It is always red/.test(deck), 'the flashcard still shows the mix-up WITH what is true');
  assert(!env.errors.length, 'no page errors ' + env.errors.join('|'));
  await env.browser.close();
  console.log(fails ? fails + ' FAILED' : 'WATCH OUT OK');
})();
