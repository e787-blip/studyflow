// Find it on a phone, with a real touch: a thumb cannot hit a 6px vocal cord,
// so a tap on empty space within ~20px of a small part finds it, a tap on
// ANOTHER part only within ~10px, and a tap far away is still a miss.
// Every small part of all six pictures, at 360px wide with touch emulation.
// (Chrome's own touch adjustment can move the click ~9px, so the empty-space
// case is tested at 6-10px, well inside the 20px reach.)
const h = require('./harness');
const fx = require('./fixture');
let fails = 0;
const assert = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
const IDS = ['water', 'solar', 'hole', 'volcano', 'cell', 'neck'];

(async () => {
  fx.user.tier = 'pro';
  const { page, browser, errors } = await h.open({ touch: true, width: 360, height: 900, mock: async () => ({ json: { result: '{"type":"none"}' } }), settle: 1500 });
  await page.evaluate(() => { window.SFX_FAST = 1; });
  const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  assert(coarse, 'the test page reports a touch screen (pointer: coarse)');

  const tally = { nearEmpty: [0, 0], nearOther: [0, 0], farMiss: [0, 0], skipped: [] };
  for (const id of IDS) {
    const smalls = await page.evaluate(async id => { const p = await SFExplore.load(id); return p.small.slice(); }, id);
    for (const target of smalls) {
      // mount a one-question game
      await page.evaluate(({ id, target }) => new Promise(res => {
        const old = document.getElementById('tt-host'); if (old) old.remove();
        const host = document.createElement('div'); host.id = 'tt-host';
        host.style.cssText = 'position:fixed;left:0;top:0;width:344px;margin:8px;background:#fff;z-index:99999';
        document.body.appendChild(host);
        window.__res = null;
        SFExplore.load(id).then(pic => { SFExplore.find(host, pic, { parts: [target], only: true, count: 1, onDone: r => { window.__res = r; } }); res(); });
      }), { id, target });
      await page.waitForTimeout(80);
      // where is the target, what is empty, what is another part (screen px, 3px grid)
      const pts = await page.evaluate(target => {
        const host = document.getElementById('tt-host'); const svg = host.querySelector('svg'); const r = svg.getBoundingClientRect();
        const pa = (x, y) => { const e = document.elementFromPoint(x, y); const g = e && e.closest && e.closest('[data-part]'); return g && svg.contains(g) ? g.getAttribute('data-part') : null; };
        const T = [], cells = [];
        for (let y = r.top + 1; y < r.bottom; y += 3) for (let x = r.left + 1; x < r.right; x += 3) {
          const p = pa(x, y); if (p === target) T.push([x, y]); else cells.push([x, y, p]);
        }
        const dist = c => { let m = 1e9; for (const t of T) { const d = Math.hypot(t[0] - c[0], t[1] - c[1]); if (d < m) m = d; } return m; };
        const pick = (arr, lo, hi) => { const f = arr.map(c => [c, dist(c)]).filter(q => q[1] >= lo && q[1] <= hi); return f.length ? f[Math.floor(f.length / 2)][0] : null; };
        const empty = cells.filter(c => !c[2]), other = cells.filter(c => c[2]);
        return { n: T.length, nearEmpty: pick(empty, 6, 10), nearOther: pick(other, 2, 7), farOther: pick(other, 24, 1e9), farEmpty: pick(empty, 40, 1e9) };
      }, target);
      const tap = async (pt, label) => {
        if (!pt) return null;
        await page.evaluate(({ id, target }) => new Promise(res => {
          const old = document.getElementById('tt-host'); if (old) old.remove();
          const host = document.createElement('div'); host.id = 'tt-host';
          host.style.cssText = 'position:fixed;left:0;top:0;width:344px;margin:8px;background:#fff;z-index:99999';
          document.body.appendChild(host); window.__res = null;
          SFExplore.load(id).then(pic => { SFExplore.find(host, pic, { parts: [target], only: true, count: 1, onDone: r => { window.__res = r; } }); res(); });
        }), { id, target });
        await page.waitForTimeout(60);
        await page.touchscreen.tap(pt[0], pt[1]);
        await page.waitForTimeout(120);
        return page.evaluate(() => { const say = document.querySelector('#tt-host .sfx-say'); return window.__res && window.__res.first === 1 ? 'right' : (say && /Not quite/.test(say.textContent) ? 'miss' : 'other'); });
      };
      const a = await tap(pts.nearEmpty); const b = await tap(pts.nearOther); const c = await tap(pts.farOther || pts.farEmpty);
      if (a === null) tally.skipped.push(id + ':' + target + ' (no empty spot within 6-10px)'); else { tally.nearEmpty[1]++; if (a === 'right') tally.nearEmpty[0]++; else console.log('  near-empty miss: ' + id + ':' + target); }
      if (b !== null) { tally.nearOther[1]++; if (b === 'right') tally.nearOther[0]++; else console.log('  near-other miss: ' + id + ':' + target); }
      if (c !== null) { tally.farMiss[1]++; if (c === 'miss') tally.farMiss[0]++; else console.log('  far tap counted right: ' + id + ':' + target); }
    }
  }
  console.log(JSON.stringify(tally));
  assert(tally.nearEmpty[1] >= 15 && tally.nearEmpty[0] === tally.nearEmpty[1], 'a tap on empty space 6-10px from a small part finds it (' + tally.nearEmpty.join('/') + ')');
  assert(tally.nearOther[1] >= 15 && tally.nearOther[0] === tally.nearOther[1], 'a tap on a neighbouring part within 7px finds it (' + tally.nearOther.join('/') + ')');
  assert(tally.farMiss[1] >= 15 && tally.farMiss[0] === tally.farMiss[1], 'a tap 24px or more away is still a miss (' + tally.farMiss.join('/') + ')');
  assert(!errors.length, 'no page errors ' + errors.join(' | '));
  await browser.close();
  console.log(fails ? '\nFINDIT TOUCH FAILED' : '\nFINDIT TOUCH OK');
})();
