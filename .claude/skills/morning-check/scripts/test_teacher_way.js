/* The teacher's own format as practice (Dec 2026). The model writes new problems
   laid out like the teacher's example; sf-teacherway.js keeps only the ones
   whose every blank it can prove. No page: Node or JSC. */
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..');
const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'sf-teacherway.js'), 'utf8'), box);
const W = box.window.SFWay;
let failed = 0;
const ok = (c, name) => { console.log((c ? 'PASS ' : 'FAIL ') + name); if (!c) failed++; };
const reply = (...p) => '```json\n' + JSON.stringify({ problems: p.map(lines => ({ lines })) }) + '\n```';
const method = (example, extra) => Object.assign({ topic: 'T', kind: 'solving', steps: ['one', 'two'], rules: [], example }, extra);
const kept = (m, ...p) => W.judge(reply(...p), m);

/* the line down the equals sign */
const LINE = method(['2x + 3 = 11', '    - 3   - 3', '2x = 8', '/2   /2', 'x = 4', 'Check: 2(4) + 3 = 11']);
const eq = ['3x + 5 = 20', '    - 5   - 5', '3x = 15', '/3   /3', 'x = 5', 'Check: 3(5) + 5 = 20'];
ok(kept(LINE, eq).length === 1, 'two-step work is kept');
ok(kept(LINE, ['3x - 5 = 10', '    + 5   + 5', '3x = 15', '/3   /3', 'x = 5', 'Check: 3(5) - 5 = 10']).length === 1, 'adding where the example subtracted');
ok(kept(LINE, eq.map(l => l === 'x = 5' ? 'x = 6' : l)).length === 0, 'wrong answer is dropped');
ok(kept(LINE, eq.map(l => l === '3x = 15' ? '3x = 14' : l)).length === 0, 'wrong middle line is dropped');
ok(kept(LINE, eq.map(l => l === '    - 5   - 5' ? '    - 4   - 4' : l)).length === 0, 'wrong operation line is dropped');
ok(kept(LINE, eq.map(l => l === '    - 5   - 5' ? '    - 5   - 4' : l)).length === 0, 'different on each side is dropped');
b = W.blanks(kept(LINE, eq)[0]);
ok(b.map(x => x.answer).join('|') === '- 5|- 5|15|3|3|5|5', 'equation blanks: ' + b.map(x => x.answer).join('|'));
ok(W.grade(b[0], '-5') && W.grade(b[0], '−5') && !W.grade(b[0], '5') && !W.grade(b[0], '+5'), 'the sign matters');

/* Given, Unknown, Equation, Substitute, Solve */
const GUESS = method(['G: m = 4 kg, a = 3 m/s^2', 'U: F = ?', 'E: F = m x a', 'S: F = 4 x 3', 'S: F = 12 N']);
const g = ['G: m = 7 kg, a = 2 m/s^2', 'U: F = ?', 'E: F = m x a', 'S: F = 7 x 2', 'S: F = 14 N'];
ok(kept(GUESS, g).length === 1, 'GUESS work is kept');
ok(kept(GUESS, g.map(l => l === 'S: F = 14 N' ? 'S: F = 15 N' : l)).length === 0, 'wrong product is dropped');
ok(kept(GUESS, g.map(l => l === 'S: F = 7 x 2' ? 'S: F = 2 x 7 x 1' : l)).length === 0, 'changed shape is dropped');
ok(kept(GUESS, g.map(l => l === 'S: F = 14 N' ? 'S: F = 14 kg' : l)).length === 0, 'changed unit is dropped');
ok(W.blanks(kept(GUESS, g)[0]).map(x => x.answer).join('|') === '7|2|14', 'GUESS blanks: the substitution and the answer');

/* the box method */
const BOX = method(['23 x 15', '        20     3', '  10   200    30', '   5   100    15', '200 + 30 + 100 + 15 = 345'], { kind: 'representing' });
const bx = ['34 x 12', '        30     4', '  10   300    40', '   2    60     8', '300 + 40 + 60 + 8 = 408'];
ok(kept(BOX, bx).length === 1, 'box method is kept');
ok(kept(BOX, bx.map(l => l.replace('300    40', '300    44'))).length === 0, 'a wrong box is dropped');
ok(kept(BOX, bx.map(l => l.replace('30     4', '30     5'))).length === 0, 'a wrong split is dropped');
ok(kept(BOX, bx.map(l => l.replace('= 408', '= 418'))).length === 0, 'a wrong sum is dropped');

