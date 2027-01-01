// "Find the height" (areas of triangles, parallelograms and trapezoids) and "Pour it in"
// (cones and spheres), sf-eqreal.js + lesson.html, Dec 30. Every key is worked out again
// here from the drawing's own numbers. SF_RULES=1 stops before the page; SF_ONLY=area|round
// and SF_SIZE=0|1|2|3 run parts.
const path = require('path'), root = path.join(__dirname, '../../../..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js')); require(path.join(root, 'sf-eqreal.js'));
const R = window.SFEqReal, K = R.kindsFor, M = window.SFMathGen;

let bad = [], shapes = {}, outside = 0;
for (let i = 0; i < 6000; i++) {
  const t = R.area && R.area('s' + i); if (!t) { bad.push('none ' + i); if (bad.length > 5) break; continue; }
  shapes[t.shape] = 1; if (t.off < 0) outside++;
  const sum = t.shape === 'trap' ? t.b + t.top : t.b, want = t.shape === 'para' ? t.b * t.h : sum * t.h / 2;
  if (t.answer !== want || want % 1) bad.push('area ' + i + ' ' + t.shape);
  // the slanted side really is that long
  if (Math.abs(t.off) * Math.abs(t.off) + t.h * t.h !== t.s * t.s) bad.push('slant ' + i);
  // a trapezoid's top must fit its picture: a second, slanted-out side of real length
  if (t.shape === 'trap' && (t.top >= t.b || t.off < 0)) bad.push('trap shape ' + i);
  if ([t.b, t.top, t.h].includes(t.s)) bad.push('two labels the same ' + i);
  // the usual slips never give the right number
  const slips = [t.shape === 'para' ? t.b * t.s : sum * t.s / 2, t.shape === 'para' ? want / 2 : sum * t.h, t.b * t.h / (t.shape === 'para' ? 2 : 1)];
  if (t.shape !== 'trap') slips.pop();
  if (slips.includes(want)) bad.push('slip is right ' + i + ' ' + t.shape);
  // backwards: a new area and base, find the height
  const k = t.later, ksum = t.shape === 'trap' ? k.b + k.top : k.b, kA = t.shape === 'para' ? k.b * k.h : ksum * k.h / 2;
  if (k.A !== kA || kA % 1 || k.h < 2) bad.push('later ' + i);
  if (!k.text.includes(String(k.A)) || new RegExp('\\b' + k.h + '\\b').test(k.text)) bad.push('later text ' + i + ' ' + k.text);
  if (new RegExp('\\b' + t.answer + '\\b').test(t.text)) bad.push('answer in the story ' + i);
  if (bad.length > 8) break;
}
ok(!bad.length, 'area: 6000 figures worked out again' + (bad.length ? ': ' + bad.slice(0, 4).join(' | ') : ''));
ok(shapes.tri && shapes.para && shapes.trap && outside > 200, 'area: all three shapes, and some heights outside the shape');

bad = []; let vs = {}, dia = 0;
for (let i = 0; i < 6000; i++) {
  const t = R.round && R.round('s' + i); if (!t) { bad.push('none ' + i); if (bad.length > 5) break; continue; }
  vs[t.v] = 1; if (t.givenD) dia++;
  const c = t.v === 'cone' ? t.r * t.r * t.h / 3 : 4 * t.r * t.r * t.r / 3;
  if (t.answer !== c || c % 1) bad.push('volume ' + i);
  if (t.v === 'sphere' && t.h !== 2 * t.r) bad.push('sphere can ' + i);
  if (t.later.total !== t.later.n * c || t.later.n < 4 || !t.later.text.includes(t.later.total + 'π')) bad.push('later ' + i);
  if (new RegExp('\\b' + t.later.n + ' (?:of|full)').test(t.later.text)) bad.push('count in the story ' + i);
  // slips never right
  const slips = t.v === 'cone' ? [3 * c, 4 * c, t.r * t.h / 3, t.sl ? t.r * t.r * t.sl / 3 : 0] : [c / 4, c * 8, 4 * t.r * t.r / 3, t.r * t.r * t.r];
  if (slips.includes(c)) bad.push('slip is right ' + i);
  if (t.sl && t.r * t.r + t.h * t.h !== t.sl * t.sl) bad.push('slant ' + i);
  if (!R.judgeRound(String(c), t).ok || !R.judgeRound(c + 'π', t).ok || !R.judgeRound((3.14 * c).toFixed(1), t).ok || R.judgeRound(String(3 * c), t).ok) bad.push('judge ' + i);
  if (bad.length > 8) break;
}
ok(!bad.length, 'round: 6000 solids worked out again' + (bad.length ? ': ' + bad.slice(0, 4).join(' | ') : ''));
ok(vs.cone && vs.sphere && dia > 1000, 'round: cones and spheres, many given by their width');

