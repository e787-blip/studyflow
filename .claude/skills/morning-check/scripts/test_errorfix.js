// A find-the-mistake card whose "mistake" is right (Dec 26). Two real Haiku
// maths days, and both marked a line that was correct. No page needed.
const path = require('path'), fs = require('fs');
global.window = global.window || {}; global.document = global.document || undefined;
const src = fs.readFileSync(path.join(__dirname, '../../../../sf-questions.js'), 'utf8');
(0, eval)(src);
const Q = global.window.SFQuestions || global.window;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
const card = (bad, fix, explanation) => ({ type: 'errorspot', question: 'Find the mistake:', steps: [{ text: 'Start here', hasError: false }, { text: bad, hasError: true }, { text: 'Then this', hasError: false }], fix, explanation: explanation || 'The step does the wrong thing.', hint: '', difficulty: 'Easy' });
const keeps = q => Q.lintQuestion(JSON.parse(JSON.stringify(q))) && Q.sanitizeDayQuestions({ title: 't', questions: [JSON.parse(JSON.stringify(q))] }).questions.length === 1;
// the two real ones, word for word
ok(!keeps(card('Simplify the fraction: sin A = 3/5.', undefined, 'The error is in step 3. The fraction 6/10 simplifies to 3/5, which is correct. Actually, there is no error-this solution is entirely correct.')), 'a card that says there is no error is dropped');
ok(!keeps(card('0.6 × 20 = 12, so 20% of 60 is 12', '60 × 20 ÷ 100 = 12')), 'a "wrong" line whose fix comes to the same number is dropped');
for (const [b, f] of [['So 0.6 × 20 = 12.', '60 × 20 / 100 = 12'], ['x = 4', 'Step 2: x = 4.'], ['25% of 80 = 20%', '25% of 80 = 20%.']]) ok(!keeps(card(b, f)), 'same line again is dropped: ' + b);
for (const [b, f] of [['2x = 14', '2x = 8'], ['2x + 3 = 10', '2x + 6 = 10'], ['5x = 12', '3x = 12'], ['2x + 6 = 10', '2x − 6 = 10'], ['if (x = 5)', 'if (x == 5)'], ['Divide both sides: x = 12 ÷ 3 = 4', 'Subtract 3: x = 12 − 3 = 9'], ['x = -3', 'x = 3'], ['x = −3', 'x = 3'], ['(x + 3)^2 = x^2 + 9', '(x + 3)^2 = x^2 + 6x + 9'], ['3 × 0.5 = 15', '3 × 0.5 = 1.5'], ['3.5x is the first term', '4.5x is the first term'], ['sin A = 6/8', 'sin A = 6/10'], ['while i <= n: i = i + 1', 'while i < n: i = i + 1'], ['Plants breathe in oxygen to make sugar', 'Plants take in carbon dioxide to make sugar'], ['15% of 60 = 15 × 60', '15% of 60 = 0.15 × 60']]) ok(keeps(card(b, f)), 'a real mistake stays: ' + b + ' -> ' + f);
ok(keeps(card('2x = 14', undefined)) && keeps(card('2x = 14', '')) && keeps(card('2x = 14', 'the wrong step, written right')), 'an older card, or one with no fix, is judged by its explanation only');
ok(keeps(card('2x = 14', '2x = 8', 'Step 1 is correct. Step 2 adds 3 when it should subtract.')), '"step 1 is correct" is not a confession');
for (const e of ['Steps 1 and 2 are completely correct. Step 3 forgets the 6.', 'There is no error in step 1. The mistake is in step 2: subtract, do not add.', 'There are no mistakes in the first two lines, but the third is wrong.']) ok(keeps(card('2x = 14', '2x = 8', e)), 'an ordinary explanation is not a confession: ' + e);
for (const e of ['Actually, there is no error here.', 'This solution is entirely correct.', 'On checking, there is no mistake.']) ok(!keeps(card('2x = 14', '2x = 8', e)), 'a confession is: ' + e);
/* Dec 28: one key with a lost or escaped quote threw a whole real lesson away. */
for (const [w, bad] of [['every quote in its object escaped', '{"title":"Adding fractions","steps":[{"step":"A","why":"one, two: three"},{\\"step\\":\\"B\\",\\"why\\":\\"c\\"}]}'], ['a lost quote', '{"title":"Adding fractions","steps":[{"step":"A","why":"one, two: three"},{step":"B","why":"c"}]}'], ['escaped quotes', '```json\n{"title":"Adding fractions","steps":[{"step":"A","why":"one, two: three"},{\\"step\\":"B","why":"c"}]}\n```']]) {
  const r = Q.repairJSON(bad); ok(r && r.steps && r.steps.length === 2 && r.steps[1].step === 'B' && r.steps[0].why === 'one, two: three', 'a key with ' + w + ' is mended, and the text around it is untouched');
}
/* Jan 1, seen from the real model: "12.5% or 12%" (an answer and its rounding)
   asked the learner for both. */
const pct = a => { const d = Q.sanitizeDayQuestions({ title: 't', questions: [{ type: 'bigequation', question: 'Percent error', equation: 'Measured 35 cm, true 40 cm.', answer: a }] }); return d.questions[0] && d.questions[0].answer; };
ok(pct('12.5% or 12%') === '12.5%' && pct('3.8% or 4%') === '3.8%' && pct('4% or 3.8%') === '3.8%', 'a percent and its rounding becomes one answer (' + pct('12.5% or 12%') + ', ' + pct('4% or 3.8%') + ')');
ok(pct('20% or 25%') === '20% or 25%' && pct('x = 3 or x = -3') === 'x = 3 or x = -3', 'two different answers are left alone');
ok(Q.sanitizeDayQuestions({ title: 't', questions: [card('x = 4', 'x = 4')] }, { edit: true }).questions.length === 1, "a teacher's own edit is left alone");
ok(/"fix":/.test(Q.qtpl('errorspot', 'Easy', 0)), 'the shape asks for the line written right');
console.log(fails ? 'ERROR FIX FAILED' : 'ERROR FIX OK');