/* nothing it can prove: nothing to grade */
ok(!W.eligible(method(['R - restate the question', 'A - answer it'], { kind: 'writing' })), 'writing formats are not graded');
ok(!W.eligible(method([])), 'no example, no problems');
ok(W.eligible(LINE) && W.eligible(BOX), 'checkable examples are eligible');
ok(!W.eligible(method(['The cell has a nucleus', 'It holds DNA'])), 'an example with nothing to check is not eligible');
ok(W.judge('sorry, no', LINE).length === 0 && W.judge('{"problems":"x"}', LINE).length === 0, 'bad replies give nothing');
ok(kept(LINE, ['<img src=x onerror=1> = 2'], ['x'.repeat(500)]).length === 0, 'markup and junk give nothing');
/* the real model sometimes talks, then writes the block a second time */
const chatty = reply(eq) + '\n\nWait, let me check {problem 8}.\n\n```json\n{"problems":[{"lines":';
ok(W.judge(chatty, LINE).length === 1, 'chatter and a half-written second block do not lose the first');

/* ── ionic bonding, from the owner's real notebook page (Dec 2026) ─────────
   Elements with dots between, valence electrons, charges, swapped subscripts,
   name, atom count, a box. These are three real readings of the photo by the
   app's own reader; they disagree about dots and small numbers. */
const READS = require('./fixtures_ionic_reads.json');
READS.forEach((text, i) => {
  const m = W.compound(text);
  ok(!!m && m.example.length === 6, 'reading ' + (i + 1) + ' of the photo is recognised: ' + (m && m.example.join(' | ')));
  ok(!!m && m.steps.length === 6 && /cannot bond/i.test(m.rules.join(' ')) && /box/i.test(m.rules.join(' ')), 'with the teacher\'s six steps, the box and the rule: ' + (m && m.rules.join(' / ')));
});
const C = W.compound(READS[0]);
ok(C && C.example.join('|') === 'Si ..... P|Si⁴    P⁵|Si⁴⁺    P³⁻|Si₃P₄|Silicon Phosphide|7 atoms', 'the example is worked out right, not copied from a misreading: ' + (C && C.example.join('|')));
ok(W.compound('Photosynthesis happens in chloroplasts. Solve 2x + 3 = 11.') === null, 'other notes are not ionic bonding');
ok(W.compound('Salt: Na . . . Cl is common.') === null, 'dots alone, with no formula or name, are not enough');
const bare = W.compound('Al . . . Te\nAl+3 .... Te-2\nAl2Te3\nAluminum Telluride');
ok(bare && bare.example.join('|') === 'Al ..... Te|Al³⁺    Te²⁻|Al₂Te₃|Aluminum Telluride' && bare.rules.length === 2 && /not shorten/i.test(bare.rules.join(' ')), 'only the steps the notes show: ' + (bare && bare.example.join('|')));