// ── which lessons get which card ──
const has = (t, k) => K(t).includes(k);
for (const t of ['Area of triangles', 'Area of trapezoids', 'Area of parallelograms', 'Area of triangles and parallelograms', 'Areas of Triangles, Parallelograms, and Trapezoids', 'Finding the area of a triangle', 'Triangle and trapezoid area']) ok(has(t, 'area') && M.topicFor(t) === 'areas', 'area card and areas filler: ' + t + ' (' + M.topicFor(t) + ' ' + K(t) + ')');
for (const t of ['Surface area of prisms', 'Area of composite figures', 'Area of similar triangles', 'Area of circles', 'Area and perimeter of rectangles', 'Pythagorean theorem', 'Right triangle trigonometry', 'Triangle angle sum', 'Area under a curve', 'Congruent triangles', 'Surface area of triangular prisms']) ok(!has(t, 'area') && M.topicFor(t) !== 'areas', 'no area card: ' + t + ' (' + K(t) + ')');
for (const t of ['Volume of cones and spheres', 'Volume of a cone', 'Volume of spheres', 'Volume of cylinders, cones and spheres', 'Volume of cones']) ok(has(t, 'round') && M.topicFor(t) === 'roundsolids' && !has(t, 'box'), 'cone card and round filler: ' + t + ' (' + M.topicFor(t) + ' ' + K(t) + ')');
for (const [title, kind, want] of [['Area of trapezoids', 'area', 'trap'], ['Area of triangles', 'area', 'tri'], ['Area of parallelograms', 'area', 'para'], ['Volume of a cone', 'round', 'cone'], ['Volume of spheres', 'round', 'sphere']]) for (let di = 0; di < 12; di++) {
  const d = Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = 4', answer: '4', _generated: i >= 8 } }));
  R.assign(d, { title, dayIndex: di }); const got = d.filter(x => x.q.realKind === kind).map(x => R.model(x.q));
  if (got.length !== 2 || got.some(t => (t.shape || t.v) !== want) || got[0].id === got[1].id) { ok(false, title + ' day ' + di + ': its own shape, two stories (' + got.map(t => t && (t.shape || t.v) + ' ' + t.id) + ')'); break; }
  if (di === 11) ok(true, title + ': only its own shape, two different stories, 12 days');
}
ok(has('Volume of cylinders, cones and spheres', 'cans'), 'the cylinder day keeps Two cans too');
for (const t of ['Surface area of cones and spheres', 'Volume of cylinders', 'Volume of rectangular prisms', 'Volume of pyramids', 'Conic sections', 'The sphere of influence', 'Cone cells and rod cells']) ok(!has(t, 'round') && M.topicFor(t) !== 'roundsolids', 'no cone card: ' + t + ' (' + K(t) + ')');
// wrong cards found on Dec 30
ok(!has('Triangle inequality', 'shade') && !has('The triangle inequality theorem', 'shade'), 'the triangle inequality is not a number-line inequality');
ok(!has('Probability with two dice', 'chance') && !has('Probability with two coins', 'chance'), 'two dice are not a one-event chance card');
ok(has('Solving inequalities', 'shade') && has('Probability of simple events', 'chance'), 'the real inequality and one-event days keep theirs');

