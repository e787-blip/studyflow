// Words in the brand blue #4a7cf6 are 3.8:1 on white: too faint to read small.
// Small blue words use --blue-ink (5.5:1 by day, light blue at night). Two checks:
// no rule or inline style sets words to the brand blue outside dark mode, and
// each kind of blue word, on its own ground, reads at 4.5:1 or better.
const h = require('./harness');
const WORDS = [
  '<span class="lp-label">How it works</span>', '<div class="fc-card is-term"><span class="fc-kind">Key term</span></div>',
  '<div class="ld-row"><span class="ld-num">1</span></div>', '<div class="feedback-box info-fb show"><div class="feedback-label">Note</div></div>',
  '<span class="rc-n">1</span>', '<div class="rch-part">Part A</div>', '<span class="tcs-letter">A</span>', '<span class="ws-num">1</span>',
  '<div class="rip-change"><span class="rip-kick">Change</span></div>', '<div class="mx-panel"><span class="mx-q">?</span></div>', '<div class="swp-prompt"><span class="swp-carry">12</span></div>', '<span class="wp-let is-alt">t</span>', '<span class="fr-delta">+3</span>', '<span class="sp-name">Piece A</span>',
  '<span class="av-tile av-q">?</span>', '<span class="swp-target">Find</span>', '<span class="topic-step-tag">Today</span>', '<span class="term-word">Vein</span>',
  '<div class="footer-left"><span>2/3</span></div>', '<div class="tw-ex"><details><summary>Example</summary></details></div>', '<span class="meta-insight unsure-right">You knew it</span>',
];
(async () => {
  const fails = [];
  await Promise.all([false, true].map(async dark => {
    const { page, browser, errors } = await h.open({ width: 390, dark, mock: async () => ({ status: 500, json: { error: 'x' } }) });
    const tag = dark ? 'dark' : 'light';
    const r = await page.evaluate(words => {
      const faint = [];
      const scan = (rules) => Array.from(rules).forEach(x => {
        if (x.cssRules && x.cssRules.length) scan(x.cssRules);
        if (!x.style || /\.dark/.test(x.selectorText || '')) return;
        if (/^(var\(--blue\)|#4a7cf6|rgb\(74, 124, 246\))$/.test(x.style.color.trim())) faint.push(x.selectorText);
      });
      Array.from(document.styleSheets).forEach(s => { if (s.ownerNode.tagName === 'STYLE') scan(s.cssRules); });
      const px = c => { const m = c.match(/[\d.]+/g).map(Number); return m.length < 4 ? m.slice(0, 3).concat(1) : m; };
      const lum = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
      const box = document.createElement('div'); box.id = 'blue-words'; box.style.cssText = 'padding:16px;display:grid;gap:10px;justify-items:start';
      box.innerHTML = '<style>#blue-words *{transition:none!important;animation:none!important;opacity:1!important}</style>' + words.join('');
      const card = document.querySelector('.session-card') || document.body; card.prepend(box);
      const out = Array.from(box.children).slice(1).map((w, i) => {
        let e = w; while (e.firstElementChild) e = e.firstElementChild;
        const stack = []; for (let n = e; n; n = n.parentElement) stack.push(px(getComputedStyle(n).backgroundColor));
        let bg = [255, 255, 255]; stack.reverse().forEach(c => { bg = bg.map((v, k) => v * (1 - c[3]) + c[k] * c[3]); });
        const x = lum(px(getComputedStyle(e).color)), y = lum(bg);
        return { w: words[i].replace(/<[^>]*class="([^"]*)"[^>]*>/g, '.$1 ').replace(/<[^>]*>/g, ''), v: +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2) };
      });
      return { faint, out };
    }, WORDS);
    if (!dark) r.faint.forEach(s => fails.push('words in brand blue: ' + s));
    if (r.out.length !== WORDS.length) fails.push(tag + ': only ' + r.out.length + ' words drawn');
    r.out.forEach(x => { if (x.v < 4.5) fails.push(tag + ': ' + x.w + ' is only ' + x.v + ':1'); });
    console.log(tag, r.out.map(x => x.v).join(' '));
    await page.locator('#blue-words').screenshot({ path: 'blue_words_' + tag + '.png' });
    fails.push(...errors);
    await browser.close();
  }));
  // Inline styles written by the renderers.
  ['lesson.html', 'teacher.html'].forEach(f => {
    const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../../../' + f), 'utf8');
    src.split('\n').forEach((l, i) => { if (/style=\\?"[^"]*[;" ]color: ?(#4a7cf6|var\(--blue\))|style=\\?"color: ?(#4a7cf6|var\(--blue\))/.test(l)) fails.push('inline brand-blue words, ' + f + ' line ' + (i + 1)); });
  });
  console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'BLUE WORDS OK');
})();
