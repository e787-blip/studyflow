// sf-bites.js on its own: no page, no model. The lessons in bites/*.json are
// real replies from the app's model, unedited (Dec 29).
const fs = require('fs'), path = require('path');
const repo = path.resolve(__dirname, '../../../..');
const B = require(path.join(repo, 'sf-bites.js'));
let fails = 0; const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'ok   ' : 'FAIL ') + m); };
const real = {}; fs.readdirSync(__dirname + '/bites').forEach(f => { real[f.replace('.json', '')] = JSON.parse(fs.readFileSync(__dirname + '/bites/' + f, 'utf8')); });
const copy = x => JSON.parse(JSON.stringify(x));

/* ── the order of every subject ── */
const app = fs.readFileSync(path.join(repo, 'app.html'), 'utf8');
const at = app.indexOf('var SUBTOPICS = {'); let depth = 0, end = at + 16;
for (let i = app.indexOf('{', at), q = ''; ; i++) { const ch = app[i]; if (q) { if (ch === '\\') i++; else if (ch === q) q = ''; } else if (ch === "'" || ch === '"') q = ch; else if (ch === '/' && app[i + 1] === '*') i = app.indexOf('*/', i) + 1; else if (ch === '{' || ch === '[') depth++; else if (ch === '}' || ch === ']') { depth--; if (!depth) { end = i + 1; break; } } }
const SUB = Function('return ' + app.slice(app.indexOf('{', at), end))();
const keys = []; Object.keys(SUB).forEach(f => SUB[f].forEach(x => keys.push(f + '/' + x.key)));
ok(keys.length >= 41 && keys.every(k => B.ROWS[k]), 'every premade subtopic has its own row (' + keys.length + ') ' + keys.filter(k => !B.ROWS[k]).join());
ok(Object.keys(B.ROWS).every(k => keys.includes(k)), 'and no row names a subtopic that does not exist ' + Object.keys(B.ROWS).filter(k => !keys.includes(k)).join());
ok(Object.values(B.ROWS).every(r => B.ORDERS[r[0]] && r[1] && r[2]), 'every row has a real order, a first look and a warning');
const want = { 'science/life': 'works', 'history/era': 'story', 'history/civics': 'idea', 'english/reading': 'reading', 'english/grammar': 'grammar', 'language/grammar': 'language', 'language/vocab': 'facts', 'cs/programming': 'method', 'practical/cooking': 'doing', 'general/study': 'doing' };
Object.keys(want).forEach(k => ok(B.orderFor({ family: k.split('/')[0], sub: k.split('/')[1] }) === want[k], k + ' -> ' + want[k]));
global.window = global; require(path.join(repo, 'sf-mathgen.js'));
const mg = fs.readFileSync(path.join(repo, 'sf-mathgen.js'), 'utf8'), fam = mg.slice(mg.indexOf('var TOPICS = ['), mg.indexOf('];', mg.indexOf('var TOPICS = ['))).match(/^ {4}\['\w+'/gm).map(x => x.match(/'(\w+)'/)[1]);
ok(fam.length > 14 && fam.every(f => B.MATH[f]), 'every maths family has a first look (' + fam.length + ') ' + fam.filter(f => !B.MATH[f]).join());
ok(B.orderFor({ family: 'math', topic: '' }) === 'method' && B.orderFor({ family: 'math', topic: 'fracadd' }) === 'method', 'maths is always a method, a family with no row included');
ok(B.planFor({ family: 'math', topic: 'fracadd', day: 1, days: 1 }).looks.includes('bars'), 'fractions may draw bars');
const made = (family, kind, more) => B.orderFor(Object.assign({ family, kind }, more));
ok(made('general', 'mechanism') === 'works' && made('science', 'facts') === 'facts' && made('history', 'facts') === 'story' && made('business', 'procedure', { material: ['calculation'] }) === 'method' && made('practical', 'procedure') === 'doing' && made('language', 'facts') === 'facts' && made('language', 'procedure') === 'language', 'a part made from the notes goes by its kind');
ok(made('general', 'mechanism', { like: 'economics/micro' }) === 'idea', 'unless it says what it is like');
ok(made('general', 'nonsense') === 'idea' && made('', '') === 'idea' && made('__proto__', 'constructor', { like: '__proto__' }) === 'idea', 'anything unknown is taught as an idea');

/* ── later days ── */
const pass = (family, day, days, partSeen) => B.passFor({ family, day, days, partSeen });
ok(pass('science', 3, 3, false) === '', '3 parts in 3 days: the last day teaches its part, nothing is skipped');
ok(pass('science', 3, 3, true) === 'final' && pass('science', 2, 2, true) === 'again', 'the last day pulls it together only in a plan of 3 days or more');
ok(pass('science', 3, 5, true) === 'again' && pass('science', 2, 5, false) === '', 'a part seen before is not taught from the start again');
ok(pass('math', 2, 4, true) === '' && pass('math', 4, 4, true) === 'final', 'a middle maths day is still a method day');

/* ── prompts ── */
const ctx = { family: 'science', sub: 'life', subject: 'Photosynthesis', notes: 'NOTES HERE', day: 2, days: 3, taught: { text: '- Day 1, Leaves', words: ['chloroplast'] } };
const P = B.prompt(ctx);
ok(P.length < 9000 && /THIS CALL WRITES THE LESSON ONLY/.test(P) && /"bites":\[/.test(P.slice(-600)) && !/"questions"/.test(P), 'the lesson prompt is short and ends with its shape (' + P.length + ')');
ok(/ALREADY TAUGHT[^]*Day 1, Leaves/.test(P) && /does not name/.test(P), 'day 2 is told what day 1 taught');
ok(!/ALREADY TAUGHT/.test(B.prompt(Object.assign({}, ctx, { day: 1, taught: { text: '', words: [] } }))), 'day 1 is not');
ok(/NEXT form/.test(B.prompt(Object.assign({}, ctx, { family: 'math' }))) && /WHICH METHOD FITS/.test(B.prompt(Object.assign({}, ctx, { family: 'math', day: 3, partSeen: true }))), 'a later maths day moves on, and its last day is about choosing');
ok(!/"added"/.test(B.lookPrompt(Object.assign({ topicOnly: true }, ctx), B.clean(real.photo))) && /"added"/.test(B.lookPrompt(ctx, B.clean(real.photo))), 'with no notes, nothing can be "not in the notes"');
Object.keys(B.ROWS).forEach(k => { const [f, x] = k.split('/'), t = B.prompt(Object.assign({}, ctx, { family: f, sub: x })); if (/undefined|\[object/.test(t)) ok(false, k + ' prints undefined in its prompt'); });

/* ── real lessons ── */
const F = (k, c) => { const L = B.clean(copy(real[k])); return Object.assign({ L }, B.faults(L, c)); };
let clean = 0; Object.keys(real).forEach(k => { const r = F(k, /twostep|fractions/.test(k) ? { family: 'math' } : {}); if (!r.hard.length && !r.mend.length) clean++; else if (!/atp|twins/.test(k)) ok(false, k + ' was stopped: ' + JSON.stringify(r.hard.concat(r.mend))); });
ok(clean === Object.keys(real).length - 2, 'the good real lessons pass untouched (' + clean + ')');
const atp = F('photo-atp'); ok(!atp.hard.length && atp.mend.some(x => /ATP/.test(x.why)) && atp.mend.some(x => /NADPH/.test(x.why)), 'unexplained ATP and NADPH are sent back');
ok(!B.faults(atp.L, { taught: { words: ['atp', 'nadph'] } }).mend.length, 'unless an earlier day taught them');
ok(F('loops-twins').hard.some(x => x.n === 4 && /same/.test(x.why)), 'two options the same is stopped');

/* ── what must never be shown ── */
const base = () => copy(real.twostep), hard = (mut, c) => { const L = base(); mut(L); const k = B.clean(L); return B.faults(k, c || { family: 'math' }).hard.map(x => x.why).join('|'); };
ok(!hard(() => {}), 'the two-step lesson itself is clean');
ok(/sum is wrong/.test(hard(L => { L.bites[1].say = 'We know 7 + 5 = 13 here.'; })), 'a false sum');
ok(!hard(L => { L.bites[1].say = 'So 2 + 4 + 6 = 12, and 3 × 4 = 12.'; }), 'a longer true sum is not a false one');
['9 / 20 = 45%', '20% x 50 = 10', '10 / 3 = 3.33', '7 / 2 = 3 remainder 1', '1/2 + 1/3 = 5/6', 'half of 4 + 6 = 8', '3/6 = 1/2', '2 + 3 = 5x', '$40 - $10 = $30', 'x - 4 = 3'].forEach(t => ok(!B.falseSums(t).length, 'not a false sum: ' + t));
['7 + 5 = 13', 'We get 6 x 7 = 41.', '$40 - $10 = $20', '8/20 = 45%'].forEach(t => ok(B.falseSums(t).length === 1, 'a false sum: ' + t));
ok(/does not follow/.test(hard(L => { L.bites[1].look = { is: 'lines', from: '3x + 5 = 20', move: 'take 5 away', to: '3x = 25' }; })), 'a next line with another answer');
ok(!hard(L => { L.bites[1].look = { is: 'lines', from: '3(x + 2) = 21', move: 'divide by 3', to: 'x + 2 = 7' }; }), 'brackets are read');
ok(/not one of the options/.test(hard(L => { L.bites[2].check.answer = 'zebra'; })), 'an answer that is no option');
ok(/exactly 3/.test(hard(L => { L.bites[2].check.options.push('x'); })), 'four options');
ok(/look/.test(hard(L => { L.bites[2].look = { is: 'video' }; })) && /look/.test(hard(L => { L.bites[2].look = { is: 'bars', bars: [{ parts: 0, filled: 2 }] }; })), 'something to look at that cannot be drawn');
ok(B.solve('2n − 4 = 10') === 7 && B.solve('0.5x + 1 = 3') === 4 && B.solve('x = 4') === 4 && B.solve('x^2 = 9') === null && B.solve('2x + 3y = 6') === null && B.solve('2x = 2x') === null && B.solve('hello = there') === null, 'the solver answers only what it can');
ok(B.clean({ title: 'x' }) === null && B.clean(null) === null && B.clean({ bites: 'no' }) === null, 'a reply with no bites is not a lesson in bites');
const bent = B.clean({ bites: [null, 3, { look: [], check: { options: 'x' } }, { word: 'a' }] }); ok(bent.bites.length === 4 && B.faults(bent, {}).hard.length > 6, 'broken bites are stopped, not crashed on');
let right = new Set(); for (let i = 0; i < 60; i++) { const L = B.clean(base()); right.add(L.bites[1].check.right); if (L.bites[1].check.options[L.bites[1].check.right] !== base().bites[1].check.answer) right.add('WRONG'); }
ok(right.size === 3 && !right.has('WRONG'), 'the right option moves around and stays right');
const mv = B.clean({ bites: [{ look: { is: 'scene', text: 'A plant uses its chloroplasts.' }, head: 'a', say: 'b', check: {} }, { look: { is: 'scene', text: 'Something else here.' }, head: 'c', say: 'd', word: { term: 'chloroplast', means: 'the green part' }, check: {} }] });
ok(mv.bites[0].word && mv.bites[0].word.term === 'chloroplast' && !mv.bites[1].word, 'a word used early is explained where it is first used');
ok(!B.clean(copy(real.photo), { taught: { words: real.photo.bites.filter(b => b.word && b.word.term).map(b => b.word.term.toLowerCase()) } }).bites.some(b => b.word), 'a word an earlier day taught is not "new" again');

/* ── the second look, the repair, and what is left ── */
const L5 = B.clean(copy(real.opportunity)), n5 = L5.bites.length;
ok(B.readLook('junk', L5).length === 0 && B.readLook(null, L5).length === 0 && B.readLook('{"problems":[{"n":99,"kind":"false"},{"n":1,"kind":"style"},{"n":2,"kind":"false","why":"no"}]}', L5).length === 1, 'only a real problem on a real bite is read from the second look');
const drop = B.settle(L5, [{ n: 2, why: '' }], 'idea'); ok(drop.bites.length === n5 - 1 && drop.recap.length && drop.recap.every(r => drop.bites.some(b => b.head === r)), 'an idea lesson leaves the bad bite out, and its recap names only what is left');
const T5 = B.clean(base()), cut = B.settle(T5, [{ n: 4, why: '' }], 'method'); ok(cut.bites.length === 3, 'a method ends before the bad step');
ok(B.settle(T5, [{ n: 3, why: '' }], 'method') === null, 'fewer than three left is no lesson');
ok(B.settle(T5, [{ n: 0, why: '' }], 'method').myth === null && B.settle(T5, [{ n: 2, why: '', mend: true }], 'method').bites.length === T5.bites.length, 'a false myth is dropped; an unexplained word never costs a bite');
ok(B.usable({ bites: cut.bites }).length === 3, 'and a lesson cut to three is still shown');
const good = copy(base().bites[1]); good.n = 2; good.head = 'Rewritten.'; const fx = B.applyFix(T5, { bites: [good, { n: 77 }, { n: 3 }] }); ok(fx.bites[1].head === 'Rewritten.' && fx.fixed.join() === '2' && fx.bites[2].head === T5.bites[2].head, 'a repair replaces only what it was asked for and could draw');

/* ── what the rest of the app reads ── */
const d = B.derive(Object.assign({ day: 1 }, B.clean(copy(real.photo))), 'works');
ok(d.content.length > 40 && d.keyTerms.length && d.keyTerms.every(k => k.term && k.definition) && d.concepts.length === d.keyTerms.length && d.steps.length === d.bites.length && d.misconceptions[0].believe === d.myth.think, 'the old fields are filled from the bites');
ok(B.taughtFrom([d]).words.includes(d.keyTerms[0].term.toLowerCase()) && B.taughtFrom([d, null, { title: 'Old', content: 'Old style day', keyTerms: ['heart'] }]).words.includes('heart'), 'what was taught is read from both kinds of day');
const m = Object.assign({}, T5); const line = B.linesOf(m)[0]; ok(B.clash(m, line.replace(/ /g, '')) && !B.clash(m, '99x + 98 = 97') && !B.clash(m, ''), 'a practice problem the lesson already worked is spotted: ' + line);
ok(B.context(d).includes(d.bites[0].check.ask) && /Do not ask them again/.test(B.context(d)) && B.context({}) === '', 'the questions call is told what was taught and asked');

/* ── drawing ── */
const st = (o) => Object.assign({ open: false, back: false, miss: [], done: false }, o), H = (b, s, o) => B.html(b, st(s), o || {});
const eq = B.clean(base()).bites.find(b => b.look.is === 'lines' && b.look.to);
ok(!H(eq).includes('>' + eq.look.to + '</p>') && !H(eq, { open: true }).includes('>' + eq.look.to + '</p>') && H(eq, { open: true, done: true }).includes('>' + eq.look.to + '</p>'), 'the next line stays covered until it is answered');
const ev = '"><img src=x onerror=alert(1)><script>', evil = { look: null, head: ev, say: ev, word: { term: ev, means: ev }, check: { ask: ev, options: [ev, ev + 1, ev + 2], right: 0, yes: ev, no: ev } };
const shapes = { scene: { text: ev }, pair: { left: { label: ev, text: ev }, right: { label: ev, text: ev } }, flow: { in: [ev], out: [ev] }, event: { date: ev, who: ev, did: ev }, lines: { from: ev, move: ev, to: ev }, bars: { bars: [{ label: ev, parts: 4, filled: 1 }] }, text: { text: ev + ev, marks: [ev] }, talk: { lines: [{ said: ev, means: ev }] }, table: { cols: [ev, ev], rows: [[ev, ev]] }, code: { code: [ev], prints: ev } };
ok(Object.keys(shapes).length === Object.keys(B.LOOKS).length, 'all ten shapes are tried');
Object.keys(shapes).forEach(k => { const b = B.usable({ bites: [1, 2, 3].map(() => Object.assign({}, evil, { look: Object.assign({ is: k }, shapes[k]) })) })[0]; const all = !b ? 'NONE' : [{}, { open: true }, { open: true, miss: [1] }, { open: true, done: true, miss: [1, 2] }].map(s => H(b, s, { lang: 'es"><i', before: [{ is: 'event', date: ev }], n: 1 })).join(''); ok(b && !/<img|<script|<i>(?!<\/i>)/.test(all), k + ': nothing the model writes becomes a tag'); });
ok(!/<img/.test(B.mythHtml({ think: ev, actually: ev, because: ev }) + B.wholeHtml([ev])), 'nor in the myth or the recap');
const sp = B.clean(copy(real.spanish)), tk = sp.bites.findIndex(b => b.look.is === 'talk'); ok(/lang="es"[^>]*>/.test(H(sp.bites[tk], {}, { lang: 'es', n: tk })) && /translate="no"/.test(H(sp.bites[tk], {}, { lang: 'es', n: tk })), 'the language being learned is never translated');
ok(!B.usable({}).length && !B.usable({ bites: [{}, null, 4] }).length && !B.usable({ bites: 'x' }).length, 'a damaged saved plan has no usable bites');
const used = B.taughtFrom([{ day: 1, title: 'T', keyTerms: [], bites: [{ head: 'a', look: { is: 'lines', from: '2x + 3 = 11', to: '2x = 8' } }, { head: 'b', look: { is: 'table', cols: ['Equation'], rows: [['3x - 4 = 11']] } }, { head: 'c', look: { is: 'scene', text: 'Written as: 5x + 1 = 21. He saw it was 3 = 3.' } }] }]).text;
ok(/2x \+ 3 = 11/.test(used) && /3x - 4 = 11/.test(used) && /5x \+ 1 = 21/.test(used), 'problems in lines, tables and stories all count as used: ' + used);

/* ── mistakes real lessons shipped with on Dec 31 ── */
const bad = JSON.parse(fs.readFileSync(__dirname + '/bites_bad/dec31.json', 'utf8'));
const hardOf = (d, c) => B.faults(d, c || {}).hard.map(x => x.n + ' ' + x.why);
ok(hardOf(bad.step).some(x => /^1 .*would give 22/.test(x)), '"4x - 5 = 27, subtract 5" -> 4x = 32 is a wrong step');
ok(hardOf(bad.step).length === 1, 'and the right steps in the same lesson are left alone ' + hardOf(bad.step).slice(1));
ok(hardOf(bad.debit).some(x => /^4 .*already shows/.test(x)), 'a step whose start already shows its result');
[['2x + 3 = 11', 'subtract 3 from both sides', '2x = 8', 0], ['x/2 = 4', 'multiply both sides by 2', 'x = 8', 0], ['3x = 15', 'divide each side by 3', 'x = 5', 0], ['3x = 15', 'divide both sides by 3', 'x = 12', 1], ['x = 4', 'put 4 back into the equation', '2(4) + 3 = 11', 0], ['2x + 1 = 7', 'subtract 1 from both sides', '2x + 1 - 1 = 7 - 1', 0], ['2x + 3 = 11', 'subtract 3 from both sides, then divide both sides by 2', 'x = 4', 0], ['2x/3 = 4', 'multiply both sides by 3/2', 'x = 6', 0], ['x - (-7) = 12', 'two minus signs make a plus', 'x + 7 = 12', 0], ['I was tired, I slept.', 'use a semicolon', 'I was tired; I slept.', 0], ['4x = 20', 'subtract 3 from both sides', '4x = 20', 1]].forEach(r => {
  const d = copy(bad.step); d.bites = [d.bites[1]]; d.bites[0].look = { is: 'lines', from: r[0], move: r[1], to: r[2] };
  ok((hardOf(d).length > 0) === !!r[3], r.slice(0, 3).join(' | ') + (r[3] ? ' is caught' : ' is fine') + ' ' + hardOf(d)); });
const again = B.faults(bad.spanish2, { taught: B.taughtFrom([bad.spanish1]) }).mend.map(x => x.n + ' ' + x.why);
ok(again.some(x => /^5 .*already asked/.test(x)), 'day 2 asking day 1\'s question is sent back');
ok(again.some(x => /^3 .*this table/.test(x)), 'day 2 showing day 1\'s table is sent back ' + again.length);
/* real replies with a bracket out of place: nothing is asked for again */
const Qs = {}; new Function('window', fs.readFileSync(path.join(repo, 'sf-questions.js'), 'utf8'))(Qs); const rj = Qs.SFQuestions.repairJSON;
const br = JSON.parse(fs.readFileSync(__dirname + '/bites_bad/brackets.json', 'utf8'));
Object.keys(br).forEach(k => { const n = (br[k].match(/"look"\s*:/g) || []).length, was = ((rj(br[k]) || {}).bites || []).length, g = B.gather(br[k], rj(br[k]), rj), L = B.clean(g);
  ok(was < n && L && L.bites.length === n && n >= 4 && L.title && L.title !== 'Study Session' && L.myth && L.recap.length >= 2 && L.bites.every(b => b.look && b.head && b.check.right > -1), k + ': all ' + n + ' steps kept (the page alone kept ' + was + ')'); });
const sound = copy(real.photo); ok(B.gather(JSON.stringify(sound), sound, rj) === sound, 'a sound reply is left exactly as it came');
ok(B.gather('no lesson here', null, rj) === null && B.gather('{"title":"x"', { title: 'x' }, rj).title === 'x', 'and with nothing to pick up, nothing changes');
const rp = B.gather(JSON.parse(fs.readFileSync(__dirname + '/bites_bad/repair.json', 'utf8')).reply, null, rj);
ok(rp && rp.bites.map(b => b.n).join() === '2,5' && /except in a few cases/.test(rp.myth.actually), 'a repair with a bracket out of place is still used, myth and all');
const rights = c => /CAREFUL: these rights/.test(B.prompt(Object.assign({ family: 'history', day: 1, days: 1 }, c)) + '') && /CAREFUL: these rights/.test(B.lookPrompt(c, { bites: [] }));
ok(rights({ subject: 'The First Amendment', notes: 'The First Amendment', topicOnly: true }) && !rights({ subject: 'The French Revolution', notes: 'The Estates met.' }) && !rights({ subject: 'Free speech', notes: 'Tinker: a student wore an armband at school.' }), 'a lesson on rights is warned about schools, writer and checker, unless the notes teach that case');
/* the triangle lesson draws its triangle */
new Function('window', fs.readFileSync(path.join(repo, 'sf-shapes.js'), 'utf8'))(global);
const tri = bad.triangle.bites, figs = tri.map((b, n) => /<svg/.test(H(b, {}, { subject: 'math', title: bad.triangle.title, n, before: tri.slice(0, n).map(x => x.look) })));
ok(figs.slice(1).every(Boolean), 'every step after the story draws the triangle ' + figs);
ok(!/20/.test((H(tri[4], {}, { subject: 'math', title: bad.triangle.title, before: tri.slice(0, 4).map(x => x.look) }).match(/<svg.*?<\/svg>/) || [''])[0].replace(/="[^"]*"/g, '')), 'and the drawing never says the area');
const only = copy(tri[1]); only.look = { is: 'scene', text: 'A new triangle has a base of 10 cm.' };
ok(!/<svg class="sf-shape/.test(H(only, {}, { subject: 'math', title: 'Triangles', before: tri.slice(0, 4).map(x => x.look) })), 'a new problem never borrows the old height');
const fa = { subject: 'The First Amendment', notes: 'The First Amendment', topicOnly: true, family: 'history' }, sc = copy(real.revolution); sc.bites = B.clean(sc).bites; sc.bites[0].say = 'Shops and schools can make their own rules.';
ok(B.faults(B.clean(copy(real.revolution)), fa).hard.every(x => !/school/.test(x.why)) && B.faults(sc, fa).hard.some(x => x.n === 1 && /school/.test(x.why)) && !B.faults(sc, { subject: 'The French Revolution', notes: 'x' }).hard.some(x => /school/.test(x.why)), 'on a rights lesson a step that names a school is sent back');
ok(!/<svg class="sf-shape/.test(H(tri[1], {}, { subject: 'history', title: 'The Bermuda Triangle' })), 'only on a maths day');
console.log(fails ? fails + ' FAILED' : 'BITES OK');
