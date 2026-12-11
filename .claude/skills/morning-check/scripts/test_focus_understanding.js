/* Understanding what is typed in the extra instructions box (Dec 2026). Node
   only: the readers' rules, not the model's judgement. */
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..');
const load = f => { const b = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), b); return b.window; };
const W = load('sf-teacherway.js').SFWay, R = load('sf-request.js').SFRequest;
let failed = 0;
const ok = (c, name) => { console.log((c ? 'PASS ' : 'FAIL ') + name); if (!c) failed++; };
const NOTES = 'Ionic compounds are made of positive and negative ions that attract each other.';
const typed = t => W.compound(NOTES, t);
const ex = m => m ? m.example.join(' | ') : '-';

/* ── the way students type ── */
let m = typed('al...te al+3 te-2 al2te3 aluminum telluride');
ok(m && m.example[0] === 'Al ..... Te' && m.example.indexOf('Al₂Te₃') > -1, 'all lowercase is understood: ' + ex(m));
m = typed('my teacher does criss cross: Mg2+ O2- so Mg2O2 magnesium oxide');
ok(m && m.example.indexOf('Mg₂O₂') > -1 && /not shorten/i.test(m.rules.join(' ')), 'charges, formula and name, no dots: ' + ex(m));
m = typed('for ionic bonds my teacher does the criss cross method. box the answer. dont shorten it');
ok(m && /box/i.test(m.rules.join(' ')) && /not shorten/i.test(m.rules.join(' ')) && W.generate(m).length >= 20, 'described in words only: ' + ex(m));
ok(m && m.layout === W.MADE && W.eligible(m), 'and its example is marked as ours, not the teacher\'s');
m = typed('ionic bonding: write the charges then swap the charges to get the formula');
ok(m && !/not shorten/i.test(m.rules.join(' ')) && W.generate(m).every(p => !/^(Mg|Ca|Ba|Sr|Be) \.+ (O|S|Se|Te)$/.test(p.lines[0])), 'no word about shortening: only pairs that need none: ' + ex(m));
['I need more word problems, and as I said... be careful', 'draw a line down the middle then divide',
 'my teacher does criss cross to solve proportions', 'i dont get the charges on the water cycle', 'be as good as i can... or so'].forEach(t => {
  ok(typed(t) === null, 'not chemistry: "' + t + '"');
});
ok(W.compound('Table salt: Na+ and Cl- make NaCl, sodium chloride.') === null && W.compound('Table salt: Na+ and Cl- make NaCl, sodium chloride.', '') === null, 'textbook notes alone still need the teacher\'s dots');
ok(typed('') === null, 'an empty box changes nothing');

/* ── the request reader ── */
const F = { request: '', subject: 'Biology', subjectType: 'science', types: ['mcq', 'truefalse', 'fill', 'write'], usualCounts: { mcq: 3, truefalse: 2, fill: 2, write: 1 } };
const long = 'My teacher wants every step shown on the test. '.repeat(12) + 'also no true or false please';
const f1 = Object.assign({}, F, { request: long });
ok(long.length > 550 && R.prompt(f1).indexOf('also no true or false please') > -1, 'the end of a long request is read too');
let e = R.judge(JSON.stringify({ asks: [{ words: 'no true or false please', about: 'question_kind', type: 'truefalse', direction: 'none' }], difficulty: 'same' }), f1);
ok(e && e.counts.truefalse === 0, 'and applied');
const f2 = Object.assign({}, F, { request: 'my teacher draws a line down the middle and boxes the answer' });
ok(/"method"/.test(R.prompt(f2)) && /misspell|spelling/i.test(R.prompt(f2)), 'the reader knows "how my teacher does it" and reads past spelling');
e = R.judge(JSON.stringify({ asks: [{ words: 'draws a line down the middle', about: 'method' }], difficulty: 'same' }), f2);
ok(e && !/can.t be changed/i.test(e.reply) && /your way/i.test(e.reply), 'a way of working is never "can\'t be changed": ' + (e && e.reply));
ok(e && /draws a line down the middle/.test(R.lines(e)), 'and the lesson writer is told it, in their words');
e = R.judge(JSON.stringify({ asks: [{ words: 'use a trampoline', about: 'method' }] }), f2);
ok(e && !/trampoline/.test(R.lines(e)), 'words they never typed are still ignored');

console.log(failed ? failed + ' FAILED' : 'FOCUS UNDERSTANDING OK');
process.exit(failed ? 1 : 0);
