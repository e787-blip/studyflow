// The two walkthrough links under a missed question: on a phone they stack close
// together with 44px targets; with room they sit side by side, spaced apart.
const h = require('./harness'); const fs = require('fs');
const VALVES = JSON.parse(fs.readFileSync(__dirname + '/valves.json', 'utf8'))[0].spec;
const FX = require('./bigday');
(async () => {
  const fails = [];
  for (const [w, dark] of [[390, false], [390, true], [500, false], [1280, false]]) {
    const { page, browser, errors } = await h.open({ plan: FX[0], width: w, dark, mock: async () => ({ delay: 150, json: { result: JSON.stringify(VALVES) } }) });
    await page.waitForTimeout(800);
  const wrong = async () => page.evaluate(() => {
    const o = Array.from(document.querySelectorAll('.q-option')).find(x => { const m = /answerMCQ\(this,(\d+),(\d+)/.exec(x.getAttribute('onclick') || ''); return m && m[1] !== m[2]; }); if (o) return o.click();
    const t = Array.from(document.querySelectorAll('.tf-btn')).find(x => { const n = /answerTF\(this,'(\w+)','(\w+)'/.exec(x.getAttribute('onclick') || ''); return n && n[1] !== n[2]; }); if (t) return t.click();
    const fi = document.getElementById('fill-input'); if (fi) { fi.value = 'zzzz'; const b = document.getElementById('fill-btn'); if (b) { b.click(); b.click(); } return; }
    const sels = document.querySelectorAll('#session-card select'); if (sels.length) { sels.forEach((s, i) => { s.selectedIndex = i === 0 ? 1 : s.options.length - 1; }); const b = Array.from(document.querySelectorAll('#session-card button')).find(x => /check/i.test(x.textContent)); if (b) b.click(); }
  });
  let found = false;
  for (let i = 0; i < 80 && !found; i++) {
    const info = await page.evaluate(() => { const c = window.currentCard; return { t: c && c.type, q: c && c.q && String(c.q.question || ''), pre: !!(c && c.isPretest) }; });
    const hit = !info.pre && info.q && info.q.toLowerCase().includes('veins');
    if (hit) { found = true; break; }
    if (info.q && !info.pre) { await wrong(); await page.waitForTimeout(300); }
    await page.evaluate(() => showNextCard()); await page.waitForTimeout(120);
  }
  if (!found) { fails.push(w + ': the veins question was not reached'); await browser.close(); continue; }
  await wrong(); await page.waitForTimeout(1200);
  const r = await page.evaluate(() => Array.from(document.querySelectorAll('#feedback-box .sfwb-explain')).map(b => { const x = b.getBoundingClientRect(); return { l: x.left, r: x.right, t: x.top, b: x.bottom, h: b.offsetHeight }; }));
  const tag = w + (dark ? ' dark' : '');
  console.log(tag, JSON.stringify(r));
  if (r.length !== 2) fails.push(tag + ': expected two walkthrough links, got ' + r.length);
  else {
    const [a, b] = r;
    if (a.h < 44 || b.h < 44) fails.push(tag + ': a link is under 44px tall');
    if (w <= 520) {
      if (b.t < a.b - 1) fails.push(tag + ': the second link is not on its own line');
      else if (b.t - a.b > 4) fails.push(tag + ': ' + Math.round(b.t - a.b) + 'px of empty space between the links');
      if (Math.abs(a.l - b.l) > 1) fails.push(tag + ': the links do not share a left edge');
    } else if (b.l - a.r < 16 || Math.abs(a.t - b.t) > 1) fails.push(tag + ': side by side links are not level and spaced');
  }
  // Readable words: 4.5:1 against every ground behind them, blended down.
  const ratio = await page.evaluate(() => {
    const px = c => { const m = c.match(/[\d.]+/g).map(Number); return m.length < 4 ? m.slice(0, 3).concat(1) : m; };
    const lum = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    return Array.from(document.querySelectorAll('#feedback-box .sfwb-explain')).map(b => {
      const stack = []; for (let e = b; e; e = e.parentElement) stack.push(px(getComputedStyle(e).backgroundColor));
      let bg = [255, 255, 255]; stack.reverse().forEach(c => { bg = bg.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); });
      const x = lum(px(getComputedStyle(b).color)), y = lum(bg); return +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2);
    });
  });
  console.log(tag, 'contrast', ratio.join(' '));
  ratio.forEach(v => { if (v < 4.5) fails.push(tag + ': a walkthrough link is only ' + v + ':1'); });
  await page.locator('#feedback-box').screenshot({ path: 'links_' + tag.replace(' ', '_') + '.png' });
  fails.push(...errors);
  await browser.close();
  }
  console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'WALK LINKS OK');
})();
