// "What changes" (ripple) and "Break the word" (wordparts): the validators,
// the queue, each card answered right and wrong, the keyboard, escaping,
// phone width, and the answers the rest of the app reads back.
// Prints "RIPWORDS OK" when everything holds.
const h = require('./harness');
const fx = require('./fixture');
let fails = 0;
const assert = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + m); };
const clone = (o) => JSON.parse(JSON.stringify(o));

const RIP = { type: 'ripple', question: 'What happens next?', change: 'All the foxes leave the meadow.',
  links: ['Foxes eat rabbits.', 'Rabbits eat clover.', 'Bees feed on clover flowers.'],
  items: [{ name: 'Rabbits', effect: 'up', because: 'Nothing is eating them now.' },
          { name: 'Clover', effect: 'down', because: 'More rabbits eat more of it.' },
          { name: 'Bees', effect: 'down', because: 'Less clover means fewer flowers to feed on.' }],
  explanation: 'A change travels along every link, not just the first one.', difficulty: 'medium' };
const WP = { type: 'wordparts', question: 'Break the word into its parts.', word: 'photosynthesis',
  parts: [{ text: 'photo', meaning: 'light' }, { text: 'synthesis', meaning: 'putting together' }],
  decoys: ['water', 'breaking apart'], sentence: 'Putting sugar together using light.',
  explanation: 'Plants use light to build sugar.', difficulty: 'medium' };

function planWith(qs) {
  const p = clone(fx.plan);
  p.id = 'rw' + Math.random();
  p.days[0].questions = p.days[0].questions.slice(0, 3).concat(clone(qs));
  p.days[0].allowedTypes = ['mcq', 'truefalse', 'fill', 'write', 'ripple', 'wordparts'];
  return p;
}
async function toCard(page, type) {
  const ok = await page.evaluate((t) => {
    const i = sessionCards.findIndex(c => c.type === t && !c.isPretest);
    if (i < 0) return false;
    cardIndex = i; showNextCard();
    return !!(window.currentCard && window.currentCard.type === t);
  }, type);
  await page.waitForTimeout(450);
  return ok;
}
const mock = async () => ({ json: { result: '{"type":"none"}' } });

