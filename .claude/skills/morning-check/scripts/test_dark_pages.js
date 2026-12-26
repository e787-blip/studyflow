// The pages outside the app in dark mode (sf-dark.css): no small mark or link
// is left in its daytime colour. Contrast is measured on the real page.
const { chromium } = require('./pw');
const BASE = process.env.SF_BASE || 'http://localhost:8765/';
const MARKS = [
  ['terms.html', '.back-link', 'color'],
  ['privacy.html', '.back-link', 'color'],
  ['contact.html', '.faq-icon', 'color'],
  ['pricing.html', '.glass:not(.blue):not(.night) .feats li:not(.no) svg', 'stroke'],
  ['pricing.html', '.glass.night .feats li:not(.no) svg', 'stroke']
];
(async () => {
  let fails = 0;
  const browser = await chromium.launch();
  for (const dark of [true, false]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
    if (dark) await ctx.addInitScript(() => localStorage.setItem('studyflow_dark', '1'));
    const page = await ctx.newPage();
    for (const [file, sel, prop] of MARKS) {
      await page.goto(BASE + file, { waitUntil: 'load' });
      const k = await page.evaluate(({ sel, prop }) => {
        const el = document.querySelector(sel); if (!el) return 0;
        const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return m.length < 4 ? m.concat(1) : m; };
        const lum = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
        const stack = [];
        for (let n = el; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); stack.push(c); if (c[3] === 1) break; }
        let bg = [255, 255, 255];
        stack.reverse().forEach(c => { bg = bg.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); });
        const a = lum(rgb(getComputedStyle(el)[prop])), b = lum(bg);
        return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      }, { sel, prop });
      const ok = k >= 4.5; if (!ok) fails++;
      console.log((ok ? 'PASS ' : 'FAIL ') + (dark ? 'dark ' : 'light ') + file + ' ' + sel + ' ' + k.toFixed(1) + ':1');
    }
    await ctx.close();
  }
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'DARK PAGES OK');
})();
