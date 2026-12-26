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
for (const [b, f] of [['Subtract 3: 2x = 14', '2x = 14'], ['x = 4', 'Step 2: x = 4.'], ['25% of 80 = 20%', '25% of 80 = 20%.']]) ok(!keeps(card(b, f)), 'same line again is dropped: ' + b);
for (const [b, f] of [['2x = 14', '2x = 8'], ['x = -3', 'x = 3'], ['x = −3', 'x = 3'], ['(x + 3)^2 = x^2 + 9', '(x + 3)^2 = x^2 + 6x + 9'], ['3 × 0.5 = 15', '3 × 0.5 = 1.5'], ['3.5x is the first term', '4.5x is the first term'], ['sin A = 6/8', 'sin A = 6/10'], ['while i <= n: i = i + 1', 'while i < n: i = i + 1'], ['Plants breathe in oxygen to make sugar', 'Plants take in carbon dioxide to make sugar'], ['15% of 60 = 15 × 60', '15% of 60 = 0.15 × 60']]) ok(keeps(card(b, f)), 'a real mistake stays: ' + b + ' -> ' + f);
ok(keeps(card('2x = 14', undefined)) && keeps(card('2x = 14', '')) && keeps(card('2x = 14', 'the wrong step, written right')), 'an older card, or one with no fix, is judged by its explanation only');
ok(keeps(card('2x = 14', '2x = 8', 'Step 1 is correct. Step 2 adds 3 when it should subtract.')), '"step 1 is correct" is not a confession');
ok(Q.sanitizeDayQuestions({ title: 't', questions: [card('x = 4', 'x = 4')] }, { edit: true }).questions.length === 1, "a teacher's own edit is left alone");
ok(/"fix":/.test(Q.qtpl('errorspot', 'Easy', 0)), 'the shape asks for the line written right');
console.log(fails ? 'ERROR FIX FAILED' : 'ERROR FIX OK');