ok(C.rules.some(r => /Si\u2083P\u2084, not Si\u2084P\u2083/.test(r) && /never/i.test(r)), 'the notes list Si4P3 beside Si3P4: the method says which is right: ' + C.rules.join(' / '));
ok(bare.rules.some(r => /Al\u2082Te\u2083, not Al\u2083Te\u2082/.test(r)), 'whatever the pair');
const made = W.keep(W.generate(C), C);
const full = made.filter(p => p.lines.length > 2), quick = made.filter(p => p.lines.length === 2);
ok(full.length >= 15 && quick.length >= 6, 'the app writes its own problems, many of them: ' + full.length + ' + ' + quick.length);
ok(W.eligible(C), 'the teacher\'s way is eligible');
ok(made.length > 2 && made[0].lines.length > 2 && made[1].lines.length > 2 && made[2].lines.length === 2, 'two full ones, then a can-they-bond');
/* every one, checked against chemistry written out again here */
const V = { Li: 1, Na: 1, K: 1, Rb: 1, Be: 2, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Al: 3, Ga: 3, Si: 4, N: 5, P: 5, As: 5, O: 6, S: 6, Se: 6, Te: 6, F: 7, Cl: 7, Br: 7, I: 7 };
const q = v => v <= 4 ? v : 8 - v, plain = x => x.normalize('NFKD').replace(/−/g, '-');
const gcd = (a, b) => b ? gcd(b, a % b) : a;
ok(full.every(p => { const l = p.lines.map(plain), m = l[0].match(/^([A-Z][a-z]?) \.+ ([A-Z][a-z]?)$/); if (!m) return false;
  const x = m[1], y = m[2], a = q(V[x]), b = q(V[y]), n = k => k === 1 ? '' : String(k);
  return V[x] <= 4 && V[y] >= 5 && l[1].replace(/\s+/g, ' ') === x + V[x] + ' ' + y + V[y] &&
    l[2].replace(/\s+/g, ' ') === x + n(a) + '+ ' + y + n(b) + '-' && l[3] === x + n(b) + y + n(a) && / \w+ide$/.test(l[4]) && l[5] === (a + b) + ' atoms'; }), 'every formula, charge and atom count is right, never shortened');
ok(full.every(p => !/^(Si \.+ P|Al \.+ Te)$/.test(p.lines[0])), 'never the teacher\'s own pair');
ok(quick.every(p => { const m = p.lines[0].match(/^([A-Z][a-z]?) \.+ ([A-Z][a-z]?)$/); const same = (V[m[1]] <= 4) === (V[m[2]] <= 4);
  return p.lines[1] === (same ? 'Cannot bond' : 'Can bond'); }), 'can-they-bond answers are right');
ok(quick.some(p => p.lines[1] === 'Can bond') && quick.some(p => p.lines[1] === 'Cannot bond'), 'both answers happen');
ok(new Set(made.map(p => p.lines[0])).size === made.length, 'no pair twice');
ok(W.keep(W.generate(bare), bare).every(p => p.lines.length === 4), 'no valence, count or can-they-bond step when the notes have none');

