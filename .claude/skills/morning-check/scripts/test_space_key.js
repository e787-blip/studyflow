// The Space key in a lesson: after an answer it still means Next, even though
// the clicked answer keeps the focus, and on a focused button it presses it.
const h = require('./harness'), fx = require('./fixture');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
(async () => {
  const plan = JSON.parse(JSON.stringify(fx.plan));
  plan.days[0].questions = [
    ...[1, 2, 3, 4, 5].map(i => ({ type: 'mcq', question: 'Which part pumps blood, number ' + i + '?', options: ['Heart', 'Lung', 'Liver', 'Skin'], correctIndex: 0, explanation: 'The heart pumps.', difficulty: 'Easy' })),
    ...[1, 2, 3].map(i => ({ type: 'truefalse', question: 'Veins carry blood back to the heart, fact ' + i + '.', correct: true, answer: true, explanation: 'They do.', difficulty: 'Easy' }))];
  const { page, errors, browser } = await h.open({ plan, day: 0, width: 1000, height: 800, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
  const at = () => page.evaluate(() => [cardIndex, document.querySelector('#session-card').textContent.length, document.activeElement.tagName + '.' + document.activeElement.className]);
  for (const [name, sel] of [['multiple choice', '.q-option'], ['true or false', '.tf-btn']]) {
    const found = await page.evaluate(sel => { for (let i = 0; i < sessionCards.length; i++) { const c = sessionCards[i]; if (!c.q || c.isPretest) continue; cardIndex = i; showNextCard(); if (document.querySelector('#session-card ' + sel) && !document.querySelector('#session-card input')) return true; } return false; }, sel);
    ok(found, name + ': a card to try'); if (!found) continue;
    await page.waitForTimeout(400); await page.locator('#session-card ' + sel).first().click(); await page.waitForTimeout(500);
    const conf = page.locator('#session-card .conf-btn:visible'); if (await conf.count()) { await conf.first().click(); await page.waitForTimeout(400); }
    ok(await page.evaluate(() => currentAnswered), name + ': answered with a click');
    const before = await at(); await page.keyboard.press('Space'); await page.waitForTimeout(400); const after = await at();
    ok(after[0] === before[0] + 1, name + ': Space goes to the next card (focus was on ' + before[2] + ')');
  }
  // a focused button that is not an answer is pressed, not skipped past
  const i = await page.evaluate(() => { const i = sessionCards.findIndex(c => c.q && c.q.type === 'mcq' && !c.isPretest); cardIndex = i; showNextCard(); return i; });
  await page.waitForTimeout(400);
  if (await page.locator('#session-card .hint-btn').count()) { await page.focus('#session-card .hint-btn'); const b = await at(); await page.keyboard.press('Space'); await page.waitForTimeout(200); ok((await at())[0] === b[0] && await page.evaluate(() => { const x = document.getElementById('hint-box'); return !!x && getComputedStyle(x).display !== 'none'; }), 'Space on Show hint shows the hint'); }
  await page.locator('#session-card .q-option').first().focus(); await page.keyboard.press('Space'); await page.waitForTimeout(500);
  ok(await page.evaluate(() => currentAnswered || !!document.querySelector('#session-card .conf-btn') || !!document.querySelector('#session-card .q-option.selected, #session-card .q-option[aria-pressed="true"]')), 'Space on a focused answer picks it');
  ok(!errors.length, 'no page errors ' + errors.join('|'));
  await browser.close(); console.log(fails ? 'SPACE KEY FAILED' : 'SPACE KEY OK');
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