// ── the filler equations of those days are about them, and right ──
for (const [key, re] of [['areas', /triangle|parallelogram|trapezoid/i], ['roundsolids', /cone|sphere|ball|cylinder/i]]) {
  const gens = M.equations(key) || [], wp = M.wordFor(key), say = M.promptFor(key);
  ok(/equation" field IS the problem/.test(say.rule), key + ': the model is told which field holds the problem');
  ok(gens.length >= 4 && wp.length >= 1 && wp.length < 5 && say && say.forms.length === 12, key + ': equations, a word problem and headers for the model');
  let off = [];
  for (const g of gens) for (let i = 0; i < 300; i++) {
    const c = g(); const n = (c.eq.match(/\d+/g) || []).map(Number);
    if (!re.test(c.eq)) off.push('off topic ' + c.eq);
    if (!c.ans || !c.why || !c.hint || c.q.length > 28) off.push('fields ' + c.eq);
    const v = parseFloat(c.ans); if (!(v > 0)) off.push('answer ' + c.eq + ' ' + c.ans);
    if (off.length > 5) break;
  }
  ok(!off.length, key + ': 300 of each generator on topic' + (off.length ? ': ' + off.slice(0, 3).join(' | ') : ''));
}

const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Area of trapezoids', 'area'], ['Volume of cones and spheres', 'round']]) for (const method of [false, true]) {
  const d = day(); R.assign(d, { title, dayIndex: 1, method }); const c = d.filter(x => x.q.realKind === kind);
  ok(c.length === 2 && c.every(x => !!x.q.realPlain === method && x.q.answer && !/undefined|NaN/.test(JSON.stringify(x.q))), title + (method ? ' with a method: still there' : '') + ': two (' + c.map(x => x.q.answer) + ')');
  if (method) ok(c.every(x => !(kind === 'area' ? /½|halve|half|×|multipl/i : /½|⅓|third|×|multipl|4\/3/i).test(x.q.hint + x.q.explanation)), title + ': with a method, no way of working in the hint or explanation: ' + c[0].q.explanation);
}
const DONE = () => { console.log(fails ? 'EQ AREA ROUND FAILED' : 'EQ AREA ROUND OK'); process.exit(fails ? 1 : 0); };
// ── each title's filler is about its own shapes, and every key is worked out again from the words ──
const solve = eq => {
  const n = (eq.replace(/\^2/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number), ask = /Height\?/.test(eq) ? 'h' : /Base\?/.test(eq) ? 'b' : /Radius\?/.test(eq) ? 'r' : '';
  if (/^Triangle/.test(eq)) return ask ? 2 * n[0] / n[1] : n[0] * n[1] / 2;
  if (/^Parallelogram/.test(eq)) return ask ? n[0] / n[1] : /slanted/.test(eq) ? n[0] * n[2] : n[0] * n[1];
  if (/^Trapezoid/.test(eq)) return ask === 'h' ? 2 * n[0] / (n[1] + n[2]) : ask === 'b' ? 2 * n[0] / n[2] - n[1] : (n[0] + n[1]) * n[2] / 2;
  if (/^Cone/.test(eq)) { if (ask) return 3 * n[0] / (n[1] * n[1]); const r = /across/.test(eq) ? n[0] / 2 : n[0]; return r * r * n[1] / 3; }
  if (/^Sphere/.test(eq)) { if (ask) return Math.cbrt(3 * n[0] / 4); const r = /across/.test(eq) ? n[0] / 2 : n[0]; return 4 * r * r * r / 3; }
  if (/^Cylinder/.test(eq)) return ask ? n[0] / (n[1] * n[1]) : n[0] * n[0] * n[1];
  return NaN;
};
for (const [title, fam, only, words] of [['Area of triangles', 'areas', /^Triangle/, /triangle/i], ['Area of trapezoids', 'areas', /^Trapezoid/, /trapezoid/i], ['Area of parallelograms', 'areas', /^Parallelogram/, /parallelogram/i], ['Areas of triangles and trapezoids', 'areas', /^(Triangle|Trapezoid)/, /triangle|trapezoid/i],
  ['Volume of cones', 'roundsolids', /^Cone/, /cone/i], ['Volume of spheres', 'roundsolids', /^Sphere/, /ball|sphere|scoop/i], ['Volume of cylinders, cones and spheres', 'roundsolids', /^(Cylinder|Cone|Sphere)/, /cone|ball|sphere|cylinder|can\b/i]]) {
  const gens = M.equations(fam, title), seen = {}; let off = [];
  for (const g of gens) for (let i = 0; i < 200; i++) { const c = g(); seen[c.eq.split(':')[0]] = 1; if (!only.test(c.eq)) off.push(c.eq); if (Math.abs(parseFloat(c.ans) - solve(c.eq)) > 1e-9) off.push('key ' + c.eq + ' ' + c.ans + ' != ' + solve(c.eq)); if (off.length > 3) break; }
  const wp = M.wordFor(fam, title); for (const w of wp) for (let i = 0; i < 100; i++) { const c = w(); if (!words.test(c.scenario)) off.push('story ' + c.scenario); if (String(c.steps[c.steps.length - 1].answer) !== c.answer) off.push('last step ' + c.scenario); if (off.length > 3) break; }
  const rule = M.promptFor(fam, title).rule, named = { Triangle: /triang/i, Trapezoid: /trapez/i, Parallelogram: /parallelogram/i, Cone: /cone/i, Sphere: /spher/i, Cylinder: /cylinder/i };
  for (const k in named) if (!only.test(k) && rule.includes('"' + k + ':')) off.push('the rule offers ' + k);
  ok(gens.length >= 2 && wp.length && !off.length, title + ': equations, word problem and rule on its own shapes (' + Object.keys(seen) + ')' + (off.length ? ': ' + off.slice(0, 2).join(' | ') : ''));
}
// every header offered for a title has a matching example in that title's rule
const EXAMPLE = { 'Find the volume': /radius \d+ cm(?:, height \d+ cm)?\. Leave π in/, 'Find the area': /(?:base|sides)[^"]*height \d+ (?:m|cm)"/, 'Find the height': /area [^"]*Height\?"|volume [^"]*Height\?"/, 'Find the radius': /volume [^"]*Radius\?"/, 'Find the base': /(?:Triangle|Parallelogram): area [^"]*Base\?"/, 'Find the missing side': /Trapezoid: area [^"]*one parallel side[^"]*Base\?"/ };
for (const [fam, title] of [['areas', 'Area of triangles'], ['areas', 'Area of trapezoids'], ['areas', 'Area of parallelograms'], ['areas', 'Areas of triangles and trapezoids'], ['roundsolids', 'Volume of spheres'], ['roundsolids', 'Volume of cones'], ['roundsolids', 'Volume of cylinders, cones and spheres']]) {
  const p = M.promptFor(fam, title), missing = [...new Set(p.forms.filter(f => !EXAMPLE[f] || !EXAMPLE[f].test(p.rule)))];
  ok(p.forms.length === 12 && !missing.length, title + ': 12 headers, each with an example (' + [...new Set(p.forms)] + ')' + (missing.length ? ' MISSING ' + missing : ''));
}
ok(!M.promptFor('roundsolids', 'Volume of spheres').forms.includes('Find the height'), 'a sphere day never asks for a height');
ok(M.equations('roundsolids', 'Volume of cylinders, cones and spheres').some(g => /^Cylinder/.test(g().eq)), 'a cylinder day has cylinders');
// ── stories fit their pictures ──
let silly = [];
for (let i = 0; i < 6000; i++) { const a = R.area('g' + i), c = R.round('g' + i); if (a.id === 'gable' && a.off < 0) silly.push('a leaning roof end'); if (['cup', 'icecream', 'mould'].includes(c.id) && c.h <= 2 * c.r) silly.push(c.id + ' wider than deep ' + 2 * c.r + 'x' + c.h); if (silly.length > 3) break; }
ok(!silly.length, 'no leaning roof end, no flat cup ' + silly.slice(0, 2));
// ── with a teacher's method the retry notes teach no route either ──
let taught = [];
for (let i = 0; i < 600; i++) {
  const a = R.area('h' + i), c = R.round('h' + i), ks = a.shape === 'trap' ? a.later.b + a.later.top : a.later.b;
  const notes = [a.b * a.s, a.answer / 2, a.answer * 2, 1].map(x => R.areaSlip('area', String(x), a, true)).concat([2 * a.later.h, a.later.A - ks, Math.round(a.later.A / ks * 100) / 100, 999].map(x => R.areaSlip('h', String(x), a, true)),
    [3 * c.answer, 4 * c.answer, 8 * c.answer, Math.round(c.r * c.h / 3 * 100) / 100, c.r * c.r * c.r, 4 * c.r * c.r, 1].map(x => R.roundSlip('v', String(x), c, true)), [R.roundSlip('count', '1', c, true)]);
  notes.forEach(n => { if (/×|÷|half of|halve|What times|third|multipli|by itself|three times|lots of|times 4|divided/i.test(n)) taught.push(n); });
}
ok(!taught.length, 'plain retry notes name no way of working ' + [...new Set(taught)].slice(0, 3));

if (process.env.SF_RULES) DONE();
const seedFor = (kind, pred) => { for (let i = 0; i < 6000; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
const one = async (title, kind, [width, height, dark, touch, reduced]) => {
  const h = require('./harness'), fx = require('./fixture'), shots = process.env.SF_SHOTS, code = width + (dark ? 'd' : reduced ? 'r' : ''), tag = code + ' ' + kind;
  const plan = JSON.parse(JSON.stringify(fx.plan)); plan.id = 'eqa' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math'; plan.days[0].title = title; plan.days[0].microTopic = '';
  plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
  const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
  const eq = await page.evaluate(() => sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest).map(c => c.q.realKind || '-'));
  ok(eq.filter(k => k === kind).length === 2, tag + ': two on the day (' + eq.length + ' equations)');
  const show = async (seed, plain) => { await page.evaluate(([k, seed, plain]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; sessionCards[i].q.realPlain = plain; cardIndex = i; showNextCard(); }, [kind, seed, !!plain]); await page.waitForTimeout(500); };
  const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(900); await page.screenshot({ path: shots + '/' + kind + '-' + code + '-' + n + '.png' }); } };
  const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
  const clear = sel => page.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1 && b.top >= 0; }, sel);
  const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
  const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(150); };
  const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  /* no label cut off by the picture's edge, and no two on top of each other */
  const labels = () => page.evaluate(() => { const svg = document.querySelector('.ah-svg'), s = svg.getBoundingClientRect(), T = [...svg.querySelectorAll('text')].map(e => e.getBoundingClientRect()), bad = [];
    T.forEach((a, i) => { if (a.left < s.left - 1 || a.right > s.right + 1) bad.push('off the picture ' + i); T.slice(i + 1).forEach(b => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) bad.push('overlap'); }); }); return bad.join(); });
  let t, b, st;
  if (kind === 'area') {
    const mark = k => page.click('#ah-in .em-op[data-k="' + k + '"]');
    for (const [name, pred] of [['tri', t => t.shape === 'tri' && t.off > 0], ['triout', t => t.shape === 'tri' && t.off < 0], ['para', t => t.shape === 'para' && t.off > 0], ['paraout', t => t.shape === 'para' && t.off < 0], ['trap', t => t.shape === 'trap']]) {
      await show(seedFor('area', pred)); const bad = await labels(); ok(!bad, tag + ' ' + name + ': labels clear (' + bad + ')'); await shot('0' + name);
    }
    /* every triangle with its height outside: the slanted edge's label touches no line and not the
       right-angle mark, and that edge is the line nearest to it (Dec 31: it sat on the mark) */
    const lost = await page.evaluate(() => {
      const box = document.createElement('div'), bad = [], seen = {}; box.style.cssText = 'position:absolute;left:0;top:0;width:320px'; document.body.appendChild(box);
      for (let i = 0; i < 3000; i++) {
        const t = SFEqReal.area('s' + i), id = [t.b, t.off, t.h, t.s, t.unit].join(); if (t.shape !== 'tri' || t.off > 0 || seen[id]) continue; seen[id] = 1;
        box.innerHTML = ahSvg(t, { b: t.b, h: t.h, slant: t.s });
        const T = [...box.querySelectorAll('text')].find(e => e.textContent === t.s + ' ' + t.unit).getBBox(), near = {};
        const L = T.x, R = T.x + T.width, U = T.y + 3, D = T.y + T.height - 3;
        const gap = el => { let m = 1e9; const n = el.getTotalLength(); for (let j = 0; j <= 200; j++) { const p = el.getPointAtLength(n * j / 200); m = Math.min(m, Math.hypot(Math.max(L - p.x, 0, p.x - R), Math.max(U - p.y, 0, p.y - D))); } return m; };
        const slant = gap(box.querySelector('[data-k="s"]')); near.dash = gap(box.querySelector('.ah-dash')); near.mark = gap(box.querySelector('.ah-sq')); near.ground = gap(box.querySelector('.ah-ext')); near.shape = gap(box.querySelector('.ah-shape'));
        if (slant < 2 || near.shape < 2 || slant > 12 || near.dash <= slant || near.mark <= slant || near.ground <= slant) bad.push(id + ' slant ' + slant.toFixed(1) + ' ' + JSON.stringify(near));
      }
      box.remove(); return { n: Object.keys(seen).length, bad };
    });
    ok(lost.n > 20 && !lost.bad.length, tag + ': the slanted edge label is beside its own edge on ' + lost.n + ' triangles' + (lost.bad.length ? ': ' + lost.bad.length + ' bad, ' + lost.bad.slice(0, 3).join(' | ') : ''));
    await show(seedFor('area', t => t.shape === 'trap')); t = await model(); b = await score();
    ok(await clear('#ah-go') && await wide() <= 1, tag + ': story, picture, lengths and Check above the footer'); await shot('1start');
    await page.click('#ah-go'); ok(/first/.test(await text('ah-note')), tag + ': nothing tapped');
    await mark('b'); await mark('s'); await page.click('#ah-go'); ok(/leans/.test(await text('ah-note')) && !(await score())[0], tag + ': the slanted edge is named: ' + await text('ah-note'));
    ok(await page.locator('.ah-hit.on').count() === 2, tag + ': what is tapped lights on the picture');
    await mark('s'); await mark('h'); await mark('top'); await page.click('#ah-go'); await page.waitForTimeout(200);
    ok(await page.locator('#ah-a').count() === 1 && await clear('#ah-num'), tag + ': then the area'); await shot('2area');
    await put('ah-a', (t.b + t.top) * t.h); ok(/twice|whole box/.test(await text('ah-note')), tag + ': no half is named: ' + await text('ah-note'));
    await put('ah-a', t.answer); await page.waitForTimeout(300); ok(!(await score())[0] && (await text('ah-q')).includes(String(t.later.A)), tag + ': then backwards');
    ok(!new RegExp('\\b' + t.later.h + '\\s*' + t.unit + '\\b').test(await page.evaluate(() => document.querySelector('.sp-card').textContent)), tag + ': the height asked for is not on the card'); await shot('3back');
    await put('ah-h', t.later.h); await page.waitForTimeout(300); st = await score();
    ok(st[0] && st[1] === b[1] + 1, tag + ': one slip each, fixed, scores'); await shot('4after');
    await show(seedFor('area', t => t.shape === 'para'), true); t = await model(); b = await score();
    await page.focus('#ah-in .em-op[data-k="b"]'); await page.keyboard.press('Enter'); await page.focus('#ah-in .em-op[data-k="h"]'); await page.keyboard.press('Space'); await page.focus('#ah-go'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    await page.keyboard.type(String(t.answer)); await page.keyboard.press('Enter'); await page.waitForTimeout(150); await page.keyboard.type(String(2 * t.later.h)); await page.keyboard.press('Enter'); await page.waitForTimeout(100); await put('ah-h', 1); await page.waitForTimeout(300);
    st = await score(); ok(st[0] && st[2] === b[2] + 1 && !/½|halve|×|÷/.test(await text('feedback-box')), tag + ': by keyboard, with a method: wrong twice is a miss, and no way of working is shown');
  } else {
    for (const [name, pred] of [['cone', t => t.v === 'cone' && t.givenD && t.id !== 'sand'], ['slant', t => t.sl > 0 && t.v === 'cone'], ['sand', t => t.id === 'sand'], ['ball', t => t.v === 'sphere']]) {
      await show(seedFor('round', pred)); const bad = await labels(); ok(!bad, tag + ' ' + name + ': labels clear (' + bad + ')'); await shot('0' + name);
    }
    await show(seedFor('round', t => t.v === 'cone' && t.givenD && t.sl === 0 && t.id === 'cup')); t = await model(); b = await score();
    ok(await clear('.po-opts') && await wide() <= 1, tag + ': story, picture and the guess above the footer'); await shot('1guess');
    ok(await page.evaluate(() => getComputedStyle(document.getElementById('po-liq')).opacity === '0'), tag + ': nothing is poured before the guess');
    await page.click('.po-opts .em-op:nth-child(2)'); await page.waitForTimeout(900);
    ok(/a third/.test(await text('po-note')) && /You said half/.test(await text('po-note')) && !(await score())[0] && await page.evaluate(() => getComputedStyle(document.getElementById('po-liq')).opacity === '1'), tag + ': the guess is not marked, and it pours a third'); await shot('2pour');
    ok(await page.evaluate(() => { const l = document.getElementById('po-liq').getBBox(), c = [...document.querySelectorAll('.ah-fig ellipse.ah-can')].pop().getBBox(); return Math.abs((l.y + l.height) - (c.y + c.height)) < .6 && Math.abs(l.width - c.width) < .6; }), tag + ': the poured blue reaches the round bottom of the can');
    await put('po-v', 3 * t.answer); ok(/whole can/.test(await text('po-note')), tag + ': no third is named: ' + await text('po-note'));
    await put('po-v', t.answer); await page.waitForTimeout(300); ok(!(await score())[0] && (await text('po-q')).includes(t.later.total + 'π') && await clear('#po-go'), tag + ': then how many'); await shot('3many');
    await put('po-n', t.later.n); await page.waitForTimeout(300); st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': scores'); await shot('4after');
    await show(seedFor('round', t => t.v === 'sphere' && t.givenD)); t = await model(); b = await score();
    await page.focus('.po-opts .em-op:nth-child(3)'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
    await page.keyboard.type(String(8 * t.answer)); await page.keyboard.press('Enter'); await page.waitForTimeout(150); ok(/radius is half/.test(await text('po-note')), tag + ': the width used as the radius is named');
    await put('po-v', (3.14 * t.answer).toFixed(2)); await page.waitForTimeout(150); await put('po-n', 1); await put('po-n', 1); await page.waitForTimeout(300);
    st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': 3.14 counts; the count wrong twice is a miss');
    await show(seedFor('round', t => t.v === 'cone'), true); t = await model(); b = await score(); await page.waitForTimeout(300); await shot('5plain');
    ok(await page.locator('#po-liq, .po-opts').count() === 0 && await page.locator('#po-v').count() === 1 && await clear('#po-go'), tag + ': with a method, no guess and no pour');
    await put('po-v', t.answer); await put('po-n', t.later.n); await page.waitForTimeout(300);
    st = await score(); ok(st[0] && st[1] === b[1] + 1 && !/third|⅓|×|÷/.test(await text('feedback-box')), tag + ': the plain card scores and teaches no way of working');
  }
  ok((await text('feedback-box')).length > 40 && await wide() <= 1, tag + ': explained, no sideways scroll');
  if (kind === 'round') {
    await show(seedFor('round', t => t.v === 'cone'));
    ok(await page.locator('.po-opts').count() === 0 && await page.locator('#po-v').count() === 1 && /As you saw/.test(await text('po-note')), tag + ': the guess is asked once, not every time');
  }
  /* a real model day (Dec 30): the story in "question", a bare formula in "equation" */
  const shown = await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = renderBigEquation({ type: 'bigequation', question: 'Find the volume of a cone with radius 2 cm and height 9 cm.', equation: 'V = (1/3)πr²h', answer: '12π' }); return d.textContent; });
  ok(shown.includes('radius 2 cm'), tag + ': a formula never hides the problem');
  const kept = await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = renderBigEquation({ type: 'bigequation', question: 'Find v when t = 4', equation: 'v = 3t + 2', answer: '14' }) + renderBigEquation({ type: 'bigequation', question: 'Find a if b = 3', equation: 'a = 2b + 1', answer: '7' }); return d.textContent.replace(/\s+/g, ''); });
  ok(kept.includes('3t+2') && kept.includes('2b+1'), tag + ': a real equation in v or a is kept (' + kept.slice(0, 80) + ')');
  const walk = await page.evaluate(k => { const q = { type: 'bigequation', question: k, equation: 'x', answer: '1', realKind: k, realSeed: 'x4' }, t = SFEqReal.model(q); q.explanation = k === 'area' ? SFEqReal.whyArea(t) : SFEqReal.whyRound(t); const s = SFWhiteboard.fromWrongAnswer(q, {}); return { type: s && s.type, text: JSON.stringify(s), right: correctAnswerText(q) }; }, kind);
  ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
  ok(!errors.length, tag + ': no page errors ' + errors.join('|')); await browser.close();
};
(async () => {
  const jobs = [];
  for (const [title, kind] of [['Area of trapezoids', 'area'], ['Volume of cones and spheres', 'round']]) { if (process.env.SF_ONLY && process.env.SF_ONLY !== kind) continue;
    for (const s of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) { const code = s[0] + (s[2] ? 'd' : s[4] ? 'r' : ''); if (!process.env.SF_SIZE || process.env.SF_SIZE === code) jobs.push([title, kind, s]); } }
  if (!jobs.length) ok(false, 'no size or kind matched: nothing was tested');
  for (let i = 0; i < jobs.length; i += 2) await Promise.all(jobs.slice(i, i + 2).map(j => one(...j).catch(e => ok(false, j[1] + ' ' + j[2][0] + ' ' + e.message.slice(0, 300)))));
  DONE();
})();