const ex = { lines: ['Mg ..... N', 'Mg²    N⁵', 'Mg²⁺    N³⁻', 'Mg₃N₂', 'Magnesium Nitride', '5 atoms'] };
let bl = W.blanks(ex);
ok(bl.map(x => x.kind).join(',') === 'number,number,charge,charge,formula,name,number' && bl.filter(x => x.up).length === 4, 'blanks: ' + bl.map(x => x.kind).join(','));
ok(W.grade(bl[2], '2+') && W.grade(bl[2], '+2') && W.grade(bl[2], '⁺²') && !W.grade(bl[2], '2-') && !W.grade(bl[2], '2'), 'a charge written either way round, as the teacher does both');
ok(W.grade(bl[4], 'Mg3N2') && W.grade(bl[4], 'Mg₃N₂') && W.grade(bl[4], 'mg3 n2') && !W.grade(bl[4], 'Mg2N3'), 'formula');
ok(W.grade(bl[5], 'magnesium  nitride') && !W.grade(bl[5], 'magnesium nitrogen'), 'name');
ok(W.grade(W.blanks({ lines: ['Al ..... S', 'Al³⁺    S²⁻', 'Al₂S₃', 'Aluminum Sulfide'] })[3], 'Aluminium Sulphide'), 'British spellings count');
const shownC = W.parts(ex).map(l => l.map(s => s.blank != null ? '_' : s.text).join('')).join('\n');
ok(shownC === 'Mg ..... N\nMg_    N_\nMg_    N_\n_\n_\n_ atoms', 'the dots and symbols are given, in the teacher\'s order: ' + JSON.stringify(shownC));
ok(W.roles(ex).join(',') === 'pair,valence,charge,formula,name,count', 'each line knows what it is');
ok(W.blanks({ lines: ['Na ..... Mg', 'Cannot bond'] }).map(x => x.kind).join() === 'bond', 'can-they-bond is one choice');
ok(W.keep([{ lines: ex.lines.map(l => l.replace('Mg₃N₂', 'Mg₂N₃')) }], C).length === 0, 'a stored wrong formula is dropped');
/* Dec 4, the owner: the teacher does not shorten. Mg2O2 stays Mg2O2. */
ok(!!C && /not shorten/i.test(C.rules.join(' ')), 'the method says not to shorten, so the lesson writer hears it too');
ok(/NaCl/.test(C.rules.join(' ')) && /Never invent|only formulas that follow/i.test(C.rules.join(' ')), 'and says a charge of 1 gives no subscript, so the writer does not make up Na2Cl2: ' + C.rules.filter(r => /shorten/.test(r)).join(''));
const MGO = { lines: ['Mg ..... O', 'Mg\u00b2    O\u2076', 'Mg\u00b2\u207a    O\u00b2\u207b', 'Mg\u2082O\u2082', 'Magnesium Oxide', '4 atoms'] };
ok(W.keep([MGO], C).length === 1, 'Mg2O2 is a problem like any other');
ok(W.grade(W.blanks(MGO)[4], 'Mg2O2') && !W.grade(W.blanks(MGO)[4], 'MgO'), 'and its answer is the unshortened formula');
ok(W.keep([{ lines: MGO.lines.map(l => l.replace('Mg\u2082O\u2082', 'MgO').replace('4 atoms', '2 atoms')) }], C).length === 0, 'a stored shortened one is dropped');
ok(made.some(p => p.lines[3] === 'Ca\u2082S\u2082') || made.some(p => /^(\w+)\u2082\w+\u2082$|\u2083\w+\u2083$/.test(p.lines[3] || '')), 'pairs that share a number are asked too: ' + full.map(p => p.lines[3]).join(' '));
ok(W.keep([{ lines: ['Al ..... N', 'Al\u00b3    N\u2075', 'Al\u00b3\u207a    N\u00b3\u207b', 'Al\u2083N\u2083', 'Aluminum Nitride', '6 atoms'] }], C).length === 1, 'Al3N3 too');
ok(!made.some(p => /Si\u2082O|Si\u2081|Si .* O$/.test(p.lines[0] + ' ' + (p.lines[3] || ''))), 'silicon only with what the teacher showed it with');
/* ordinary chemistry words are not an instruction to shorten */
['Electrons fill the lowest energy level first.', 'Next unit: oxidation-reduction reactions.', 'Simple ions have one atom. Reducing agents lose electrons.'].forEach(extra => {
  const m = W.compound(READS[0] + '\n' + extra);
  ok(!!m && /not shorten/i.test(m.rules.join(' ')) && W.keep([MGO], m).length === 1, 'still not shortened beside "' + extra + '"');
});
['Reduce the formula.', 'Write the formula in lowest terms.', 'Use the simplest ratio.', 'Simplify the subscripts when you can.'].forEach(extra => {
  const m = W.compound(READS[0] + '\n' + extra);
  ok(!!m && !/not shorten/i.test(m.rules.join(' ')), 'shortening asked for: "' + extra + '"');
});
ok(/not shorten/i.test(W.compound(READS[0] + '\nDo not simplify the formula.').rules.join(' ')), '"do not simplify" keeps it');
/* a class that DOES shorten, as its own notes show, is never taught otherwise */
const SHORT = W.compound('Al . . . Te\nAl+3 Te-2\nAl2Te3\nAluminum Telluride\nAlways simplify the formula.');
ok(SHORT && !/not shorten/i.test(SHORT.rules.join(' ')) && W.keep([MGO], Object.assign({}, SHORT, { example: SHORT.example })).length === 0, 'notes that say simplify: no unshortened problems');
ok(SHORT && W.generate(SHORT).filter(p => p.lines.length > 2).every(p => !/^(Mg|Ca|Ba|Sr|Be) \.+ (O|S|Se|Te)$|^(Al|Ga) \.+ (N|P|As)$/.test(p.lines[0])), 'and none is written for them');
ok(W.compound('Mg . . . O\nMg2+ O2-\nMgO\nMagnesium Oxide') === null, 'notes showing MgO are not taught Mg2O2');

const pr = W.prompt(LINE, 'Algebra');
ok(pr.indexOf('2x + 3 = 11') > -1 && pr.indexOf('one') > -1 && /ONLY JSON/.test(pr), 'the prompt carries the example and steps');

console.log(failed ? failed + ' FAILED' : 'TEACHER WAY OK');
process.exit(failed ? 1 : 0);
