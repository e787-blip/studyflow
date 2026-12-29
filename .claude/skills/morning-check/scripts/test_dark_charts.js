// The words around a chart (its title, its source line, the Chart / Table
// switch, the table) are HTML inside a panel that goes dark in dark mode, so
// each must read there: 4.5:1. "Read the chart" and "See the numbers" both kept
// the daytime ink, and their titles vanished.
const h = require('./harness'); const fx = require('./fixture');
const CHART = { type: 'readchart', chart: { kind: 'line', title: 'Heart rate during a run', x: 'Minutes', y: 'Heart rate', data: 'example',
  points: [{ label: '0', value: 70 }, { label: '2', value: 110 }, { label: '4', value: 158 }, { label: '6', value: 120 }] },
  find: 'Tap the minute when the heart rate was highest.', findIndex: 2, question: 'Why does it rise?',
  options: ['Muscles need more oxygen', 'Blood thickens'], correctIndex: 0, explanation: 'x', difficulty: 'medium' };
const LUX = { title: 'Oxygen made at each light level', chart: 'line', takeaway: 'More light, more oxygen.', notice: 'It levels off.',
  cols: [{ name: 'Light', unit: 'lux' }, { name: 'O2 made', unit: 'mL/min' }],
  rows: [['1000', '0.8'], ['5000', '3.1'], ['10000', '5.9'], ['20000', '6.2']] };
const plan = JSON.parse(JSON.stringify(fx.plan));
plan.subjectType = 'science'; plan.days[0].data = LUX;
plan.days[0].questions = plan.days[0].questions.slice(0, 3).concat(CHART);
plan.days[0].allowedTypes = ['mcq', 'truefalse', 'fill', 'write', 'readchart'];
/* Contrast of every HTML word in a panel; the drawing itself is inverted by a filter. */
const words = (page, sel) => page.evaluate(sel => {
  const px = c => { const m = c.match(/[\d.]+/g).map(Number); return m.length < 4 ? m.slice(0, 3).concat(1) : m; };
  const lum = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const fig = document.querySelector(sel); if (!fig) return [];
  const dark = document.body.classList.contains('dark');
  return Array.from(fig.querySelectorAll('*')).filter(e => !e.closest('svg') && e.offsetWidth && Array.from(e.childNodes).some(n => n.nodeType === 3 && n.data.trim())).map(e => {
    const stack = []; for (let n = e; n; n = n.parentElement) stack.push(px(getComputedStyle(n).backgroundColor));
    /* the chosen half of the switch sits on the sliding thumb, a sibling */
    if (e.getAttribute('aria-selected') === 'true') stack.splice(1, 0, px(getComputedStyle(fig.querySelector('.sfd-thumb')).backgroundColor));
    let bg = dark ? [12, 15, 23] : [255, 255, 255]; stack.reverse().forEach(c => { bg = bg.map((v, k) => v * (1 - c[3]) + c[k] * c[3]); });
    const x = lum(px(getComputedStyle(e).color)), y = lum(bg);
    return { t: e.textContent.trim().slice(0, 30), v: +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2), bg: y };
  });
}, sel);
(async () => {
  const fails = [];
  await Promise.all([false, true].map(async dark => {
    const { page, browser, errors } = await h.open({ plan, dark, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
    const tag = dark ? 'dark' : 'light';
    const judge = (name, list, min) => {
      console.log(tag, name, list.map(x => x.v).join(' '));
      if (list.length < min) fails.push(tag + ' ' + name + ': only ' + list.length + ' words found');
      list.forEach(x => { if (x.v < 4.5) fails.push(tag + ' ' + name + ': "' + x.t + '" is only ' + x.v + ':1'); if (dark && x.bg > .2) fails.push(tag + ' ' + name + ': "' + x.t + '" sits on a light ground'); });
    };
    await page.evaluate(() => { cardIndex = sessionCards.findIndex(c => c.type === 'readchart'); showNextCard(); });
    await page.waitForTimeout(700); judge('read the chart', await words(page, '.rch-fig'), 2);
    await page.screenshot({ path: 'dark_charts_read_' + tag + '.png' });
    await page.evaluate(() => { cardIndex = sessionCards.findIndex(c => c.type === 'lesson'); showNextCard(); });
    await page.waitForTimeout(700);
    await page.evaluate(() => sfLessonJump(sfLesson.panes.findIndex(p => p.label === 'See the numbers')));
    await page.waitForTimeout(1500); judge('numbers, chart', await words(page, '.sfd-fig'), 3);
    await page.screenshot({ path: 'dark_charts_num_' + tag + '.png' });
    await page.click('.sfd-seg button[data-v="table"]');
    await page.waitForTimeout(800); judge('numbers, table', await words(page, '.sfd-fig'), 10);
    await page.screenshot({ path: 'dark_charts_table_' + tag + '.png' });
    fails.push(...errors);
    await browser.close();
  }));
  console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'DARK CHARTS OK');
})();