(async () => {
  // 1. Validators and prompt shapes (sf-questions.js, in the page).
  {
    const env = await h.open({ plan: planWith([RIP, WP]), mock });
    const r = await env.page.evaluate(async ([R, W]) => {
      if (!window.SFQuestions) await new Promise((res) => { const s = document.createElement('script'); s.src = '/sf-questions.js'; s.onload = res; document.head.appendChild(s); });
      const Q = window.SFQuestions, run = (q) => { const d = { questions: [JSON.parse(JSON.stringify(q))] }; Q.sanitizeDayQuestions(d); return d.questions[0] || null; };
      const mod = (base, f) => { const q = JSON.parse(JSON.stringify(base)); f(q); return q; };
      return {
        schema: [Q.buildQuestionSchema(['ripple'], 'Medium'), Q.buildQuestionSchema(['wordparts'], 'Medium')],
        tally: Q.tallyFor(['ripple', 'wordparts']),
        good: [!!run(R), !!run(W)],
        words: (run(mod(R, q => { q.items[0].effect = 'Increases'; q.items[1].effect = 'falls'; q.items[2].effect = 'no change'; })) || {}).items,
        vague: (run(mod(R, q => { q.items[2].effect = 'it depends'; })) || {}).items,
        allSame: run(mod(R, q => { q.items.forEach(i => { i.effect = 'same'; }); })),
        allUp: run(mod(R, q => { q.items.forEach(i => { i.effect = 'up'; }); })),
        unlinked: (run(mod(R, q => { q.items.push({ name: 'Sea level', effect: 'up', because: 'Ice melts.' }); })) || {}).items,
        vagueName: (run(mod(R, q => { q.items.push({ name: 'Amount of ice', effect: 'down', because: 'It melts.' }); })) || {}).items,
        rootMeans: (run(mod(W, q => { q.decoys = ['trans means across', 'water']; })) || {}).decoys,
        plural: run(mod(W, q => { q.word = 'neurotransmitters'; q.parts = [{ text: 'neuro', meaning: 'nerve' }, { text: 'transmit', meaning: 'send across' }, { text: 'ters', meaning: 'things that do it' }]; })),
        noLinks: run(mod(R, q => { q.links = []; })),
        oneRow: run(mod(R, q => { q.items = q.items.slice(0, 1); })),
        selfRow: (run(mod(R, q => { q.change = 'Rabbits'; q.items.push({ name: 'Rabbits', effect: 'up' }); })) || null),
        hyph: (run(mod(W, q => { q.parts[0].text = 'Photo-'; })) || {}).parts,
        misspelt: run(mod(W, q => { q.parts[1].text = 'sinthesis'; })),
        extra: run(mod(W, q => { q.parts.push({ text: 'ing', meaning: 'doing' }); })),
        oneMeaning: run(mod(W, q => { q.parts[1].meaning = 'light'; })),
        selfMeaning: run(mod(W, q => { q.parts[0].meaning = 'photo'; })),
        decoyIsAnswer: run(mod(W, q => { q.decoys = ['light', 'Putting together']; })),
        twoWords: run(mod(W, q => { q.word = 'photo synthesis'; })),
        short: run(mod(W, q => { q.word = 'bio'; q.parts = [{ text: 'b', meaning: 'x' }, { text: 'io', meaning: 'y' }]; }))
      };
    }, [RIP, WP]);
    assert(/"type":"ripple".*"change".*"links".*"items".*"effect"/.test(r.schema[0]) && /"type":"wordparts".*"word".*"parts".*"decoys"/.test(r.schema[1]), 'both types have a JSON shape');
    assert(/What changes/.test(r.tally) && /Break the word/.test(r.tally), 'the quota line names them: ' + r.tally);
    assert(r.good[0] && r.good[1], 'good cards pass');
    assert(r.words && r.words.map(i => i.effect).join() === 'up,down,same', 'the model\'s words for a direction are read: ' + JSON.stringify(r.words));
    assert(r.vague && r.vague.length === 2, 'a row with no clear direction is dropped, the rest kept');
    assert(r.allSame === null && r.noLinks === null && r.oneRow === null && r.allUp === null, 'refused: nothing moves, everything moves the same way, no links shown, a single row');
    assert(r.unlinked && r.unlinked.length === 3 && r.vagueName && r.vagueName.length === 3, 'a row the links never name is dropped ("Amount of" does not count as naming it)');
    assert(r.rootMeans && r.rootMeans[0] === 'across' && r.plural === null, '"trans means across" keeps the meaning; a leftover plural ending is not a part');
    assert(!r.selfRow || !r.selfRow.items.some(i => i.name === 'Rabbits'), 'the changed thing itself is never a row');
    assert(r.hyph && r.hyph[0].text === 'photo', 'a hyphen on a part is dropped');
    assert(r.misspelt === null && r.extra === null, 'refused: parts that do not spell the word');
    assert(r.oneMeaning === null && r.selfMeaning === null, 'refused: two parts with one meaning, a meaning that is the part itself');
    assert(r.decoyIsAnswer === null, 'decoys that are real meanings are removed, and a card left with none is refused');
    assert(r.twoWords === null && r.short === null, 'refused: two words, a word too short');
    await env.browser.close();
  }

  // 2. The queue.
  {
    const env = await h.open({ plan: planWith([RIP, WP]), mock });
    const r = await env.page.evaluate(() => {
      const n = {}, pre = {};
      sessionCards.forEach(c => { if (!c.q) return; const o = c.isPretest ? pre : n; if (!c.isSpacedRepeat) o[c.q.type] = (o[c.q.type] || 0) + 1; });
      return { n, pre };
    });
    assert(r.n.ripple === 1 && r.n.wordparts === 1 && !r.pre.ripple && !r.pre.wordparts, 'each queued exactly once, never in the pre-test: ' + JSON.stringify(r));
    await env.browser.close();
  }

  // 3. What changes: right, then wrong.
  for (const right of [true, false]) {
    const env = await h.open({ plan: planWith([RIP]), mock, width: 375 });
    const page = env.page;
    assert(await toCard(page, 'ripple'), 'reached what changes');
    let s = await page.evaluate(() => ({ rows: document.querySelectorAll('.rip-row').length, off: document.getElementById('rip-check-btn').disabled,
      leak: /Nothing is eating|More rabbits eat/i.test(document.getElementById('session-card').innerText),
      links: document.querySelectorAll('.rip-links li').length, over: document.documentElement.scrollWidth > window.innerWidth }));
    assert(s.rows === 3 && s.off && !s.leak && s.links === 3 && !s.over, 'three rows, the links shown, Check waits, no reason shown yet, nothing overflows at 375');
    const picks = right ? ['up', 'down', 'down'] : ['up', 'down', 'same'];
    await page.click('#rip-0-' + picks[0]);
    await page.focus('#rip-1-' + picks[1]); await page.keyboard.press('Enter');
    await page.click('#rip-2-' + picks[2]);
    await page.evaluate(() => ripCheck());
    s = await page.evaluate(() => ({ fb: document.getElementById('feedback-box').className, good: document.querySelectorAll('.rip-row.is-good').length,
      why: Array.from(document.querySelectorAll('.rip-why')).filter(e => !e.hidden).map(e => e.innerText), c: correctCount, t: totalAnswered,
      ans: wrongItems.length ? wrongItems[wrongItems.length - 1].userAns : '', key: correctAnswerText(currentCard.q),
      next: document.getElementById('btn-next').disabled }));
    assert(right ? (/correct-fb/.test(s.fb) && s.good === 3 && s.c === 1) : (/wrong-fb/.test(s.fb) && s.good === 2 && s.c === 0), (right ? 'all right' : 'one wrong: a miss') + ' (' + s.good + ')');
    assert(s.t === 1 && !s.next && s.why.length === 3 && /fewer flowers/.test(s.why[2]), 'every row shows why after the check, Next opens');
    assert(right || (/Bees: same/.test(s.ans) && /Bees: down/.test(s.key)), 'answers read back as words: ' + s.ans + ' / ' + s.key);
    assert(env.errors.length === 0, 'ripple: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }

  // 4. Break the word: split right then meanings, and a wrong split.
  {
    const env = await h.open({ plan: planWith([WP]), mock, width: 320 });
    const page = env.page;
    assert(await toCard(page, 'wordparts'), 'reached break the word');
    let s = await page.evaluate(() => ({ gaps: document.querySelectorAll('.wp-gap').length, off: document.getElementById('wp-check-btn').disabled,
      leak: /putting together|light\b/i.test(document.getElementById('session-card').innerText),
      over: document.documentElement.scrollWidth > window.innerWidth, step2: document.getElementById('wp-step2').hidden,
      wide: document.getElementById('wp-word').scrollWidth <= document.getElementById('wp-word').clientWidth + 1 }));
    assert(s.gaps === 13 && s.off && !s.leak && s.step2 && !s.over && s.wide, 'one gap between each letter, Check waits, no meaning shown, the word fits at 320');
    await page.click('#wp-gap-3'); await page.click('#wp-gap-3');
    await page.focus('#wp-gap-5'); await page.keyboard.press('Enter');
    s = await page.evaluate(() => ({ cuts: Object.keys(_wpState.cuts).join(), alt: document.querySelectorAll('.wp-let.is-alt').length }));
    assert(s.cuts === '5' && s.alt === 9, 'a gap toggles by tap and by Enter; the second part turns blue (' + s.cuts + ', ' + s.alt + ')');
    await page.click('#wp-check-btn');
    s = await page.evaluate(() => ({ note: document.getElementById('wp-note').innerText, step2: document.getElementById('wp-step2').hidden,
      slots: document.querySelectorAll('.wp-slot').length, done: currentAnswered }));
    assert(/Right/.test(s.note) && !s.step2 && s.slots === 2 && !s.done, 'a right split opens the meanings, not graded yet');
    const chip = (t) => page.evaluate((x) => { const b = Array.from(document.querySelectorAll('.wp-chip')).find(e => e.innerText.trim() === x); b.click(); }, t);
    await chip('light'); await chip('putting together');
    await page.click('#wp-check-btn');
    s = await page.evaluate(() => ({ fb: document.getElementById('feedback-box').className, c: correctCount, t: totalAnswered,
      sen: document.getElementById('wp-sentence').innerText }));
    assert(/correct-fb/.test(s.fb) && s.c === 1 && s.t === 1 && /using light/.test(s.sen), 'right split and meanings: right, the whole meaning shown');
    assert(env.errors.length === 0, 'wordparts right: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  {
    const env = await h.open({ plan: planWith([WP]), mock });
    const page = env.page;
    await toCard(page, 'wordparts');
    await page.evaluate(() => { wpCut(4); wpCheck(); });
    let s = await page.evaluate(() => ({ note: document.getElementById('wp-note').innerText, cuts: Object.keys(_wpState.cuts).join() }));
    assert(/Not quite.*photo \+ synthesis/.test(s.note) && s.cuts === '5', 'a wrong split is corrected and the real parts are named');
    await page.evaluate(() => {
      const by = (x) => Array.from(document.querySelectorAll('.wp-chip')).findIndex(e => e.innerText.trim() === x);
      wpChip(by('light')); wpChip(by('putting together')); wpCheck();
    });
    s = await page.evaluate(() => ({ fb: document.getElementById('feedback-box').className, ans: wrongItems[wrongItems.length - 1].userAns, key: correctAnswerText(currentCard.q) }));
    assert(/wrong-fb/.test(s.fb), 'meanings right after a wrong split is still a miss');
    assert(/phot\|osynthesis/.test(s.ans) && /photo \+ synthesis/.test(s.key), 'the results screen has the split given and the key: ' + s.ans + ' / ' + s.key);
    await env.browser.close();
  }
  {
    const env = await h.open({ plan: planWith([WP]), mock });
    const page = env.page;
    await toCard(page, 'wordparts');
    await page.evaluate(() => { wpCut(5); wpCheck(); });
    const s = await page.evaluate(() => {
      const by = (x) => Array.from(document.querySelectorAll('.wp-chip')).findIndex(e => e.innerText.trim() === x);
      wpChip(by('water')); wpChip(by('putting together'));
      wpSlot(0); wpSlot(0); wpChip(by('breaking apart'));
      const before = _wpState.fill.slice();
      wpCheck();
      return { before, fb: document.getElementById('feedback-box').className, bad: document.querySelectorAll('.wp-slot.sel-wrong').length,
        fixed: document.getElementById('wp-slot-0').innerText };
    });
    assert(s.before[1] !== null && s.before[0] !== null, 'tapping a filled box twice empties it for a new pick');
    assert(/wrong-fb/.test(s.fb) && s.bad === 1 && /light/.test(s.fixed), 'a wrong meaning is marked and corrected in place');
    await env.browser.close();
  }

  // 5. Hostile text, broken cards, and the rest of the app.
  {
    const evil = '<img src=x onerror="window.__pwned=1">';
    const bad = [
      Object.assign(clone(RIP), { change: RIP.change + evil, links: RIP.links.map(l => l + evil), items: RIP.items.map(i => ({ name: i.name + evil, effect: i.effect, because: i.because + evil })) }),
      Object.assign(clone(WP), { sentence: evil, explanation: evil, decoys: [evil, 'water'], parts: WP.parts.map(p => ({ text: p.text, meaning: p.meaning + evil })) }),
      { type: 'ripple', question: 'Broken', change: 'x', items: [] },
      { type: 'wordparts', question: 'Broken two', word: 'abc', parts: [] }
    ];
    const env = await h.open({ plan: planWith(bad), mock });
    const page = env.page;
    const seen = await page.evaluate(() => {
      const out = [];
      for (let i = 0; i < 40; i++) {
        const c = window.currentCard;
        if (c && c.q && /ripple|wordparts/.test(c.type)) {
          out.push(c.type + ':' + c.q.question.slice(0, 6));
          if (c.type === 'ripple' && c.q.items.length) { c.q.items.forEach((x, r) => ripPick(r, 'up')); ripCheck(); }
          if (c.type === 'wordparts' && c.q.parts.length) { wpCut(5); wpCheck(); _wpState.fill.forEach((f, k) => wpChip(k)); wpCheck(); }
        }
        showNextCard();
      }
      return { out, pwned: !!window.__pwned, imgs: document.querySelectorAll('#session-card img').length };
    });
    assert(!seen.pwned && seen.imgs === 0, 'model markup is text on both cards');
    assert(!seen.out.some(x => /Broke/.test(x)) && seen.out.length >= 2, 'broken cards are skipped: ' + seen.out.join(', '));
    assert(env.errors.length === 0, 'hostile: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  {
    const env = await h.open({ plan: planWith([RIP, WP]), mock });
    const r = await env.page.evaluate((qs) => qs.map(q => {
      const mount = document.createElement('div'); document.body.appendChild(mount);
      let ok = false;
      try { ok = !!SFWhiteboard.render(mount, SFWhiteboard.fromWrongAnswer(q, day), function () {}); } catch (e) { ok = e.message; }
      mount.remove();
      const walk = sfPicWalkFor(q);
      return { feyn: feynmanConcept(q), ok, labels: walk ? walk.rows.map(x => x.label) : [], type: cardTypeFor(q) };
    }), [RIP, WP]);
    assert(r[0].type === 'ripple' && r[1].type === 'wordparts', 'cardTypeFor knows both');
    assert(/spreads/.test(r[0].feyn) && !/\b(up|down)\b/i.test(r[0].feyn) && /photosynthesis/.test(r[1].feyn) && !/light/.test(r[1].feyn), 'teach-it-back asks for the idea, never the answer: ' + r.map(x => x.feyn).join(' | '));
    assert(r.every(x => x.ok === true && x.labels.some(l => /answer/i.test(l))), 'both walkthroughs render and give the answer: ' + JSON.stringify(r.map(x => x.labels)));
    assert(env.errors.length === 0, 'helpers: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'RIPWORDS OK');
})();
