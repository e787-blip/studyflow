/* sf-mathgen.js - the made-up maths questions, by topic (Nov 2026).

   The equation card and the word-problem card used to have five one-variable
   equation shapes and four word-problem scenarios, whatever the lesson was
   about. A lesson on quadratics, fractions, inequalities, geometry or
   statistics got "7x = 70" filler. Now a lesson's TITLE picks a family of
   problems:

     SFMathGen.topicFor("Factoring quadratics")  -> "quadratics"
     SFMathGen.equations("quadratics")           -> [function, ...]   (each makes one problem)
     SFMathGen.wordFor("percent")                -> [function, ...]   (each makes one scenario)

   Every generator returns plain data and computes its own answer from the
   numbers it chose, so the answer key is arithmetic, never a guess:

     equation: { eq, ans, why, hint, q, same }
        eq    the problem as shown ("x^2 - 5x + 6 = 0", "(1, 2) and (3, 8)")
        ans   what a learner types ("x = 2 or x = 3", "3", "5/6")
        q     the card's header ("Solve for x", "Find the slope")
        same  true when the question IS the equation (a function definition)
     word problem: { scenario, question, steps[{prompt, answer, unit, hint}], answer, hint, explanation }

   No page, no DOM, no globals except window.SFMathGen, so the whole file runs
   under JavaScriptCore and every generator is tested there. Nothing here
   touches the lesson's grading: the grader reads the answer text (lesson.html:
   sysGrade handles several answers, roots, fractions, inequalities and factors).

   Rules every generator keeps:
   - whole-number or simple-fraction answers; an example that lands on 3.4285
     teaches arithmetic frustration, not the method;
   - a word-problem step prompt states ONE operation over two numbers and avoids
     the words the step checker reads as extra operations (total, each, per,
     rate, sum, plus, minus, difference, remaining, average, share);
   - a header (q) of 28 characters or fewer, or the card drops it. */
(function () {
  'use strict';
  var M = '−';   // a real minus, as the card draws it

  /* ── tiny helpers ─────────────────────────────────────────────────────── */
  function ri(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function pick(a) { return a[ri(0, a.length - 1)]; }
  function nz(lo, hi) { var v = 0; while (v === 0) v = ri(lo, hi); return v; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
  function sg(n) { return n < 0 ? M + (-n) : String(n); }
  function par(n) { return n < 0 ? '(' + M + (-n) + ')' : String(n); }
  function co(n) { return n === 1 ? '' : (n === -1 ? M : (n < 0 ? M + (-n) : String(n))); }
  function plus(n) { return n < 0 ? ' ' + M + ' ' + (-n) : ' + ' + n; }
  /* "ax + b" with the sign and the 1 handled. */
  function lin(a, v, b) { return co(a) + v + (b ? plus(b) : ''); }
  function frac(n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d); n /= g; d /= g;
    return d === 1 ? String(n) : n + '/' + d;
  }
  /* A decimal from an integer count of 10^-places. */
  function dec(n, places) {
    var neg = n < 0; n = Math.abs(n);
    var s = String(n);
    while (s.length <= places) s = '0' + s;
    var out = s.slice(0, s.length - places) + (places ? '.' + s.slice(s.length - places) : '');
    if (out.indexOf('.') !== -1) out = out.replace(/0+$/, '').replace(/\.$/, '');
    return (neg ? '-' : '') + out;
  }
  /* "x^2 + bx + c" with the signs written out. */
  function quad(b, c) { return 'x^2' + (b ? (b === 1 ? ' + x' : b === -1 ? ' ' + M + ' x' : plus(b).replace(/(\d+)$/, '$1x')) : '') + (c ? plus(c) : ''); }
  function binom(r) { return '(x' + (r < 0 ? ' ' + M + ' ' + (-r) : ' + ' + r) + ')'; }
  function ineqSign() { return pick(['<', '>', '≤', '≥']); }
  function flip(s) { return { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[s]; }
  function sayIneq(s) { return { '<': 'less than', '>': 'greater than', '≤': 'less than or equal to', '≥': 'greater than or equal to' }[s]; }

  /* ── INTEGERS ─────────────────────────────────────────────────────────── */
  function intAdd() {
    var a = nz(-15, 15), b = nz(-15, 15);
    return { q: 'Evaluate', eq: sg(a) + ' + ' + par(b), ans: String(a + b),
      hint: 'Picture a number line: start at the first number and move by the second.',
      why: 'Start at ' + sg(a) + ' and move ' + Math.abs(b) + (b < 0 ? ' to the left' : ' to the right') + ': ' + sg(a + b) + '.' };
  }
  function intSub() {
    var a = nz(-12, 15), b = nz(-12, 12);
    return { q: 'Evaluate', eq: sg(a) + ' ' + M + ' ' + par(b), ans: String(a - b),
      hint: 'Subtracting a number is the same as adding its opposite.',
      why: 'Subtracting ' + sg(b) + ' is the same as adding ' + sg(-b) + ': ' + sg(a) + ' + ' + par(-b) + ' = ' + sg(a - b) + '.' };
  }
  function intMul() {
    var a = nz(-12, 12), b = nz(-9, 9);
    if (Math.abs(a) === 1) a = 7;
    return { q: 'Evaluate', eq: sg(a) + ' × ' + par(b), ans: String(a * b),
      hint: 'Same signs give a positive answer, different signs a negative one.',
      why: 'Multiply the sizes: ' + Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(a * b) + '. The signs are ' + ((a < 0) === (b < 0) ? 'the same, so it is positive' : 'different, so it is negative') + ': ' + sg(a * b) + '.' };
  }
  function intDiv() {
    var b = nz(-9, 9), k = nz(-12, 12);
    if (Math.abs(b) === 1) b = 4;
    var a = b * k;
    return { q: 'Evaluate', eq: sg(a) + ' ÷ ' + par(b), ans: String(k),
      hint: 'Divide the sizes, then decide the sign: same signs give a positive.',
      why: Math.abs(a) + ' ÷ ' + Math.abs(b) + ' = ' + Math.abs(k) + ', and the signs are ' + ((a < 0) === (b < 0) ? 'the same, so it is positive' : 'different, so it is negative') + ': ' + sg(k) + '.' };
  }
  function intMix() {
    var a = nz(-8, 8), b = nz(2, 9), c = nz(-20, 20);
    return { q: 'Evaluate', eq: sg(a) + ' × ' + b + ' + ' + par(c), ans: String(a * b + c),
      hint: 'Multiply first, then add.',
      why: sg(a) + ' × ' + b + ' = ' + sg(a * b) + ', then ' + sg(a * b) + ' + ' + par(c) + ' = ' + sg(a * b + c) + '.' };
  }

  /* ── ORDER OF OPERATIONS ──────────────────────────────────────────────── */
  function opsA() {
    var a = ri(2, 20), b = ri(2, 9), c = ri(2, 9);
    return { q: 'Evaluate', eq: a + ' + ' + b + ' × ' + c, ans: String(a + b * c),
      hint: 'Multiplication comes before addition.',
      why: 'Multiply first: ' + b + ' × ' + c + ' = ' + (b * c) + '. Then add: ' + a + ' + ' + (b * c) + ' = ' + (a + b * c) + '.' };
  }
  function opsB() {
    var a = ri(2, 9), b = ri(2, 9), c = ri(2, 6), d = ri(1, 9);
    var r = (a + b) * c - d;
    return { q: 'Evaluate', eq: '(' + a + ' + ' + b + ') × ' + c + ' ' + M + ' ' + d, ans: String(r),
      hint: 'Brackets first, then multiply, then subtract.',
      why: 'Brackets: ' + a + ' + ' + b + ' = ' + (a + b) + '. Multiply: ' + (a + b) + ' × ' + c + ' = ' + ((a + b) * c) + '. Subtract: ' + ((a + b) * c) + ' ' + M + ' ' + d + ' = ' + r + '.' };
  }
  function opsC() {
    var c = ri(2, 9), k = ri(2, 9), a = ri(15, 40), d = ri(1, 12);
    var b = c * k;
    return { q: 'Evaluate', eq: a + ' ' + M + ' ' + b + ' ÷ ' + c + ' + ' + d, ans: String(a - k + d),
      hint: 'Division before subtraction and addition; then work left to right.',
      why: 'Divide first: ' + b + ' ÷ ' + c + ' = ' + k + '. Then left to right: ' + a + ' ' + M + ' ' + k + ' = ' + (a - k) + ', and ' + (a - k) + ' + ' + d + ' = ' + (a - k + d) + '.' };
  }
  function opsD() {
    var a = ri(2, 6), b = ri(2, 5), c = ri(1, 9);
    return { q: 'Evaluate', eq: a + ' × ' + b + '^2 + ' + c, ans: String(a * b * b + c),
      hint: 'Exponents first, then multiply, then add.',
      why: 'The exponent first: ' + b + '^2 = ' + (b * b) + '. Then ' + a + ' × ' + (b * b) + ' = ' + (a * b * b) + ', and ' + (a * b * b) + ' + ' + c + ' = ' + (a * b * b + c) + '.' };
  }
  function opsE() {
    var s = ri(2, 6), t = ri(1, 5), d = s + t, k = ri(2, 6), m = ri(2, 5);
    var big = d * k;                                 // d divides it
    return { q: 'Evaluate', eq: big + ' ÷ (' + s + ' + ' + t + ') × ' + m, ans: String((big / d) * m),
      hint: 'Brackets first. Then divide and multiply from left to right.',
      why: 'Brackets: ' + s + ' + ' + t + ' = ' + d + '. Then ' + big + ' ÷ ' + d + ' = ' + k + ', and ' + k + ' × ' + m + ' = ' + (k * m) + '.' };
  }

  /* ── FRACTIONS ────────────────────────────────────────────────────────── */
  function fracPair(sameDen) {
    var dens = [2, 3, 4, 5, 6, 8, 10, 12];
    var b = pick(dens), d = b;
    while (!sameDen && d === b) d = pick(dens);
    var a = ri(1, b - 1), c = ri(1, d - 1);
    return { a: a, b: b, c: c, d: d };
  }
  function fracAddSame() {
    var p = fracPair(true), n = p.a + p.c;
    return { q: 'Add the fractions', eq: p.a + '/' + p.b + ' + ' + p.c + '/' + p.d, ans: frac(n, p.b),
      hint: 'The bottoms match, so add the tops and keep the bottom. Then simplify.',
      why: 'Same bottom, so add the tops: ' + p.a + ' + ' + p.c + ' = ' + n + ', giving ' + n + '/' + p.b + (frac(n, p.b) !== n + '/' + p.b ? ', which simplifies to ' + frac(n, p.b) : '') + '.' };
  }
  function fracAddUnlike() {
    var p = fracPair(false), L = lcm(p.b, p.d);
    var n = p.a * (L / p.b) + p.c * (L / p.d);
    return { q: 'Add the fractions', eq: p.a + '/' + p.b + ' + ' + p.c + '/' + p.d, ans: frac(n, L),
      hint: 'Find a common bottom first, then add the tops. Simplify at the end.',
      why: 'A common bottom is ' + L + ': ' + (p.a * (L / p.b)) + '/' + L + ' + ' + (p.c * (L / p.d)) + '/' + L + ' = ' + n + '/' + L + (frac(n, L) !== n + '/' + L ? ', which simplifies to ' + frac(n, L) : '') + '.' };
  }
  function fracSub() {
    var p, L, n, g = 0;
    do { p = fracPair(false); L = lcm(p.b, p.d); n = p.a * (L / p.b) - p.c * (L / p.d); g++; } while ((n <= 0) && g < 40);
    if (n <= 0) { p = { a: 3, b: 4, c: 1, d: 6 }; L = 12; n = 9 - 2; }
    return { q: 'Subtract the fractions', eq: p.a + '/' + p.b + ' ' + M + ' ' + p.c + '/' + p.d, ans: frac(n, L),
      hint: 'Common bottom first, then subtract the tops.',
      why: 'A common bottom is ' + L + ': ' + (p.a * (L / p.b)) + '/' + L + ' ' + M + ' ' + (p.c * (L / p.d)) + '/' + L + ' = ' + n + '/' + L + (frac(n, L) !== n + '/' + L ? ', which simplifies to ' + frac(n, L) : '') + '.' };
  }
  /* Dec 28. A day about adding and taking away was padded with "6/10 ÷ 5/6". */
  function fracWhole() {
    var b = pick([3, 4, 5, 6, 8]), a = ri(1, b - 1); while (gcd(a, b) > 1) a = ri(1, b - 1);
    return { q: 'Subtract the fractions', eq: '1 ' + M + ' ' + a + '/' + b, ans: (b - a) + '/' + b,
      hint: 'How many pieces of that size make 1 whole?', why: '1 whole is ' + b + '/' + b + ', and ' + b + '/' + b + ' ' + M + ' ' + a + '/' + b + ' = ' + (b - a) + '/' + b + '.' };
  }
  function fracMul() {
    var p = fracPair(false), n = p.a * p.c, d = p.b * p.d;
    return { q: 'Multiply the fractions', eq: p.a + '/' + p.b + ' × ' + p.c + '/' + p.d, ans: frac(n, d),
      hint: 'Multiply the tops, multiply the bottoms, then simplify.',
      why: 'Tops: ' + p.a + ' × ' + p.c + ' = ' + n + '. Bottoms: ' + p.b + ' × ' + p.d + ' = ' + d + '. So ' + n + '/' + d + (frac(n, d) !== n + '/' + d ? ', which simplifies to ' + frac(n, d) : '') + '.' };
  }
  /* Dec 29. A multiplying-fractions day was filled with adding and dividing. */
  function fracMulWhole() {
    var d = pick([3, 4, 5, 6, 8]), n = ri(1, d - 1), k = ri(2, 9), t = n * k;
    return { q: 'Multiply', eq: k + ' × ' + n + '/' + d, ans: frac(t, d),
      hint: 'That is ' + n + '/' + d + ', ' + k + ' times over.',
      why: k + ' × ' + n + ' = ' + t + ' pieces, each 1/' + d + ', so ' + t + '/' + d + (frac(t, d) !== t + '/' + d ? ' = ' + frac(t, d) : '') + '.' };
  }
  function fracPart() {
    var p = fracPair(false), n = p.a * p.c, d = p.b * p.d;
    return { q: 'Find the part', eq: p.a + '/' + p.b + ' of ' + p.c + '/' + p.d, ans: frac(n, d),
      hint: '"Of" means multiply here.',
      why: p.a + '/' + p.b + ' × ' + p.c + '/' + p.d + ' = ' + n + '/' + d + (frac(n, d) !== n + '/' + d ? ' = ' + frac(n, d) : '') + '.' };
  }
  function wpPart() {
    var b = pick([3, 4, 5]), d = pick([2, 4, 5, 8]); while (b === d) d = pick([2, 4, 5, 8]);
    var a = ri(1, b - 1), c = ri(1, d - 1), s = pick([['A garden bed is planted with vegetables on ', ' of it. Beans fill ', ' of the vegetable part.', ['bed', 'are beans']], ['A phone battery is ', ' full. A long game uses ', ' of what is there.', ['battery', 'does the game use']], ['A pan has ', ' of a tray of brownies left. Friends eat ', ' of what is left.', ['tray', 'do the friends eat']]]);
    return { scenario: s[0] + c + '/' + d + s[1] + a + '/' + b + s[2],
      question: 'Cut the whole ' + s[3][0] + ' into ' + b * d + ' equal pieces. How many of them ' + s[3][1] + '?',
      steps: [st('Cut the whole into equal pieces: multiply ' + d + ' by ' + b + '.', b * d, 'pieces', 'Each ' + (d === 2 ? 'half' : '1/' + d) + ' is cut into ' + b + '.'),
              st('Multiply the tops, ' + a + ' by ' + c + ', to count the pieces you want.', a * c, 'pieces', 'Take ' + a + ' out of every ' + b + ', in each of ' + c + ' parts.')],
      answer: String(a * c), hint: 'It is a part of a part, so it is smaller than ' + c + '/' + d + '.',
      explanation: a + '/' + b + ' × ' + c + '/' + d + ' = ' + a * c + '/' + b * d + '.' };
  }
  function fracDiv() {
    var p = fracPair(false), n = p.a * p.d, d = p.b * p.c;
    return { q: 'Divide the fractions', eq: p.a + '/' + p.b + ' ÷ ' + p.c + '/' + p.d, ans: frac(n, d),
      hint: 'Keep the first, flip the second, then multiply.',
      why: 'Dividing by ' + p.c + '/' + p.d + ' is multiplying by ' + p.d + '/' + p.c + ': ' + p.a + '/' + p.b + ' × ' + p.d + '/' + p.c + ' = ' + n + '/' + d + (frac(n, d) !== n + '/' + d ? ', which simplifies to ' + frac(n, d) : '') + '.' };
  }
  function fracSimplify() {
    var g = ri(2, 6), a = ri(1, 7), b = ri(a + 1, 9);
    while (gcd(a, b) !== 1) { b++; }
    return { q: 'Simplify the fraction', eq: (a * g) + '/' + (b * g), ans: a + '/' + b,
      hint: 'Divide the top and the bottom by the same number.',
      why: 'Both ' + (a * g) + ' and ' + (b * g) + ' divide by ' + g + ': ' + (a * g) + '/' + (b * g) + ' = ' + a + '/' + b + '.' };
  }
  function fracOf() {
    var d = pick([2, 3, 4, 5, 6, 8, 10]), n = ri(1, d - 1), k = ri(2, 9);
    return { q: 'Find the amount', eq: n + '/' + d + ' of ' + (d * k), ans: String(n * k),
      hint: 'Divide by the bottom, then multiply by the top.',
      why: '1/' + d + ' of ' + (d * k) + ' is ' + (d * k) + ' ÷ ' + d + ' = ' + k + '. So ' + n + '/' + d + ' of it is ' + k + ' × ' + n + ' = ' + (n * k) + '.' };
  }

  /* ── DECIMALS ─────────────────────────────────────────────────────────── */
  function decAdd() {
    var a = ri(101, 999), b = ri(101, 999);
    return { q: 'Evaluate', eq: dec(a, 2) + ' + ' + dec(b, 2), ans: dec(a + b, 2),
      hint: 'Line up the decimal points, then add.',
      why: 'Line up the points and add: ' + dec(a, 2) + ' + ' + dec(b, 2) + ' = ' + dec(a + b, 2) + '.' };
  }
  function decSub() {
    var a = ri(500, 999), b = ri(101, 499);
    return { q: 'Evaluate', eq: dec(a, 2) + ' ' + M + ' ' + dec(b, 2), ans: dec(a - b, 2),
      hint: 'Line up the decimal points, then subtract.',
      why: 'Line up the points and subtract: ' + dec(a, 2) + ' ' + M + ' ' + dec(b, 2) + ' = ' + dec(a - b, 2) + '.' };
  }
  function decMul() {
    var a = ri(11, 99), b = ri(2, 9);
    return { q: 'Evaluate', eq: dec(a, 1) + ' × 0.' + b, ans: dec(a * b, 2),
      hint: 'Multiply as whole numbers, then count the decimal places.',
      why: a + ' × ' + b + ' = ' + (a * b) + '. There are 2 decimal places in all, so the answer is ' + dec(a * b, 2) + '.' };
  }
  function decDiv() {
    var d = ri(2, 9), k = ri(2, 15);
    return { q: 'Evaluate', eq: dec(k * d, 1) + ' ÷ 0.' + d, ans: String(k),
      hint: 'Multiply both numbers by 10 to make the divisor whole.',
      why: 'Multiply both by 10: ' + (k * d) + ' ÷ ' + d + ' = ' + k + '.' };
  }

  /* ── PERCENT ──────────────────────────────────────────────────────────── */
  var PCTS = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75];
  function pctOf() {
    var p = pick(PCTS), n = 20 * ri(2, 12);
    return { q: 'Percent of a number', eq: p + '% of ' + n, ans: String(n * p / 100),
      hint: 'Percent means out of 100: change it to a decimal or a fraction first.',
      why: p + '% = ' + p + '/100, and ' + p + '/100 × ' + n + ' = ' + (n * p / 100) + '.' };
  }
  function pctWhat() {
    var p = pick([10, 20, 25, 40, 50, 60, 75]), b = 20 * ri(2, 10), a = p * b / 100;
    return { q: 'Find the percent', eq: 'What percent is ' + a + ' of ' + b + '?', ans: p + '%',
      hint: 'Divide the part by the whole, then multiply by 100.',
      why: a + ' ÷ ' + b + ' = ' + (a / b) + ', and × 100 gives ' + p + '%.' };
  }
  function pctChange() {
    var p = pick([10, 20, 25, 50]), n = 20 * ri(2, 10), up = Math.random() < 0.5;
    var delta = n * p / 100;
    return { q: 'Percent change', eq: (up ? 'Increase ' : 'Decrease ') + n + ' by ' + p + '%', ans: String(up ? n + delta : n - delta),
      hint: 'Find the percent of the number, then add it or take it away.',
      why: p + '% of ' + n + ' is ' + delta + '. ' + (up ? n + ' + ' + delta : n + ' ' + M + ' ' + delta) + ' = ' + (up ? n + delta : n - delta) + '.' };
  }
  function pctWhole() {
    var p = pick([10, 20, 25, 40, 50]), W = 20 * ri(2, 12), part = W * p / 100;
    return { q: 'Find the whole', eq: part + ' is ' + p + '% of what number?', ans: String(W),
      hint: 'If ' + p + '% is ' + part + ', find 1% first, then multiply by 100.',
      why: p + '% is ' + part + ', so 1% is ' + (part / p) + ' and 100% is ' + (part / p) + ' × 100 = ' + W + '.' };
  }
  function pctRate() {
    var p = pick([10, 20, 25, 50]), old = 20 * ri(2, 10), up = Math.random() < 0.5;
    var neu = up ? old + old * p / 100 : old - old * p / 100;
    return { q: 'Percent change', eq: 'From ' + old + ' to ' + neu, ans: p + '%',
      hint: 'Change ÷ original, then × 100.',
      why: 'The change is ' + Math.abs(neu - old) + '. ' + Math.abs(neu - old) + ' ÷ ' + old + ' = ' + (p / 100) + ', which is ' + p + '% ' + (up ? 'more' : 'less') + '.' };
  }

  /* ── RATIOS AND PROPORTIONS ───────────────────────────────────────────── */
  function propSolve() {
    var p = ri(1, 5), q = ri(p + 1, 8), m = ri(2, 5), n = ri(2, 5);
    while (m === n) n = ri(2, 6);
    var x = p * m;
    var left = Math.random() < 0.5;
    return { q: 'Solve the proportion',
      eq: left ? 'x/' + (q * m) + ' = ' + (p * n) + '/' + (q * n) : (q * m) + '/' + (p * m) + ' = ' + (q * n) + '/x',
      ans: left ? String(x) : String(p * n),
      hint: 'Cross-multiply, then divide.',
      why: left ? 'Cross-multiply: x × ' + (q * n) + ' = ' + (q * m) + ' × ' + (p * n) + ', so x = ' + x + '.' :
                  'Cross-multiply: ' + (q * m) + ' × x = ' + (p * m) + ' × ' + (q * n) + ', so x = ' + (p * n) + '.' };
  }
  function ratioSimplify() {
    var g = ri(2, 8), a = ri(1, 6), b = ri(1, 9);
    while (gcd(a, b) !== 1 || a === b) b++;
    return { q: 'Simplify the ratio', eq: (a * g) + ' : ' + (b * g), ans: a + ':' + b,
      hint: 'Divide both numbers by their biggest common factor.',
      why: 'Both divide by ' + g + ': ' + (a * g) + ' : ' + (b * g) + ' = ' + a + ' : ' + b + '.' };
  }
  function unitRate() {
    var r = ri(3, 12), t = ri(3, 9), what = pick([['miles', 'hours'], ['pages', 'minutes'], ['dollars', 'kilograms'], ['metres', 'seconds']]);
    return { q: 'Find the unit rate', eq: (r * t) + ' ' + what[0] + ' in ' + t + ' ' + what[1] + '. How many ' + what[0] + ' in 1?', ans: String(r),
      hint: 'Divide the amount by the number of ' + what[1] + '.',
      why: (r * t) + ' ÷ ' + t + ' = ' + r + ' ' + what[0] + ' in 1 ' + what[1].replace(/s$/, '') + '.' };
  }
  function mapScale() {
    var k = ri(2, 9), c = ri(3, 12);
    return { q: 'Find the real distance', eq: 'Map scale: 1 cm = ' + k + ' km. A road is ' + c + ' cm on the map. How long is it in km?', ans: String(k * c),
      hint: 'Multiply the map length by the scale.',
      why: c + ' cm × ' + k + ' km per cm = ' + (k * c) + ' km.' };
  }
  function ratioShare() {
    var a = ri(1, 6), b = ri(2, 8), k = ri(3, 12);
    while (a === b) b++;
    var big = Math.max(a, b) * k, tot = (a + b) * k;
    return { q: 'Find the larger share', eq: 'Share ' + tot + ' in the ratio ' + a + ' : ' + b + '.', ans: String(big),
      hint: 'Add the parts, divide to find one part, then multiply.',
      why: 'The parts add up to ' + (a + b) + '. One part is ' + tot + ' ÷ ' + (a + b) + ' = ' + k + '. The larger share is ' + Math.max(a, b) + ' × ' + k + ' = ' + big + '.' };
  }

  /* ── EXPONENTS ────────────────────────────────────────────────────────── */
  function expEval() {
    var b = ri(2, 6), e = ri(2, 5);
    while (Math.pow(b, e) > 1300) e--;
    return { q: 'Evaluate', eq: b + '^' + e, ans: String(Math.pow(b, e)),
      hint: 'Multiply ' + b + ' by itself ' + e + ' times.',
      why: b + '^' + e + ' means ' + b + ' multiplied by itself ' + e + ' times: ' + (new Array(e + 1).join(b + ' × ').slice(0, -3)) + ' = ' + Math.pow(b, e) + '.' };
  }
  function expSpecial() {
    var b = ri(2, 9), z = Math.random() < 0.5;
    if (z) return { q: 'Evaluate', eq: b + '^0', ans: '1', hint: 'Anything (not zero) to the power of 0 is 1.', why: 'Any non-zero number to the power 0 is 1, so ' + b + '^0 = 1.' };
    return { q: 'Evaluate', eq: b + '^1', ans: String(b), hint: 'A power of 1 leaves the number as it is.', why: b + '^1 = ' + b + '.' };
  }
  function expNeg() {
    var b = pick([2, 3, 4, 5, 10]), e = ri(1, 3), d = Math.pow(b, e);
    return { q: 'Evaluate', eq: b + '^' + M + e, ans: '1/' + d,
      hint: 'A negative power means one over the positive power.',
      why: b + '^' + M + e + ' = 1/' + b + '^' + e + ' = 1/' + d + '.' };
  }
  function expSum() {
    var a = ri(2, 5), b = ri(2, 5);
    return { q: 'Evaluate', eq: a + '^2 + ' + b + '^2', ans: String(a * a + b * b),
      hint: 'Do each power first, then add.',
      why: a + '^2 = ' + (a * a) + ' and ' + b + '^2 = ' + (b * b) + ', so the answer is ' + (a * a + b * b) + '.' };
  }
  function expNegBase() {
    var b = ri(2, 5), e = pick([2, 3]), r = Math.pow(-b, e);
    return { q: 'Evaluate', eq: '(' + M + b + ')^' + e, ans: String(r),
      hint: 'An even power makes it positive, an odd power keeps the minus.',
      why: '(' + M + b + ')^' + e + ' = ' + b + '^' + e + ' with ' + (e % 2 ? 'a minus (an odd power)' : 'no minus (an even power)') + ' = ' + sg(r) + '.' };
  }
  function expProduct() {
    var a = ri(2, 9), b = ri(2, 9);
    return { q: 'Simplify', eq: 'x^' + a + ' × x^' + b, ans: 'x^' + (a + b),
      hint: 'Same base, so add the powers.',
      why: 'Same base: add the powers, ' + a + ' + ' + b + ' = ' + (a + b) + ', so x^' + (a + b) + '.' };
  }
  function expQuot() {
    var b = ri(2, 6), a = b + ri(2, 6);
    return { q: 'Simplify', eq: 'x^' + a + ' ÷ x^' + b, ans: 'x^' + (a - b),
      hint: 'Same base, so subtract the powers.',
      why: 'Same base: subtract the powers, ' + a + ' ' + M + ' ' + b + ' = ' + (a - b) + ', so x^' + (a - b) + '.' };
  }
  function expPower() {
    var a = ri(2, 5), b = ri(2, 4);
    return { q: 'Simplify', eq: '(x^' + a + ')^' + b, ans: 'x^' + (a * b),
      hint: 'A power of a power: multiply the powers.',
      why: 'Multiply the powers: ' + a + ' × ' + b + ' = ' + (a * b) + ', so x^' + (a * b) + '.' };
  }
  function sciStandard() {
    var m = ri(11, 99), e = ri(2, 5), neg = Math.random() < 0.3;
    var coefStr = dec(m, 1);
    var val = neg ? dec(m, 1 + e) : dec(m * Math.pow(10, e - 1), 0);
    return { q: 'Write in standard form', eq: coefStr + ' × 10^' + (neg ? M : '') + e, ans: val,
      hint: neg ? 'A negative power moves the decimal point left.' : 'A positive power moves the decimal point right.',
      why: 'Move the decimal point ' + e + ' place' + (e > 1 ? 's' : '') + (neg ? ' to the left' : ' to the right') + ': ' + val + '.' };
  }

  /* ── RADICALS ─────────────────────────────────────────────────────────── */
  function radPerfect() {
    var r = ri(2, 15);
    return { q: 'Evaluate', eq: '√' + (r * r), ans: String(r),
      hint: 'Which number multiplied by itself gives ' + (r * r) + '?',
      why: r + ' × ' + r + ' = ' + (r * r) + ', so √' + (r * r) + ' = ' + r + '.' };
  }
  function radSimplify() {
    var a = ri(2, 7), b = pick([2, 3, 5, 6, 7]);
    return { q: 'Simplify', eq: '√' + (a * a * b), ans: a + '√' + b,
      hint: 'Pull out the biggest perfect square: ' + (a * a) + ' × ' + b + '.',
      why: (a * a * b) + ' = ' + (a * a) + ' × ' + b + ', and √' + (a * a) + ' = ' + a + ', so √' + (a * a * b) + ' = ' + a + '√' + b + '.' };
  }
  function radSolve() {
    var r = ri(2, 12);
    return { q: 'Solve for x', eq: '√x = ' + r, ans: String(r * r),
      hint: 'Square both sides.',
      why: 'Square both sides: x = ' + r + '^2 = ' + (r * r) + '.' };
  }
  function radProduct() {
    var a = pick([2, 3, 5]), k = ri(2, 6);
    return { q: 'Evaluate', eq: '√' + a + ' × √' + (a * k * k), ans: String(a * k),
      hint: 'Multiply what is under the roots, then take the root.',
      why: '√' + a + ' × √' + (a * k * k) + ' = √' + (a * a * k * k) + ' = ' + (a * k) + '.' };
  }

  /* ── INEQUALITIES ─────────────────────────────────────────────────────── */
  function inA() {
    var x = ri(-6, 12), a = ri(2, 12), s = ineqSign(), add = Math.random() < 0.5;
    var rhs = add ? x + a : x - a;
    return { q: 'Solve the inequality', eq: 'x ' + (add ? '+' : M) + ' ' + a + ' ' + s + ' ' + sg(rhs), ans: 'x ' + s + ' ' + sg(x),
      hint: 'Do the opposite to both sides, just like an equation.',
      why: (add ? 'Subtract ' : 'Add ') + a + ' on both sides: x ' + s + ' ' + sg(x) + '.' };
  }
  function inB() {
    var a = ri(2, 9), x = ri(-5, 9), s = ineqSign();
    return { q: 'Solve the inequality', eq: a + 'x ' + s + ' ' + sg(a * x), ans: 'x ' + s + ' ' + sg(x),
      hint: 'Divide both sides by ' + a + '. A positive number keeps the sign the same way round.',
      why: 'Divide both sides by ' + a + ' (positive, so the sign stays): x ' + s + ' ' + sg(x) + '.' };
  }
  function inC() {
    var a = ri(2, 9), x = ri(-6, 8), s = ineqSign();
    if (x === 0) x = 3;
    return { q: 'Solve the inequality', eq: M + a + 'x ' + s + ' ' + sg(-a * x), ans: 'x ' + flip(s) + ' ' + sg(x),
      hint: 'Dividing by a negative number flips the inequality sign.',
      why: 'Divide both sides by ' + M + a + '. That is a NEGATIVE number, so the sign flips: x ' + flip(s) + ' ' + sg(x) + '.' };
  }
  function inD() {
    var a = ri(2, 6), b = nz(-9, 12), x = ri(-4, 8), s = ineqSign();
    return { q: 'Solve the inequality', eq: lin(a, 'x', b) + ' ' + s + ' ' + sg(a * x + b), ans: 'x ' + s + ' ' + sg(x),
      hint: 'Two steps, in reverse order: undo the adding, then undo the multiplying.',
      why: (b > 0 ? 'Subtract ' : 'Add ') + Math.abs(b) + ' on both sides: ' + co(a) + 'x ' + s + ' ' + sg(a * x) + '. Then divide by ' + a + ': x ' + s + ' ' + sg(x) + '.' };
  }
  function inE() {
    var a = ri(2, 6), b = ri(2, 6), s = ineqSign();
    return { q: 'Solve the inequality', eq: 'x/' + a + ' ' + s + ' ' + b, ans: 'x ' + s + ' ' + (a * b),
      hint: 'Multiply both sides by ' + a + '.',
      why: 'Multiply both sides by ' + a + ' (positive, so the sign stays): x ' + s + ' ' + (a * b) + '.' };
  }
  function inF() {
    var b = ri(8, 20), x = ri(-3, 6), s = ineqSign();
    var c = b - x;
    return { q: 'Solve the inequality', eq: b + ' ' + M + ' x ' + s + ' ' + c, ans: 'x ' + flip(s) + ' ' + sg(x),
      hint: 'Get x on its own. Watch what happens when you multiply or divide by −1.',
      why: 'Subtract ' + b + ': ' + M + 'x ' + s + ' ' + sg(c - b) + '. Divide by ' + M + '1 and flip the sign: x ' + flip(s) + ' ' + sg(b - c) + '.' };
  }

  /* ── LINES AND COORDINATES ────────────────────────────────────────────── */
  function lnSlope() {
    var x1 = ri(-4, 4), y1 = ri(-4, 6), dx = ri(1, 4), m = nz(-4, 4);
    return { q: 'Find the slope', eq: '(' + sg(x1) + ', ' + sg(y1) + ') and (' + sg(x1 + dx) + ', ' + sg(y1 + m * dx) + ')', ans: String(m),
      hint: 'Slope = change in y ÷ change in x.',
      why: 'Change in y: ' + sg(y1 + m * dx) + ' ' + M + ' ' + par(y1) + ' = ' + sg(m * dx) + '. Change in x: ' + sg(x1 + dx) + ' ' + M + ' ' + par(x1) + ' = ' + dx + '. Slope = ' + sg(m * dx) + ' ÷ ' + dx + ' = ' + sg(m) + '.' };
  }
  function lnReadSlope() {
    var m = nz(-6, 6), b = nz(-9, 9), ask = Math.random() < 0.5;
    return { q: ask ? 'What is the slope?' : 'What is the y-intercept?', eq: 'y = ' + lin(m, 'x', b), ans: String(ask ? m : b),
      hint: 'In y = mx + b, m is the slope and b is where the line crosses the y-axis.',
      why: 'The line is in the form y = mx + b with m = ' + sg(m) + ' and b = ' + sg(b) + '.' };
  }
  function lnYAt() {
    var m = nz(-5, 6), b = ri(-8, 9), x = ri(-3, 6);
    return { q: 'Find y when x = ' + sg(x), eq: 'y = ' + lin(m, 'x', b), ans: String(m * x + b),
      hint: 'Put the number in place of x.',
      why: 'y = ' + co(m) + '(' + sg(x) + ')' + plus(b) + ' = ' + sg(m * x) + plus(b) + ' = ' + sg(m * x + b) + '.' };
  }
  function lnXAt() {
    var m = nz(2, 6), b = ri(-8, 9), x = ri(-3, 8);
    return { q: 'Find x when y = ' + sg(m * x + b), eq: 'y = ' + lin(m, 'x', b), ans: String(x),
      hint: 'Put the y-value in, then solve for x.',
      why: sg(m * x + b) + ' = ' + lin(m, 'x', b) + '. Undo the ' + (b >= 0 ? 'adding' : 'subtracting') + ': ' + co(m) + 'x = ' + sg(m * x) + '. Divide by ' + m + ': x = ' + sg(x) + '.' };
  }
  function lnMidpoint() {
    var x1 = ri(-6, 6), y1 = ri(-6, 6), mx = ri(-4, 6), my = ri(-4, 6);
    if (mx === x1 && my === y1) mx = x1 < 6 ? x1 + 1 : x1 - 1;      // two different points
    var x2 = 2 * mx - x1, y2 = 2 * my - y1;
    return { q: 'Find the midpoint', eq: '(' + sg(x1) + ', ' + sg(y1) + ') and (' + sg(x2) + ', ' + sg(y2) + ')', ans: '(' + sg(mx) + ', ' + sg(my) + ')',
      hint: 'Average the x-values, then average the y-values.',
      why: 'x: (' + sg(x1) + ' + ' + par(x2) + ') ÷ 2 = ' + sg(mx) + '. y: (' + sg(y1) + ' + ' + par(y2) + ') ÷ 2 = ' + sg(my) + '.' };
  }
  function lnDistance() {
    var t = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), k = t[0] === 6 ? 1 : ri(1, 2);
    var x1 = ri(-3, 3), y1 = ri(-3, 3);
    var dx = t[0] * k, dy = t[1] * k;
    return { q: 'Find the distance', eq: '(' + sg(x1) + ', ' + sg(y1) + ') and (' + sg(x1 + dx) + ', ' + sg(y1 + dy) + ')', ans: String(t[2] * k),
      hint: 'Make a right triangle: distance = √(change in x squared + change in y squared).',
      why: 'The changes are ' + dx + ' and ' + dy + '. √(' + (dx * dx) + ' + ' + (dy * dy) + ') = √' + (dx * dx + dy * dy) + ' = ' + (t[2] * k) + '.' };
  }

  /* ── QUADRATICS AND FACTORING ─────────────────────────────────────────── */
  function quSquare() {
    var r = ri(2, 12);
    return { q: 'Solve for x', eq: 'x^2 = ' + (r * r), ans: 'x = ' + r + ' or x = ' + M + r,
      hint: 'There are two numbers that square to give this.',
      why: 'x is ' + r + ' or ' + M + r + ', because ' + r + '^2 = ' + (r * r) + ' and (' + M + r + ')^2 = ' + (r * r) + '.' };
  }
  function quFactor() {
    var r1 = nz(-8, 8), r2 = nz(-8, 8);
    return { q: 'Factor', eq: quad(r1 + r2, r1 * r2), ans: binom(r1) + binom(r2),
      hint: 'Find two numbers that multiply to ' + sg(r1 * r2) + ' and add to ' + sg(r1 + r2) + '.',
      why: sg(r1) + ' × ' + par(r2) + ' = ' + sg(r1 * r2) + ' and ' + sg(r1) + ' + ' + par(r2) + ' = ' + sg(r1 + r2) + ', so ' + binom(r1) + binom(r2) + '.' };
  }
  function quDiffSq() {
    var r = ri(2, 12);
    return { q: 'Factor', eq: 'x^2 ' + M + ' ' + (r * r), ans: binom(r) + binom(-r),
      hint: 'A difference of two squares: a² − b² = (a + b)(a − b).',
      why: (r * r) + ' = ' + r + '^2, so x^2 ' + M + ' ' + (r * r) + ' = ' + binom(r) + binom(-r) + '.' };
  }
  function quSolve() {
    var r1 = nz(-7, 7), r2 = nz(-7, 7);
    while (r1 === r2) r2 = nz(-7, 7);
    var b = -(r1 + r2), c = r1 * r2;
    return { q: 'Solve for x', eq: quad(b, c) + ' = 0', ans: 'x = ' + sg(r1) + ' or x = ' + sg(r2),
      hint: 'Factor, then set each bracket equal to zero.',
      why: 'Factor: ' + binom(-r1) + binom(-r2) + ' = 0. Each bracket can be zero: x = ' + sg(r1) + ' or x = ' + sg(r2) + '.' };
  }
  function quExpand() {
    var r1 = nz(-7, 7), r2 = nz(-7, 7);
    var b = r1 + r2, c = r1 * r2;
    return { q: 'Expand', eq: binom(r1) + binom(r2), ans: quad(b, c),
      hint: 'Multiply every term in one bracket by every term in the other.',
      why: 'x·x = x^2; the middle terms add to ' + sg(b) + 'x; ' + sg(r1) + ' × ' + par(r2) + ' = ' + sg(c) + '. So ' + quad(b, c) + '.' };
  }
  function quDisc() {
    var a = ri(1, 3), b = nz(-8, 8), c = nz(-6, 6);
    return { q: 'Find the discriminant', eq: (a === 1 ? '' : a) + 'x^2' + plus(b).replace(/(\d+)$/, '$1x') + plus(c), ans: String(b * b - 4 * a * c),
      hint: 'The discriminant is b² − 4ac.',
      why: 'a = ' + a + ', b = ' + sg(b) + ', c = ' + sg(c) + ': ' + sg(b) + '^2 ' + M + ' 4 × ' + a + ' × ' + par(c) + ' = ' + sg(b * b - 4 * a * c) + '.' };
  }
  function quLead() {
    var a = ri(2, 4), r1 = nz(-5, 5), r2 = nz(-5, 5);
    while (r1 === r2) r2 = nz(-5, 5);
    var b = -a * (r1 + r2), c = a * r1 * r2;
    return { q: 'Solve for x', eq: a + 'x^2' + (b ? plus(b).replace(/(\d+)$/, '$1x') : '') + (c ? plus(c) : '') + ' = 0', ans: 'x = ' + sg(r1) + ' or x = ' + sg(r2),
      hint: 'Divide every term by ' + a + ' first, then factor.',
      why: 'Divide by ' + a + ': ' + quad(b / a, c / a) + ' = 0. That factors to ' + binom(-r1) + binom(-r2) + ' = 0, so x = ' + sg(r1) + ' or x = ' + sg(r2) + '.' };
  }

  /* ── GEOMETRY ─────────────────────────────────────────────────────────── */
  function geoRectArea() {
    var l = ri(3, 15), w = ri(2, 12);
    return { q: 'Find the area', eq: 'Rectangle: length ' + l + ' cm, width ' + w + ' cm', ans: String(l * w),
      hint: 'Area of a rectangle = length × width.', why: l + ' × ' + w + ' = ' + (l * w) + ' cm².' };
  }
  function geoRectPerim() {
    var l = ri(3, 15), w = ri(2, 12);
    return { q: 'Find the perimeter', eq: 'Rectangle: length ' + l + ' cm, width ' + w + ' cm', ans: String(2 * (l + w)),
      hint: 'Add all four sides: 2 × (length + width).', why: '2 × (' + l + ' + ' + w + ') = 2 × ' + (l + w) + ' = ' + (2 * (l + w)) + ' cm.' };
  }
  function geoTriArea() {
    var b = 2 * ri(2, 9), h = ri(3, 12);
    return { q: 'Find the area', eq: 'Triangle: base ' + b + ' cm, height ' + h + ' cm', ans: String(b * h / 2),
      hint: 'Area of a triangle = ½ × base × height.', why: '½ × ' + b + ' × ' + h + ' = ' + (b * h / 2) + ' cm².' };
  }
  function geoCircle() {
    var r = ri(2, 12), area = Math.random() < 0.5;
    return { q: area ? 'Find the area' : 'Find the circumference', eq: 'Circle: radius ' + r + ' cm. Leave your answer in terms of π.', ans: area ? (r * r) + 'π' : (2 * r) + 'π',
      hint: area ? 'Area = πr².' : 'Circumference = 2πr.',
      why: area ? 'π × ' + r + '^2 = ' + (r * r) + 'π cm².' : '2 × π × ' + r + ' = ' + (2 * r) + 'π cm.' };
  }
  function geoPythHyp() {
    var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = t[0] > 5 ? 1 : ri(1, 4);
    return { q: 'Find the hypotenuse', eq: 'Right triangle: legs ' + (t[0] * k) + ' and ' + (t[1] * k), ans: String(t[2] * k),
      hint: 'a² + b² = c².',
      why: (t[0] * k) + '^2 + ' + (t[1] * k) + '^2 = ' + (t[0] * t[0] * k * k + t[1] * t[1] * k * k) + ', and √' + (t[2] * t[2] * k * k) + ' = ' + (t[2] * k) + '.' };
  }
  function geoPythLeg() {
    var t = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), k = t[0] === 6 ? 1 : ri(1, 3);
    return { q: 'Find the missing leg', eq: 'Right triangle: hypotenuse ' + (t[2] * k) + ', one leg ' + (t[0] * k), ans: String(t[1] * k),
      hint: 'a² + b² = c², so b² = c² − a².',
      why: (t[2] * k) + '^2 ' + M + ' ' + (t[0] * k) + '^2 = ' + (t[1] * t[1] * k * k) + ', and √' + (t[1] * t[1] * k * k) + ' = ' + (t[1] * k) + '.' };
  }
  function geoVolume() {
    var l = ri(2, 9), w = ri(2, 8), h = ri(2, 9);
    return { q: 'Find the volume', eq: 'Box: length ' + l + ' cm, width ' + w + ' cm, height ' + h + ' cm', ans: String(l * w * h),
      hint: 'Volume = length × width × height.', why: l + ' × ' + w + ' × ' + h + ' = ' + (l * w * h) + ' cm³.' };
  }
  function geoTriAngle() {
    var a = ri(30, 80), b = ri(30, 80);
    while (a + b >= 150) b = ri(30, 70);
    return { q: 'Find the missing angle', eq: 'A triangle has angles ' + a + '° and ' + b + '°.', ans: String(180 - a - b),
      hint: 'The angles in a triangle add up to 180°.', why: '180 ' + M + ' ' + a + ' ' + M + ' ' + b + ' = ' + (180 - a - b) + '°.' };
  }
  function geoSupp() {
    var a = ri(20, 160), comp = Math.random() < 0.4;
    if (comp) a = ri(10, 80);
    return { q: comp ? 'Find the complement' : 'Find the supplement', eq: comp ? 'An angle measures ' + a + '°. Its complement?' : 'An angle measures ' + a + '°. Its supplement?', ans: String((comp ? 90 : 180) - a),
      hint: comp ? 'Complementary angles add to 90°.' : 'Supplementary angles add to 180°.', why: (comp ? 90 : 180) + ' ' + M + ' ' + a + ' = ' + ((comp ? 90 : 180) - a) + '°.' };
  }
  function geoPolygon() {
    var n = ri(5, 10), name = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' }[n];
    return { q: 'Sum of the angles', eq: (n === 8 ? 'An ' : 'A ') + name + ' has ' + n + ' sides. What do its angles add up to?', ans: String((n - 2) * 180),
      hint: 'Sum of angles = (sides − 2) × 180°.', why: '(' + n + ' ' + M + ' 2) × 180 = ' + (n - 2) + ' × 180 = ' + ((n - 2) * 180) + '°.' };
  }

  /* A missing angle inside a polygon, and one corner of a regular one. */
  function geoPolyMissing() {
    var n = ri(4, 6), name = { 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon' }[n], sum = (n - 2) * 180, base = Math.round(sum / n), a = [], left = sum, i;
    for (i = 0; i < n - 1; i++) { var v = base + ri(-18, 18); a.push(v); left -= v; }
    if (left < 40 || left > 175) return geoPolyMissing();
    return { q: 'Find the missing angle', eq: 'A ' + name + ' (' + n + ' sides) has angles ' + a.join('°, ') + '° and x°.', ans: String(left),
      hint: 'First find what all the angles of a ' + name + ' add up to.', why: 'All ' + n + ' add to ' + sum + '°, so x = ' + sum + ' ' + M + ' ' + (sum - left) + ' = ' + left + '°.' };
  }
  function geoRegular() {
    var n = [5, 6, 8, 9, 10, 12][ri(0, 5)], name = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' }[n], each = (n - 2) * 180 / n;
    return { q: 'Find each angle', eq: 'A regular ' + name + ' has ' + n + ' equal sides. How big is one angle?', ans: String(each),
      hint: 'Find the total of all the angles, then share it equally.', why: '(' + n + ' ' + M + ' 2) × 180 = ' + ((n - 2) * 180) + '°, and ' + ((n - 2) * 180) + ' ÷ ' + n + ' = ' + each + '°.' };
  }

  /* Percent error, whole-number percents of the true amount (Jan 1). */
  function peCase() {
    for (;;) { var t = [20, 25, 40, 50, 80, 200, 250, 400, 500][ri(0, 8)], p = [2, 4, 5, 8, 10, 20][ri(0, 5)], d = t * p / 100; if (d === Math.round(d) && d !== p) return { t: t, p: p, d: d, m: Math.random() < 0.5 ? t + d : t - d }; }
  }
  function peFind() {
    var c = peCase();
    return { q: 'Find the percent error', eq: 'Measured ' + c.m + ', true value ' + c.t + '.', ans: String(c.p),
      hint: 'Compare how far off it is with the true value.', why: 'It is ' + c.d + ' off, and ' + c.d + ' ÷ ' + c.t + ' = ' + (c.p / 100) + ', so the percent error is ' + c.p + '%.' };
  }
  function peBand() {
    var c = peCase();
    return { q: 'How far off is allowed?', eq: 'A ' + c.t + ' g packet may be off by ' + c.p + '%. How many grams is that?', ans: String(c.d),
      hint: 'Take the percent of the amount on the packet.', why: c.p + '% of ' + c.t + ' = ' + c.d + ' g.' };
  }

  /* ── TRIGONOMETRY (Dec 26) ──────────────────────────────────────────────
     HSG.SRT.C.6-7. Whole-number triangles, so no calculator is needed: a
     trigonometry day used to be filled with "x + 7 = 15". */
  var TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]];
  function tgRatio(fn) {
    var t = pick(TRIPLES), k = ri(1, 3), top = fn === 'cos' ? t[1] : t[0], bot = fn === 'tan' ? t[1] : t[2];
    var names = { sin: 'opposite ÷ hypotenuse', cos: 'adjacent ÷ hypotenuse', tan: 'opposite ÷ adjacent' };
    return { q: 'Find the ratio', eq: 'Right triangle, seen from angle A: opposite ' + t[0] * k + ', adjacent ' + t[1] * k + ', hypotenuse ' + t[2] * k + '. ' + fn + ' A = ?', ans: frac(top * k, bot * k),
      hint: 'Write it as a fraction in lowest terms: ' + names[fn] + '.', why: fn + ' A = ' + names[fn] + ' = ' + top * k + '/' + bot * k + (k > 1 ? ' = ' + frac(top, bot) : '') + '.' };
  }
  function tgSin() { return tgRatio('sin'); }
  function tgCos() { return tgRatio('cos'); }
  function tgTan() { return tgRatio('tan'); }
  function tgSide(fn) {
    var t = pick(TRIPLES), k = ri(2, 6), L = { sin: ['opposite side', 'hypotenuse'], cos: ['adjacent side', 'hypotenuse'], tan: ['opposite side', 'adjacent side'] }[fn];
    var a = fn === 'cos' ? t[1] : t[0], b = fn === 'tan' ? t[1] : t[2], down = Math.random() < .5;
    var known = down ? L[0] : L[1], want = down ? L[1] : L[0], n = down ? a : b, m = down ? b : a;
    return { q: 'Find the side', eq: fn + ' A = ' + a + '/' + b + '. The ' + known + ' is ' + n * k + '. Find the ' + want + '.', ans: String(m * k),
      hint: fn + ' A is the ' + L[0] + ' over the ' + L[1] + '.', why: fn + ' A = ' + a + '/' + b + ', and ' + n + ' became ' + n * k + ' (times ' + k + '), so the ' + want + ' is ' + m + ' × ' + k + ' = ' + m * k + '.' };
  }
  function tgSideSin() { return tgSide('sin'); }
  function tgSideCos() { return tgSide('cos'); }
  function tgSideTan() { return tgSide('tan'); }
  function tgCo() {
    var a = ri(10, 80); if (a === 45) a = 40;
    var s = Math.random() < .5;
    return { q: 'Solve for x', eq: (s ? 'sin ' : 'cos ') + a + '° = ' + (s ? 'cos ' : 'sin ') + 'x°', ans: String(90 - a),
      hint: 'The two sharp angles of a right triangle add up to 90°. The side opposite one is adjacent to the other.', why: '90 ' + M + ' ' + a + ' = ' + (90 - a) + '. The side opposite one sharp angle is adjacent to the other, so the sine of one is the cosine of the other.' };
  }

  /* ── SEQUENCES (Dec 28) ─────────────────────────────────────────────────
     HSF.BF.A.2, HSF.LE.A.2. A sequences day was filled with "x + 7 = 15". The
     start is never the change or twice it, or "one change for every term" and
     "term 20 is twice term 10" would come out right. */
  function sqA() { var a, d; do { a = ri(2, 30); d = pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]); if (d < 0) a += 40; } while (a === d || a === 2 * d); return { a: a, d: d, at: function (n) { return a + d * (n - 1); } }; }
  function sqG() { var a, r; do { a = ri(1, 7); r = pick([2, 3, 4, 5]); } while (a === r); return { a: a, r: r, at: function (n) { return a * Math.pow(r, n - 1); } }; }
  function sqList(s, n) { var o = []; for (var i = 1; i <= n; i++) o.push(s.at(i)); return o.join(', '); }
  function sqBy(d) { return d < 0 ? 'goes down by ' + (-d) : 'goes up by ' + d; }
  function sqNext() { var s = sqA(); return { q: 'Find the next number', eq: sqList(s, 4) + ', ...', ans: String(s.at(5)), hint: 'How far is it from one number to the next?', why: 'Each number ' + sqBy(s.d) + ', so after ' + s.at(4) + ' comes ' + s.at(5) + '.' }; }
  function sqGap() { var s = sqA(), k = ri(2, 4), o = []; for (var i = 1; i <= 5; i++) o.push(i === k ? '__' : s.at(i)); return { q: 'Find the missing number', eq: o.join(', '), ans: String(s.at(k)), hint: 'Look at two numbers that are side by side.', why: 'Each number ' + sqBy(s.d) + ', so the missing one is ' + s.at(k) + '.' }; }
  function sqDiff() { var s = sqA(); return { q: 'Find the common difference', eq: sqList(s, 4) + ', ...', ans: String(s.d), hint: 'Take one number away from the number after it. It can be negative.', why: s.at(2) + ' ' + M + ' ' + s.at(1) + ' = ' + sg(s.d) + '.' }; }
  function sqNth() { var s = sqA(), n = ri(8, 20); return { q: 'Find term ' + n, eq: sqList(s, 4) + ', ...', ans: String(s.at(n)), hint: 'Term 1 is ' + s.a + '. The change happens ' + (n - 1) + ' times after that.', why: 'From term 1 to term ' + n + ' is ' + (n - 1) + ' steps: ' + s.a + (s.d < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(s.d) + ' × ' + (n - 1) + ' = ' + sg(s.at(n)) + '.' }; }
  function sqWhich() { var s = sqA(), n = ri(9, 25), v = s.at(n); if (v < 1) { n = 7; v = s.at(n); } return { q: 'Which term is it?', eq: sqList(s, 4) + ', ... Which term is ' + v + '?', ans: String(n), hint: 'How many steps is it from ' + s.a + ' to ' + v + '? Then remember that ' + s.a + ' is term 1.', why: 'From ' + s.a + ' to ' + v + ' is ' + Math.abs(v - s.a) + ', which is ' + (n - 1) + ' steps of ' + Math.abs(s.d) + '. Term 1 comes before any step, so it is term ' + n + '.' }; }
  function sqRule() { var a = ri(3, 20), d = ri(2, 9), n = ri(5, 20), def = 'a(n) = ' + a + ' + ' + d + '(n ' + M + ' 1). Find a(' + n + ').'; return { same: true, q: def, eq: def, ans: String(a + d * (n - 1)), hint: 'Put the number in place of n. Brackets first.', why: a + ' + ' + d + ' × ' + (n - 1) + ' = ' + (a + d * (n - 1)) + '.' }; }
  function sgNext() { var s = sqG(); return { q: 'Find the next number', eq: sqList(s, 4) + ', ...', ans: String(s.at(5)), hint: 'What is each number multiplied by to get the next?', why: 'Each number is ' + s.r + ' times the one before: ' + s.at(4) + ' × ' + s.r + ' = ' + s.at(5) + '.' }; }
  function sgGap() { var s = sqG(), k = ri(2, 4), o = []; for (var i = 1; i <= 5; i++) o.push(i === k ? '__' : s.at(i)); return { q: 'Find the missing number', eq: o.join(', '), ans: String(s.at(k)), hint: 'Look at two numbers side by side. What is the first multiplied by?', why: 'Each number is ' + s.r + ' times the one before, so the missing one is ' + s.at(k) + '.' }; }
  function sgRatio() { var s = sqG(); return { q: 'Find the common ratio', eq: sqList(s, 4) + ', ...', ans: String(s.r), hint: 'Divide one number by the number before it.', why: s.at(2) + ' ÷ ' + s.at(1) + ' = ' + s.r + '.' }; }
  function sgNth() { var s = sqG(), n = s.r === 2 ? ri(6, 8) : s.r === 3 ? 6 : 5; return { q: 'Find term ' + n, eq: sqList(s, 3) + ', ...', ans: String(s.at(n)), hint: 'Keep multiplying by the same number until you reach term ' + n + '.', why: s.a + ' × ' + s.r + '^' + (n - 1) + ' = ' + s.at(n) + '.' }; }
  function sgWhich() { var s = sqG(), n = s.r === 2 ? ri(6, 9) : ri(5, 6); return { q: 'Which term is it?', eq: sqList(s, 3) + ', ... Which term is ' + s.at(n) + '?', ans: String(n), hint: 'Keep going until you reach it, counting the terms.', why: 'Multiplying by ' + s.r + ' again and again from ' + s.a + ' reaches ' + s.at(n) + ' at term ' + n + '.' }; }
  function sgRule() { var a = ri(2, 6), r = ri(2, 4), n = r === 2 ? ri(4, 7) : ri(3, 5), def = 'a(n) = ' + a + ' * ' + r + '^(n ' + M + ' 1). Find a(' + n + ').'; return { same: true, q: def, eq: def, ans: String(a * Math.pow(r, n - 1)), hint: 'Put the number in place of n. Work out the power before you multiply.', why: r + '^' + (n - 1) + ' = ' + Math.pow(r, n - 1) + ', and ' + a + ' × ' + Math.pow(r, n - 1) + ' = ' + (a * Math.pow(r, n - 1)) + '.' }; }
  function wpRows() {
    var a = ri(11, 24), d = ri(2, 5), n = ri(8, 20), t = a + d * (n - 1);
    return { scenario: 'The front row of a hall has ' + a + ' seats. Each row behind it has ' + d + ' more than the row in front.',
      question: 'How many seats are in row ' + n + '?',
      steps: [st('Multiply ' + d + ' by ' + (n - 1) + ', the rows after row 1.', d * (n - 1), 'seats', 'Row 1 has no extra seats yet.'),
              st('Add {1} and ' + a + '.', t, 'seats', 'Row 1 already had ' + a + '.')],
      answer: String(t), hint: 'Row 1 has ' + a + '. The extra seats start in row 2.',
      explanation: 'Row ' + n + ' is ' + (n - 1) + ' rows after row 1: ' + d + ' × ' + (n - 1) + ' = ' + (d * (n - 1)) + ' extra seats, and ' + a + ' + ' + (d * (n - 1)) + ' = ' + t + '.' };
  }
  function wpDoubling() {
    var a = ri(3, 9), t = a * 8;
    return { scenario: a + ' people hear some news on Monday. Each day after that, twice as many people hear it as the day before.',
      question: 'How many hear it on Thursday?',
      steps: [st('Multiply ' + a + ' by 2 for Tuesday.', a * 2, 'people', 'Twice as many as Monday.'), st('Multiply {1} by 2 for Wednesday.', a * 4, 'people', 'Twice as many as Tuesday.'), st('Multiply {2} by 2 for Thursday.', t, 'people', 'Twice as many as Wednesday.')],
      answer: String(t), hint: 'Go one day at a time.', explanation: 'Monday ' + a + ', Tuesday ' + a * 2 + ', Wednesday ' + a * 4 + ', Thursday ' + t + '.' };
  }

  /* Adding or taking away unlike fractions, counted in same-size pieces, so
     every step has a whole-number answer the step boxes can grade. */
  function wpPieces() {
    var p = pick([[1, 2, 1, 3, 6, 'sixths'], [3, 4, 2, 3, 12, 'twelfths'], [4, 5, 1, 2, 10, 'tenths'], [2, 3, 3, 5, 15, 'fifteenths'], [3, 4, 2, 5, 20, 'twentieths'], [3, 4, 1, 6, 12, 'twelfths'], [5, 6, 1, 4, 12, 'twelfths'], [3, 4, 5, 8, 8, 'eighths']]);
    var x = p[0] + '/' + p[1], y = p[2] + '/' + p[3], a = p[0] * p[4] / p[1], b = p[2] * p[4] / p[3], add = Math.random() < .5, t = add ? a + b : a - b, one = p[5];
    return { scenario: add ? 'A recipe takes ' + x + ' cup of oats and ' + y + ' cup of raisins.' : 'A jar holds ' + x + ' cup of honey. A recipe uses ' + y + ' cup of it.',
      question: add ? 'How many ' + one + ' of a cup is that in all?' : 'How many ' + one + ' of a cup are left?',
      steps: [st('Write ' + x + ' as ' + one + '. How many ' + one + ' is it?', a, one, 'One whole cup is ' + p[4] + ' ' + one + '.'),
              st('Write ' + y + ' as ' + one + '. How many ' + one + ' is it?', b, one, 'One whole cup is ' + p[4] + ' ' + one + '.'),
              st(add ? 'Add {1} and {2}.' : 'Subtract {2} from {1}.', t, one, 'The pieces are the same size now, so count them.')],
      answer: String(t), hint: 'You can only count pieces together when they are the same size.',
      explanation: x + ' = ' + a + '/' + p[4] + ' and ' + y + ' = ' + b + '/' + p[4] + ', so ' + (add ? 'together that is ' : 'what is left is ') + t + '/' + p[4] + ' of a cup.' };
  }

  /* ── DATA AND PROBABILITY ─────────────────────────────────────────────── */
  function list(n, lo, hi) { var a = []; for (var i = 0; i < n; i++) a.push(ri(lo, hi)); return a; }
  function statMean() {
    var n = ri(4, 6), a = list(n, 2, 15), s = a.reduce(function (x, y) { return x + y; }, 0);
    var adj = (n - (s % n)) % n; a[0] += adj; s += adj;
    return { q: 'Find the mean', eq: a.join(', '), ans: String(s / n),
      hint: 'Add them all up, then divide by how many there are.',
      why: 'The numbers add up to ' + s + '. There are ' + n + ' of them: ' + s + ' ÷ ' + n + ' = ' + (s / n) + '.' };
  }
  function statMedian() {
    var n = pick([5, 7]), a = list(n, 2, 30);
    var sorted = a.slice().sort(function (x, y) { return x - y; });
    return { q: 'Find the median', eq: a.join(', '), ans: String(sorted[(n - 1) / 2]),
      hint: 'Put them in order first. The median is the middle one.',
      why: 'In order: ' + sorted.join(', ') + '. The middle one is ' + sorted[(n - 1) / 2] + '.' };
  }
  function statMedianEven() {
    var a = list(6, 2, 30), sorted = a.slice().sort(function (x, y) { return x - y; });
    if ((sorted[2] + sorted[3]) % 2) { sorted[3]++; a = sorted.slice(); a.sort(function () { return Math.random() - .5; }); sorted = a.slice().sort(function (x, y) { return x - y; }); }
    var med = (sorted[2] + sorted[3]) / 2;
    return { q: 'Find the median', eq: a.join(', '), ans: String(med),
      hint: 'With an even count, take the two middle numbers and find halfway between them.',
      why: 'In order: ' + sorted.join(', ') + '. The middle two are ' + sorted[2] + ' and ' + sorted[3] + ', and halfway between is ' + med + '.' };
  }
  function statMode() {
    var m = ri(2, 20), a = [], v;
    while (a.length < 4) { v = ri(1, 25); if (v !== m && a.indexOf(v) === -1) a.push(v); }
    a.push(m, m, m);
    a.sort(function () { return Math.random() - .5; });
    return { q: 'Find the mode', eq: a.join(', '), ans: String(m),
      hint: 'The mode is the number that appears most often.',
      why: m + ' appears three times, more than any other number.' };
  }
  function statRange() {
    var a = list(6, 1, 40), mx = Math.max.apply(null, a), mn = Math.min.apply(null, a);
    return { q: 'Find the range', eq: a.join(', '), ans: String(mx - mn),
      hint: 'Range = biggest − smallest.',
      why: 'The biggest is ' + mx + ' and the smallest is ' + mn + ': ' + mx + ' ' + M + ' ' + mn + ' = ' + (mx - mn) + '.' };
  }
  function statMissing() {
    var n = ri(4, 6), mean = ri(6, 20), a = list(n - 1, mean - 4, mean + 4);
    var last = mean * n - a.reduce(function (x, y) { return x + y; }, 0);
    if (last < 0 || last > 60) { a = []; for (var i = 0; i < n - 1; i++) a.push(mean); last = mean; }
    return { q: 'Find the missing number', eq: 'The mean of ' + n + ' numbers is ' + mean + '. The others are ' + a.join(', ') + '. What is the last one?', ans: String(last),
      hint: 'The numbers must add up to the mean times how many there are.',
      why: 'They must add up to ' + mean + ' × ' + n + ' = ' + (mean * n) + '. The known ones add to ' + (mean * n - last) + ', so the last is ' + last + '.' };
  }
  function statProb() {
    var r = ri(2, 8), b = ri(2, 8), thing = pick([['red', 'blue', 'marbles in a bag'], ['green', 'yellow', 'counters in a cup'], ['black', 'white', 'socks in a drawer']]);
    var which = Math.random() < 0.5;
    var n = which ? r : b;
    return { q: 'Find the probability', eq: 'There are ' + r + ' ' + thing[0] + ' and ' + b + ' ' + thing[1] + ' ' + thing[2] + '. One is picked at random. P(' + (which ? thing[0] : thing[1]) + ')?', ans: frac(n, r + b),
      hint: 'Probability = favourable outcomes ÷ all outcomes. Simplify.',
      why: n + ' of the ' + (r + b) + ' are ' + (which ? thing[0] : thing[1]) + ', so ' + n + '/' + (r + b) + (frac(n, r + b) !== n + '/' + (r + b) ? ' = ' + frac(n, r + b) : '') + '.' };
  }

  /* Dec 29. Probability had no family: a probability day was filled with means
     and medians, and a compound-events day with "x + 7 = 15". */
  var BAGS2 = [['red', 'blue', 'marbles in a bag'], ['green', 'yellow', 'counters in a cup'], ['black', 'white', 'socks in a drawer']];
  function prNot() {
    var a = ri(2, 9), b = ri(2, 9), t = pick(BAGS2), n = a + b;
    return { q: 'Find the probability', eq: 'There are ' + a + ' ' + t[0] + ' and ' + b + ' ' + t[1] + ' ' + t[2] + '. One is picked at random. P(not ' + t[0] + ')?', ans: frac(b, n),
      hint: 'Count everything that is NOT ' + t[0] + ', out of all of them.',
      why: b + ' of the ' + n + ' are not ' + t[0] + ', so ' + b + '/' + n + (frac(b, n) !== b + '/' + n ? ' = ' + frac(b, n) : '') + '.' };
  }
  function prExpect() {
    var d = pick([4, 5, 6, 8, 10]), n = ri(1, 3), k = ri(4, 12);
    if (gcd(n, d) !== 1) n = 1;
    var s = pick([['of winning a game', 'games', 'wins'], ['of rain on a day', 'days', 'rainy days'], ['of a spinner landing on red', 'tries', 'reds']]);
    return { q: 'Find how many to expect', eq: 'The chance ' + s[0] + ' is ' + n + '/' + d + '. How many ' + s[2] + ' would you expect in ' + d * k + ' ' + s[1] + '?', ans: String(n * k),
      hint: 'Take that fraction of ' + d * k + '.', why: n + '/' + d + ' of ' + d * k + ' is ' + d * k + ' ÷ ' + d + ' × ' + n + ' = ' + n * k + '.' };
  }
  function prTried() {
    var n = pick([20, 30, 40, 50, 60]), a = ri(3, n - 5), w = pick(['A dropped cup landed upright', 'A shot went in', 'A bus came late']);
    return { q: 'Find the probability', eq: w + '. That happened ' + a + ' times in ' + n + ' tries. What is the experimental probability?', ans: frac(a, n),
      hint: 'How many times it happened, out of all the tries. Simplify.', why: a + ' out of ' + n + ' is ' + a + '/' + n + (frac(a, n) !== a + '/' + n ? ' = ' + frac(a, n) : '') + '.' };
  }
  function prCoinCube() {
    var c = pick(['heads', 'tails']), k = ri(1, 6), g = ri(2, 4), e = pick([['a ' + k, 1], ['an even number', 3], ['an odd number', 3], ['a number greater than ' + g, 6 - g]]);
    return { q: 'Find the probability', eq: 'You flip a coin and roll a number cube. P(' + c + ' and ' + e[0] + ')?', ans: frac(e[1], 12),
      hint: 'There are 2 × 6 = 12 equally likely results. How many of them fit?',
      why: 'There are 2 × 6 = 12 results, and ' + e[1] + (e[1] === 1 ? ' has ' : ' have ') + c + ' and ' + e[0] + ': ' + e[1] + '/12' + (frac(e[1], 12) !== e[1] + '/12' ? ' = ' + frac(e[1], 12) : '') + '.' };
  }
  function prCoins() {
    var e = pick([['two heads', 1], ['two tails', 1], ['one of each', 2], ['at least one head', 3]]);
    return { q: 'Find the probability', eq: 'Two coins are flipped. P(' + e[0] + ')?', ans: frac(e[1], 4),
      hint: 'List them: HH, HT, TH, TT. How many fit?', why: 'Of HH, HT, TH and TT, ' + e[1] + (e[1] === 1 ? ' fits' : ' fit') + ', so ' + e[1] + '/4' + (e[1] === 2 ? ' = 1/2' : '') + '.' };
  }
  function prBagTwice() {
    var a = ri(1, 5), b = ri(1, 5), t = pick(BAGS2), n = a + b, x = pick([0, 1]), y = pick([0, 1]), v = [a, b], top = v[x] * v[y];
    return { q: 'Find the probability', eq: 'A bag has ' + a + ' ' + t[0] + ' and ' + b + ' ' + t[1] + ' counters. One is picked, put back, and one is picked again. P(' + t[x] + ', then ' + t[y] + ')?', ans: frac(top, n * n),
      hint: 'It is put back, so both picks have the same chances. Multiply them.',
      why: v[x] + '/' + n + ' × ' + v[y] + '/' + n + ' = ' + top + '/' + n * n + (frac(top, n * n) !== top + '/' + n * n ? ' = ' + frac(top, n * n) : '') + '.' };
  }
  function prWays() {
    var a = ri(2, 6), b = ri(2, 6), c = ri(2, 4), t = pick([['shirts', 'trousers', 'hats', 'outfits', 'You have'], ['breads', 'fillings', 'drinks', 'lunches', 'A cafe has'], ['colours', 'sizes', 'styles', 'bikes', 'A shop has']]), three = Math.random() < .5;
    return { q: 'Count the outcomes', eq: t[4] + ' ' + a + ' ' + t[0] + (three ? ', ' : ' and ') + b + ' ' + t[1] + (three ? ' and ' + c + ' ' + t[2] : '') + ', and you pick one of each. How many different ' + t[3] + ' are there?', ans: String(a * b * (three ? c : 1)),
      hint: 'Every choice of one goes with every choice of the next: multiply.', why: a + ' × ' + b + (three ? ' × ' + c : '') + ' = ' + a * b * (three ? c : 1) + '.' };
  }

  /* ── NUMBER THEORY AND ROUNDING ───────────────────────────────────────── */
  function ntGcf() {
    var g = ri(2, 9), a = ri(2, 6), b = ri(2, 8);
    while (gcd(a, b) !== 1 || a === b) b++;
    return { q: 'Greatest common factor', eq: 'Greatest common factor of ' + (g * a) + ' and ' + (g * b), ans: String(g),
      hint: 'List the factors of each and pick the biggest one they share.', why: 'The biggest number that divides both ' + (g * a) + ' and ' + (g * b) + ' is ' + g + '.' };
  }
  function ntLcm() {
    var a = ri(2, 9), b = ri(2, 9);
    while (a === b) b = ri(2, 9);
    var L = lcm(a, b);
    return { q: 'Least common multiple', eq: 'Least common multiple of ' + a + ' and ' + b, ans: String(L),
      hint: 'List the multiples of each until one matches.', why: 'The smallest number in both times tables is ' + L + '.' };
  }
  function ntFactors() {
    var n = pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 45, 48]), c = 0;
    for (var i = 1; i <= n; i++) if (n % i === 0) c++;
    return { q: 'Count the factors', eq: 'How many factors does ' + n + ' have?', ans: String(c),
      hint: 'Factors come in pairs: 1 and the number, then 2 and its partner, and so on.', why: n + ' has ' + c + ' factors.' };
  }
  function ntRound() {
    var places = pick([['tenth', 1], ['hundredth', 2]]), v = ri(1000, 9999) / 1000;
    var s = v.toFixed(3), r = (Math.round(v * Math.pow(10, places[1])) / Math.pow(10, places[1])).toFixed(places[1]);
    return { q: 'Round the number', eq: 'Round ' + s + ' to the nearest ' + places[0], ans: dec(Math.round(parseFloat(r) * Math.pow(10, places[1])), places[1]),
      hint: 'Look at the digit after the place you are rounding to. 5 or more rounds up.', why: 'Rounded to the nearest ' + places[0] + ', ' + s + ' becomes ' + r + '.' };
  }
  function ntRoundWhole() {
    var p = pick([['ten', 10], ['hundred', 100], ['thousand', 1000]]), n = ri(1001, 98999);
    var r = Math.round(n / p[1]) * p[1];
    return { q: 'Round the number', eq: 'Round ' + n + ' to the nearest ' + p[0], ans: String(r),
      hint: 'Look at the digit to the right of the place you are rounding to.', why: n + ' is closest to ' + r + '.' };
  }

  /* ── MORE ALGEBRA: multi-step, both sides, two-variable ───────────────── */
  function msDist() {
    var a = ri(2, 6), b = ri(1, 9), x = ri(1, 10);
    return { q: 'Solve for x', eq: a + '(x + ' + b + ') = ' + (a * (x + b)), ans: String(x),
      hint: 'Either expand the bracket first, or divide both sides by ' + a + '.',
      why: 'Divide both sides by ' + a + ': x + ' + b + ' = ' + (x + b) + '. Subtract ' + b + ': x = ' + x + '.' };
  }
  function msBoth() {
    var c = ri(1, 5), a = c + ri(1, 5), x = ri(1, 10), b = ri(1, 12);
    var d = a * x + b - c * x;
    return { q: 'Solve for x', eq: lin(a, 'x', b) + ' = ' + lin(c, 'x', d), ans: String(x),
      hint: 'Get every x on one side first.',
      why: 'Subtract ' + co(c) + 'x from both sides: ' + co(a - c) + 'x + ' + b + ' = ' + d + '. Subtract ' + b + ': ' + co(a - c) + 'x = ' + (d - b) + '. Divide by ' + (a - c) + ': x = ' + x + '.' };
  }
  function msNeg() {
    var a = ri(2, 7), b = ri(1, 15), x = ri(-4, 8);
    return { q: 'Solve for x', eq: M + a + 'x ' + (b < 0 ? M : '+') + ' ' + Math.abs(b) + ' = ' + sg(-a * x + b), ans: String(x),
      hint: 'Undo the adding or subtracting first, then divide by the negative.',
      why: 'Subtract ' + b + ' from both sides: ' + M + a + 'x = ' + sg(-a * x) + '. Divide by ' + M + a + ': x = ' + sg(x) + '.' };
  }
  function msDivStep() {
    var a = ri(2, 6), b = ri(1, 9), x = a * ri(1, 8);
    return { q: 'Solve for x', eq: 'x/' + a + ' + ' + b + ' = ' + (x / a + b), ans: String(x),
      hint: 'Subtract ' + b + ', then multiply both sides by ' + a + '.',
      why: 'Subtract ' + b + ': x/' + a + ' = ' + (x / a) + '. Multiply by ' + a + ': x = ' + x + '.' };
  }
  function msTwoDist() {
    var a = ri(2, 5), b = ri(2, 5), c = ri(1, 7), d = ri(1, 9), x = ri(1, 8);
    var e = a * (b * x - c) + d;
    return { q: 'Solve for x', eq: a + '(' + co(b) + 'x ' + M + ' ' + c + ') + ' + d + ' = ' + e, ans: String(x),
      hint: 'Subtract ' + d + ', divide by ' + a + ', then undo the rest.',
      why: 'Subtract ' + d + ': ' + a + '(' + co(b) + 'x ' + M + ' ' + c + ') = ' + (e - d) + '. Divide by ' + a + ': ' + co(b) + 'x ' + M + ' ' + c + ' = ' + (e - d) / a + '. Add ' + c + ' and divide by ' + b + ': x = ' + x + '.' };
  }
  function evalTwo() {
    var a = ri(2, 6), b = ri(2, 6), x = ri(1, 7), y = ri(1, 7);
    return { q: 'Evaluate', eq: a + 'x + ' + b + 'y when x = ' + x + ' and y = ' + y, ans: String(a * x + b * y),
      hint: 'Put each number in place of its letter.',
      why: a + '(' + x + ') + ' + b + '(' + y + ') = ' + (a * x) + ' + ' + (b * y) + ' = ' + (a * x + b * y) + '.' };
  }
  function evalPower() {
    var a = ri(2, 5), x = ri(2, 5), b = ri(1, 9);
    return { q: 'Evaluate', eq: a + 'x^2 + ' + b + ' when x = ' + x, ans: String(a * x * x + b),
      hint: 'Square first, then multiply, then add.',
      why: x + '^2 = ' + (x * x) + '. ' + a + ' × ' + (x * x) + ' = ' + (a * x * x) + '. ' + (a * x * x) + ' + ' + b + ' = ' + (a * x * x + b) + '.' };
  }
  function fnEval() {
    var a = nz(-4, 6), b = ri(-8, 9), x = ri(-3, 7);
    var def = 'f(x) = ' + lin(a, 'x', b);
    return { same: true, q: def + '. Find f(' + sg(x) + ').', eq: def + '. Find f(' + sg(x) + ').', ans: String(a * x + b),
      hint: 'Put the number in place of x.',
      why: 'f(' + sg(x) + ') = ' + co(a) + '(' + sg(x) + ')' + plus(b) + ' = ' + sg(a * x + b) + '.' };
  }
  function fnSquare() {
    var c = ri(1, 9), x = ri(2, 7);
    return { same: true, q: 'g(x) = x^2 ' + M + ' ' + c + '. Find g(' + x + ').', eq: 'g(x) = x^2 ' + M + ' ' + c + '. Find g(' + x + ').', ans: String(x * x - c),
      hint: 'Square the number, then subtract.', why: 'g(' + x + ') = ' + x + '^2 ' + M + ' ' + c + ' = ' + (x * x) + ' ' + M + ' ' + c + ' = ' + (x * x - c) + '.' };
  }

  /* ══ WORD PROBLEMS ══════════════════════════════════════════════════════ */
  function st(prompt, answer, unit, hint) { return { prompt: prompt, answer: String(answer), unit: unit || '', hint: hint || '' }; }

  function wpTickets() {
    var adult = ri(6, 14), child = ri(3, adult - 2), kids = ri(2, 5), adults = ri(2, 5);
    var cost = child * kids, T = cost + adult * adults;
    return { scenario: 'A family goes to the cinema. Adult tickets are $' + adult + ' and child tickets are $' + child + '. They buy ' + kids + ' child tickets and some adult tickets, and pay $' + T + ' in all.',
      question: 'How many adult tickets did they buy?',
      steps: [st('Multiply ' + kids + ' by ' + child + ' to find the child ticket cost.', cost, 'dollars', 'Each child ticket costs $' + child + '.'),
              st('Subtract {1} from ' + T + '.', T - cost, 'dollars', 'What is left was spent on adult tickets.'),
              st('Divide {2} by ' + adult + ' to find the adult tickets.', adults, 'tickets', 'Each adult ticket costs $' + adult + '.')],
      answer: String(adults), hint: 'Take the child tickets away first, then divide what is left by the adult price.',
      explanation: kids + ' child tickets cost $' + cost + '. That leaves $' + (T - cost) + ' for adults, and $' + (T - cost) + ' ÷ $' + adult + ' = ' + adults + ' adult tickets.' };
  }
  function wpGarden() {
    var l = ri(5, 14), w = ri(3, 10), c = ri(2, 6), p = 2 * (l + w);
    return { scenario: 'A rectangular garden is ' + l + ' m long and ' + w + ' m wide. Fencing costs $' + c + ' a metre and goes all the way round the garden.',
      question: 'How much does the fencing cost?',
      steps: [st('Add ' + l + ' and ' + w + '.', l + w, 'metres', 'That is one length plus one width.'),
              st('Multiply {1} by 2 to find the distance round the garden.', p, 'metres', 'A rectangle has two lengths and two widths.'),
              st('Multiply {2} by ' + c + ' to find the cost.', p * c, 'dollars', 'Each metre costs $' + c + '.')],
      answer: String(p * c), hint: 'Find the distance round the garden first, then multiply by the price of a metre.',
      explanation: 'The distance round is 2 × (' + l + ' + ' + w + ') = ' + p + ' m. At $' + c + ' a metre the fencing costs $' + (p * c) + '.' };
  }
  function wpTax() {
    var rate = pick([4, 5, 8, 10]), meal = 25 * ri(2, 8), tax = meal * rate / 100;
    while (tax !== Math.round(tax)) { meal += 25; tax = meal * rate / 100; }
    return { scenario: 'A meal costs $' + meal + ' before tax. Sales tax is ' + rate + '%.',
      question: 'What is the price including tax?',
      steps: [st('Find ' + rate + '% of ' + meal + '.', tax, 'dollars', rate + '% means ' + rate + ' out of every 100.'),
              st('Add {1} and ' + meal + ' to get the final price.', meal + tax, 'dollars', 'The tax is added to the price.')],
      answer: String(meal + tax), hint: 'Work out the tax first, then add it on.',
      explanation: rate + '% of $' + meal + ' is $' + tax + ', so the meal costs $' + meal + ' + $' + tax + ' = $' + (meal + tax) + '.' };
  }
  function wpInterest() {
    var P = 100 * ri(2, 10), r = ri(2, 8), t = ri(2, 5), one = P * r / 100;
    return { scenario: 'Ines puts $' + P + ' in a savings account that pays ' + r + '% simple interest a year. She leaves it for ' + t + ' years.',
      question: 'How much interest does she earn?',
      steps: [st('Find ' + r + '% of ' + P + '.', one, 'dollars', 'That is one year of interest.'),
              st('Multiply {1} by ' + t + ' for the years.', one * t, 'dollars', 'The same amount is earned every year.')],
      answer: String(one * t), hint: 'Find one year of interest, then multiply by the number of years.',
      explanation: r + '% of $' + P + ' is $' + one + ' a year. Over ' + t + ' years that is $' + (one * t) + '.' };
  }
  function wpTrip() {
    var s = 10 * ri(4, 9), h = ri(2, 5), extra = 5 * ri(4, 20);
    return { scenario: 'A car drives at ' + s + ' km/h for ' + h + ' hours. Then it drives ' + extra + ' km more along the same road.',
      question: 'How far does the car travel altogether?',
      steps: [st('Multiply ' + s + ' by ' + h + '.', s * h, 'km', 'Distance = speed × time.'),
              st('Add {1} and ' + extra + '.', s * h + extra, 'km', 'Join the two parts of the trip.')],
      answer: String(s * h + extra), hint: 'Use distance = speed × time for the first part, then add the rest.',
      explanation: s + ' km/h × ' + h + ' h = ' + (s * h) + ' km, and ' + (s * h) + ' + ' + extra + ' = ' + (s * h + extra) + ' km.' };
  }
  function wpTwoLegs() {
    var s1 = 10 * ri(3, 9), t1 = ri(1, 4), s2 = 10 * ri(3, 9), t2 = ri(1, 4);
    return { scenario: 'A train travels ' + (s1 * t1) + ' km at ' + s1 + ' km/h, then ' + (s2 * t2) + ' km at ' + s2 + ' km/h.',
      question: 'How many hours does the whole journey take?',
      steps: [st('Divide ' + (s1 * t1) + ' by ' + s1 + '.', t1, 'hours', 'Time = distance ÷ speed.'),
              st('Divide ' + (s2 * t2) + ' by ' + s2 + '.', t2, 'hours', 'Do the second part the same way.'),
              st('Add {1} and {2}.', t1 + t2, 'hours', 'Join the two times.')],
      answer: String(t1 + t2), hint: 'Find the time for each part, then add them.',
      explanation: 'First part: ' + t1 + ' h. Second part: ' + t2 + ' h. The journey takes ' + (t1 + t2) + ' hours.' };
  }
  function wpRecipe() {
    var base = ri(2, 5), cookies = 6 * ri(1, 3), f = ri(2, 5), item = pick(['cups of flour', 'eggs', 'spoons of sugar']);
    var want = cookies * f;
    return { scenario: 'A recipe uses ' + base + ' ' + item + ' to make ' + cookies + ' cookies. Maya wants to make ' + want + ' cookies.',
      question: 'How many ' + item + ' does she need?',
      steps: [st('Divide ' + want + ' by ' + cookies + ' to find the scale factor.', f, '', 'How many times bigger is the batch?'),
              st('Multiply ' + base + ' by {1}.', base * f, item, 'Scale the amount up by the same factor.')],
      answer: String(base * f), hint: 'Find how many times bigger the batch is, then scale the amount.',
      explanation: want + ' ÷ ' + cookies + ' = ' + f + ', so she needs ' + base + ' × ' + f + ' = ' + (base * f) + ' ' + item + '.' };
  }
  /* Dec 26: the ratio is given, so no calculator is needed. */
  function wpHill() {
    var tn = pick([2, 3, 4, 5, 6, 8]) / 10, d = 10 * ri(2, 9), who = pick(['A straight ski run', 'A straight hill path', 'A cable car line']);
    var h = Math.round(tn * d), base = 10 * ri(2, 9);
    return { scenario: who + ' rises at an angle whose tangent is ' + tn + '. It starts ' + base + ' m above the sea and goes ' + d + ' m across, measured flat.',
      question: 'How high above the sea is the top?',
      steps: [st('Multiply ' + d + ' by ' + tn + '.', h, 'm', 'The tangent is the height gained over the distance across.'),
              st('Add {1} and ' + base + '.', h + base, 'm', 'It did not start at the sea.')],
      answer: String(h + base), hint: 'Tangent = height gained ÷ distance across.',
      explanation: 'It climbs ' + d + ' × ' + tn + ' = ' + h + ' m. It started at ' + base + ' m, so the top is ' + (h + base) + ' m above the sea.' };
  }
  function wpKite() {
    var sn = pick([5, 6, 7, 8, 9]) / 10, L = 10 * ri(2, 9), hand = pick([1, 2]), h = Math.round(sn * L);
    return { scenario: 'A kite string ' + L + ' m long is pulled straight. It makes an angle with the ground whose sine is ' + sn + '. The hand holding it is ' + hand + ' m above the ground.',
      question: 'How high above the ground is the kite?',
      steps: [st('Multiply ' + L + ' by ' + sn + '.', h, 'm', 'The sine is the height over the length of the string.'),
              st('Add {1} and ' + hand + '.', h + hand, 'm', 'The string starts at the hand, not at the ground.')],
      answer: String(h + hand), hint: 'Sine = height ÷ length of the string.',
      explanation: 'The kite is ' + L + ' × ' + sn + ' = ' + h + ' m above the hand, and the hand is ' + hand + ' m up, so the kite is ' + (h + hand) + ' m above the ground.' };
  }
  function wpConsecutive() {
    var n = ri(5, 40);
    return { scenario: 'Three whole numbers in a row (consecutive numbers) add up to ' + (3 * n) + '.',
      question: 'What is the smallest of the three?',
      steps: [st('Divide ' + (3 * n) + ' by 3 to find the middle number.', n, '', 'The middle number is also the one halfway between the others.'),
              st('Subtract 1 from {1}.', n - 1, '', 'The smallest is one less than the middle.')],
      answer: String(n - 1), hint: 'The middle number is the mean of the three.',
      explanation: (3 * n) + ' ÷ 3 = ' + n + ' is the middle, so the numbers are ' + (n - 1) + ', ' + n + ' and ' + (n + 1) + '. The smallest is ' + (n - 1) + '.' };
  }
  function wpAge() {
    var k = ri(2, 5), young = ri(5, 14), who = pick([['Lena', 'her brother'], ['Omar', 'his sister'], ['Priya', 'her cousin']]);
    var T = young * (k + 1);
    return { scenario: who[0] + ' is ' + k + ' times as old as ' + who[1] + '. Their ages add up to ' + T + '.',
      question: 'How old is ' + who[1] + '?',
      steps: [st('Add 1 and ' + k + ' to count the equal parts.', k + 1, 'parts', who[1].charAt(0).toUpperCase() + who[1].slice(1) + ' is 1 part and ' + who[0] + ' is ' + k + ' parts.'),
              st('Divide ' + T + ' by {1}.', young, 'years', 'Each part is the same size.')],
      answer: String(young), hint: 'Count the parts, then divide the ages between them.',
      explanation: 'There are 1 + ' + k + ' = ' + (k + 1) + ' parts. ' + T + ' ÷ ' + (k + 1) + ' = ' + young + ', so ' + who[1] + ' is ' + young + '.' };
  }
  function wpSavings() {
    var have = ri(5, 40), per = ri(4, 12), weeks = ri(3, 10), goal = have + per * weeks, item = pick(['a bike helmet', 'a game', 'new headphones', 'a skateboard']);
    return { scenario: 'Jo has $' + have + ' and saves $' + per + ' every week. He wants ' + item + ' that costs $' + goal + '.',
      question: 'How many weeks must he save?',
      steps: [st('Subtract ' + have + ' from ' + goal + '.', goal - have, 'dollars', 'He already has some of it.'),
              st('Divide {1} by ' + per + ' to find the weeks.', weeks, 'weeks', 'He saves $' + per + ' a week.')],
      answer: String(weeks), hint: 'Take away what he has, then divide by his weekly saving.',
      explanation: '$' + goal + ' − $' + have + ' = $' + (goal - have) + ' still needed. At $' + per + ' a week that is ' + weeks + ' weeks.' };
  }
  function wpAverage() {
    var a = ri(70, 95), b = ri(70, 95), c = ri(70, 95), target = ri(80, 90);
    var need = target * 4 - (a + b + c);
    if (need < 50 || need > 100) { a = 80; b = 90; c = 76; target = 85; need = 340 - 246; }
    return { scenario: 'Jada scored ' + a + ', ' + b + ' and ' + c + ' on her first three tests. She wants a mean of ' + target + ' over four tests.',
      question: 'What must she score on the fourth test?',
      steps: [st('Add ' + a + ' and ' + b + '.', a + b, 'points', 'Start with the first two scores.'),
              st('Add {1} and ' + c + '.', a + b + c, 'points', 'Now add the third.'),
              st('Multiply ' + target + ' by 4.', target * 4, 'points', 'Four tests at the mean she wants.'),
              st('Subtract {2} from {3}.', need, 'points', 'What is still needed from the fourth test.')],
      answer: String(need), hint: 'Find the points she needs in all, then take away what she has.',
      explanation: 'To average ' + target + ' over 4 tests she needs ' + (target * 4) + ' points. She has ' + (a + b + c) + ', so she needs ' + need + '.' };
  }
  function wpUnits() {
    var m = ri(3, 9), cm = pick([20, 25, 40, 50]);
    while ((m * 100) % cm) m = ri(3, 9);          // a whole number of pieces: 3 m has no 7.5 of 40 cm
    var pieces = m * 100 / cm;
    return { scenario: 'A ribbon is ' + m + ' m long. It is cut into pieces that are each ' + cm + ' cm long.',
      question: 'How many pieces are there?',
      steps: [st('Multiply ' + m + ' by 100 to change metres to centimetres.', m * 100, 'cm', '1 metre is 100 centimetres.'),
              st('Divide {1} by ' + cm + '.', pieces, 'pieces', 'How many ' + cm + ' cm pieces fit?')],
      answer: String(pieces), hint: 'Use the same unit for both lengths first.',
      explanation: m + ' m = ' + (m * 100) + ' cm, and ' + (m * 100) + ' ÷ ' + cm + ' = ' + pieces + ' pieces.' };
  }
  function wpTemperature() {
    var c = 5 * ri(2, 9), nine = c * 9, fifth = nine / 5;
    return { scenario: 'To change degrees Celsius to Fahrenheit you multiply by 9, divide by 5, then add 32. The temperature is ' + c + '°C.',
      question: 'What is the temperature in °F?',
      steps: [st('Multiply ' + c + ' by 9.', nine, '', 'First step of the rule.'),
              st('Divide {1} by 5.', fifth, '', 'Second step of the rule.'),
              st('Add {2} and 32.', fifth + 32, '°F', 'Last step of the rule.')],
      answer: String(fifth + 32), hint: 'Follow the three steps in order.',
      explanation: c + ' × 9 = ' + nine + ', ÷ 5 = ' + fifth + ', + 32 = ' + (fifth + 32) + '°F.' };
  }
  function wpGrowth() {
    var pct = pick([10, 20, 25, 50]), pop = 200 * ri(2, 20), up = pct * pop / 100;
    var place = pick(['town', 'school', 'fan club']);
    return { scenario: 'A ' + place + ' has ' + pop + ' people. Next year it grows by ' + pct + '%.',
      question: 'How many people are there next year?',
      steps: [st('Find ' + pct + '% of ' + pop + '.', up, 'people', 'That is the increase.'),
              st('Add {1} and ' + pop + '.', pop + up, 'people', 'New size = old size + increase.')],
      answer: String(pop + up), hint: 'Find the increase, then add it to the starting number.',
      explanation: pct + '% of ' + pop + ' is ' + up + ', so there are ' + pop + ' + ' + up + ' = ' + (pop + up) + ' people.' };
  }
  function wpSquarePark() {
    var side = ri(5, 40);
    return { scenario: 'A square park has a perimeter of ' + (4 * side) + ' m.',
      question: 'What is the area of the park in square metres?',
      steps: [st('Divide ' + (4 * side) + ' by 4 to find one side.', side, 'metres', 'A square has four equal sides.'),
              st('Multiply {1} by {1}.', side * side, 'm²', 'Area = side × side.')],
      answer: String(side * side), hint: 'Find one side first, then square it.',
      explanation: (4 * side) + ' ÷ 4 = ' + side + ' m per side, and ' + side + ' × ' + side + ' = ' + (side * side) + ' m².' };
  }
  function wpBulk() {
    var pack = pick([6, 8, 10, 12]), price = ri(2, 9), packs = ri(3, 9), need = pack * packs;
    var item = pick(['pencils', 'markers', 'stickers']);
    return { scenario: item.charAt(0).toUpperCase() + item.slice(1) + ' are sold in packs of ' + pack + ' for $' + price + ' a pack. A teacher needs ' + need + '.',
      question: 'How much will the teacher spend?',
      steps: [st('Divide ' + need + ' by ' + pack + ' to find the packs.', packs, 'packs', 'How many packs hold ' + need + '?'),
              st('Multiply {1} by ' + price + '.', packs * price, 'dollars', 'Each pack costs $' + price + '.')],
      answer: String(packs * price), hint: 'Find the number of packs, then multiply by the price of one.',
      explanation: need + ' ÷ ' + pack + ' = ' + packs + ' packs, and ' + packs + ' × $' + price + ' = $' + (packs * price) + '.' };
  }
  function wpChange() {
    var a = ri(2, 5), pa = ri(2, 6), b = ri(2, 5), pb = ri(1, 4), cost = a * pa + b * pb, paid = 5 * (Math.floor(cost / 5) + ri(1, 3));
    return { scenario: 'Eli buys ' + a + ' notebooks at $' + pa + ' and ' + b + ' pens at $' + pb + '. He pays with $' + paid + '.',
      question: 'How much change does he get?',
      steps: [st('Multiply ' + a + ' by ' + pa + '.', a * pa, 'dollars', 'The notebooks.'),
              st('Multiply ' + b + ' by ' + pb + '.', b * pb, 'dollars', 'The pens.'),
              st('Add {1} and {2}.', cost, 'dollars', 'What he spends.'),
              st('Subtract {3} from ' + paid + '.', paid - cost, 'dollars', 'What is left from the bill he paid with.')],
      answer: String(paid - cost), hint: 'Work out the bill first, then take it from the money he paid.',
      explanation: 'The bill is $' + (a * pa) + ' + $' + (b * pb) + ' = $' + cost + '. Change = $' + paid + ' − $' + cost + ' = $' + (paid - cost) + '.' };
  }
  function wpFractionOf() {
    var d = pick([4, 5, 8, 10]), n = ri(1, d - 1), k = ri(2, 8), cls = d * k;
    var verb = pick([['walk to school', 'walk'], ['play sport', 'play sport'], ['bring lunch', 'bring lunch']]);
    return { scenario: 'In a class of ' + cls + ' students, ' + n + '/' + d + ' of them ' + verb[0] + '.',
      question: 'How many students ' + verb[1] + '?',
      steps: [st('Divide ' + cls + ' by ' + d + '.', k, 'students', 'Find one ' + (d === 4 ? 'quarter' : '1/' + d) + ' of the class.'),
              st('Multiply {1} by ' + n + '.', n * k, 'students', 'Take ' + n + ' of those parts.')],
      answer: String(n * k), hint: 'Divide by the bottom of the fraction, then multiply by the top.',
      explanation: cls + ' ÷ ' + d + ' = ' + k + ', and ' + k + ' × ' + n + ' = ' + (n * k) + ' students.' };
  }
  function wpReverse() {
    var p = pick([20, 25, 40]), k = ri(2, 9), O = 20 * k, S = O * (100 - p) / 100;
    return { scenario: 'A bike is on sale at ' + p + '% off. The sale price is $' + S + '.',
      question: 'What was the original price?',
      steps: [st('Subtract ' + p + ' from 100.', 100 - p, 'percent', 'This is the percent of the price you still pay.'),
              st('Divide ' + S + ' by {1}.', S / (100 - p), '', 'This is the price of 1 percent.'),
              st('Multiply {2} by 100.', O, 'dollars', '100 percent is the whole original price.')],
      answer: String(O), hint: 'The sale price is a percent of the original. Find 1% first.',
      explanation: 'You pay ' + (100 - p) + '% of the original. ' + S + ' ÷ ' + (100 - p) + ' = ' + (S / (100 - p)) + ' for 1%, so 100% is $' + O + '.' };
  }
  function wpCoins() {
    var q = ri(2, 8), d = ri(2, 9), val = q * 25 + d * 10;
    return { scenario: 'A jar holds only quarters and dimes. There are ' + q + ' quarters and ' + d + ' dimes.',
      question: 'How many cents are in the jar?',
      steps: [st('Multiply ' + q + ' by 25.', q * 25, 'cents', 'A quarter is 25 cents.'),
              st('Multiply ' + d + ' by 10.', d * 10, 'cents', 'A dime is 10 cents.'),
              st('Add {1} and {2}.', val, 'cents', 'Join the two amounts.')],
      answer: String(val), hint: 'Find the value of each kind of coin, then add.',
      explanation: q + ' quarters are ' + (q * 25) + ' cents and ' + d + ' dimes are ' + (d * 10) + ' cents: ' + val + ' cents.' };
  }
  function wpWork() {
    var rate = ri(3, 9), hrs = ri(3, 8), days = ri(2, 6), items = pick(['boxes', 'cakes', 'toys']);
    return { scenario: 'A bakery packs ' + rate + ' ' + items + ' every hour. It works ' + hrs + ' hours a day for ' + days + ' days.',
      question: 'How many ' + items + ' are packed?',
      steps: [st('Multiply ' + rate + ' by ' + hrs + '.', rate * hrs, items, 'This is one day of packing.'),
              st('Multiply {1} by ' + days + '.', rate * hrs * days, items, 'Repeat it for every day.')],
      answer: String(rate * hrs * days), hint: 'Work out one day first, then multiply by the days.',
      explanation: rate + ' × ' + hrs + ' = ' + (rate * hrs) + ' a day, and ' + (rate * hrs) + ' × ' + days + ' = ' + (rate * hrs * days) + '.' };
  }
  function wpDiscountCoupon() {
    var price = ri(10, 40), n = ri(2, 5), coupon = ri(2, 9);
    var total = price * n - coupon;
    return { scenario: 'Shirts cost $' + price + ' each. Sam buys ' + n + ' shirts and uses a $' + coupon + ' coupon on the bill.',
      question: 'How much does he pay?',
      steps: [st('Multiply ' + n + ' by ' + price + '.', n * price, 'dollars', 'The bill before the coupon.'),
              st('Subtract ' + coupon + ' from {1}.', total, 'dollars', 'The coupon comes off the bill.')],
      answer: String(total), hint: 'Find the bill first, then take the coupon off.',
      explanation: n + ' × $' + price + ' = $' + (n * price) + ', and $' + (n * price) + ' − $' + coupon + ' = $' + total + '.' };
  }

  /* ══ CATALOGUE ══════════════════════════════════════════════════════════ */
  var EQ = {
    integers:    [intAdd, intSub, intMul, intDiv, intMix],
    arithmetic:  [opsA, opsB, opsC, opsD, opsE],
    fracadd:     [fracAddUnlike, fracSub, fracWhole, fracAddUnlike, fracSub],
    fractions:   [fracAddSame, fracAddUnlike, fracSub, fracMul, fracDiv, fracSimplify, fracOf],
    decimals:    [decAdd, decSub, decMul, decDiv],
    percent:     [pctOf, pctWhat, pctChange, pctWhole, pctRate],
    ratios:      [propSolve, ratioSimplify, unitRate, mapScale, ratioShare],
    exponents:   [expEval, expSpecial, expNeg, expSum, expNegBase, expProduct, expQuot, expPower, sciStandard],
    radicals:    [radPerfect, radSimplify, radSolve, radProduct],
    inequalities:[inA, inB, inC, inD, inE, inF],
    lines:       [lnSlope, lnReadSlope, lnYAt, lnXAt, lnMidpoint, lnDistance],
    quadratics:  [quSquare, quFactor, quDiffSq, quSolve, quExpand, quDisc, quLead],
    areas:       [arTri, arPara, arTrap, arTriH, arParaB],
    roundsolids: [voCone, voConeD, voSphere, voConeH, voCyl],
    expressions: [exLike, exLikeTake, exTwoLetters, exOneMore, exOpen, exOpenNeg, exOpenMore, exOut, exOutMore],
    geometry:    [geoRectArea, geoRectPerim, geoTriArea, geoCircle, geoPythHyp, geoPythLeg, geoVolume, geoTriAngle, geoSupp, geoPolygon],
    arithseq:    [sqNext, sqGap, sqDiff, sqNth, sqWhich, sqRule],
    geoseq:      [sgNext, sgGap, sgRatio, sgNth, sgWhich, sgRule],
    sequences:   [sqNext, sgNext, sqNth, sgGap, sqWhich, sgNth, sqRule, sgRatio],
    trig:        [tgSin, tgSideSin, tgCos, tgSideCos, tgTan, tgSideTan, tgCo],
    fracmul:     [fracMul, fracPart, fracOf, fracMulWhole],
    probability: [statProb, prNot, prExpect, prTried],
    compound:    [prCoinCube, prBagTwice, prWays, prCoins],
    data:        [statMean, statMedian, statMedianEven, statMode, statRange, statMissing, statProb],
    numbers:     [ntGcf, ntLcm, ntFactors, ntRound, ntRoundWhole],
    multistep:   [msDist, msBoth, msNeg, msDivStep, msTwoDist, evalTwo],
    functions:   [fnEval, fnSquare, evalPower]
  };
  /* Added to the general algebra mix, so an "Algebra" day is not five shapes. */
  var GENERAL_EXTRA = [msDist, msBoth, msNeg, msDivStep, evalTwo, evalPower];

  /* Dec 30. Areas of triangles, parallelograms and trapezoids; cones and
     balls. Their lessons had random rectangles and triangle angles. */
  function arTri() {
    var b = 2 * ri(2, 9), h = ri(3, 12);
    return { q: 'Find the area', eq: 'Triangle: base ' + b + ' m, height ' + h + ' m', ans: String(b * h / 2),
      hint: 'A triangle is half of base × height.', why: '½ × ' + b + ' × ' + h + ' = ' + (b * h / 2) + ' m².' };
  }
  function arPara() {
    var b = ri(4, 15), h = ri(3, 11), s = h + ri(1, 4);
    return { q: 'Find the area', eq: 'Parallelogram: base ' + b + ' cm, slanted side ' + s + ' cm, height ' + h + ' cm', ans: String(b * h),
      hint: 'Use the height, not the slanted side.', why: b + ' × ' + h + ' = ' + (b * h) + ' cm². The slanted side is not needed.' };
  }
  function arTrap() {
    var a = ri(3, 9), b = a + 2 * ri(1, 4), h = 2 * ri(2, 6);
    return { q: 'Find the area', eq: 'Trapezoid: parallel sides ' + a + ' cm and ' + b + ' cm, height ' + h + ' cm', ans: String((a + b) * h / 2),
      hint: 'Half of (one parallel side + the other) × height.', why: '½ × (' + a + ' + ' + b + ') × ' + h + ' = ' + ((a + b) * h / 2) + ' cm².' };
  }
  function arTriH() {
    var b = 2 * ri(2, 9), h = ri(3, 12), A = b * h / 2;
    return { q: 'Find the height', eq: 'Triangle: area ' + A + ' m², base ' + b + ' m. Height?', ans: String(h),
      hint: 'Area = ½ × base × height. Double the area first.', why: '2 × ' + A + ' ÷ ' + b + ' = ' + h + ' m.' };
  }
  function arParaB() {
    var b = ri(4, 14), h = ri(3, 11);
    return { q: 'Find the base', eq: 'Parallelogram: area ' + (b * h) + ' cm², height ' + h + ' cm. Base?', ans: String(b),
      hint: 'Area = base × height.', why: (b * h) + ' ÷ ' + h + ' = ' + b + ' cm.' };
  }
  function coneFit() { var P = pick([[2, 6], [2, 9], [3, 5], [3, 7], [3, 8], [3, 10], [4, 6], [4, 9], [5, 9], [5, 12], [6, 7], [6, 10]]); return { r: P[0], h: P[1], V: P[0] * P[0] * P[1] / 3 }; }
  function voCone() {
    var c = coneFit();
    return { q: 'Find the volume', eq: 'Cone: radius ' + c.r + ' cm, height ' + c.h + ' cm. Leave π in.', ans: c.V + 'π',
      hint: 'A cone is a third of π × r × r × h.', why: '⅓ × π × ' + c.r + '^2 × ' + c.h + ' = ' + c.V + 'π cm³.' };
  }
  function voConeD() {
    var c = coneFit();
    return { q: 'Find the volume', eq: 'Cone: ' + (2 * c.r) + ' cm across, ' + c.h + ' cm tall. Leave π in.', ans: c.V + 'π',
      hint: 'Halve the width to get the radius.', why: 'The radius is ' + c.r + '. ⅓ × π × ' + c.r + '^2 × ' + c.h + ' = ' + c.V + 'π cm³.' };
  }
  function voSphere() {
    var r = pick([3, 6, 9]), d = Math.random() < 0.5, V = 4 * r * r * r / 3;
    return { q: 'Find the volume', eq: 'Sphere: ' + (d ? (2 * r) + ' cm across' : 'radius ' + r + ' cm') + '. Leave π in.', ans: V + 'π',
      hint: 'A sphere is 4/3 × π × r × r × r.', why: '4/3 × π × ' + r + '^3 = ' + V + 'π cm³.' };
  }
  function voConeH() {
    var c = coneFit();
    return { q: 'Find the height', eq: 'Cone: volume ' + c.V + 'π cm³, radius ' + c.r + ' cm. Height?', ans: String(c.h),
      hint: 'Volume = ⅓ × π × r × r × h. Work backwards.', why: '3 × ' + c.V + ' ÷ (' + c.r + ' × ' + c.r + ') = ' + c.h + ' cm.' };
  }
  function wpSail() {
    var b = 2 * ri(2, 6), h = ri(4, 10), c = ri(3, 8), A = b * h / 2;
    return { scenario: 'A triangle sail has a base of ' + b + ' m and a height of ' + h + ' m. Sail cloth costs $' + c + ' for each square metre.',
      question: 'What does the cloth for the sail cost?',
      steps: [st('Multiply ' + b + ' by ' + h + '.', b * h, '', 'That is the box around the sail.'),
              st('Divide {1} by 2 to find the area.', A, 'square metres', 'A triangle is half of its box.'),
              st('Multiply {2} by ' + c + ' to find the cost.', A * c, 'dollars', 'Each square metre costs $' + c + '.')],
      answer: String(A * c), hint: 'Find the area of the triangle first.',
      explanation: 'The sail is ½ × ' + b + ' × ' + h + ' = ' + A + ' m². At $' + c + ' each that is $' + (A * c) + '.' };
  }
  function wpLawn() {
    var a = ri(4, 9), b = a + 2 * ri(1, 4), h = 2 * ri(2, 5), k = ri(2, 6), A = (a + b) * h / 2;
    return { scenario: 'A lawn is a trapezoid. Its parallel sides are ' + a + ' m and ' + b + ' m, and they are ' + h + ' m apart. Turf costs $' + k + ' for each square metre.',
      question: 'What does the turf cost?',
      steps: [st('Add ' + a + ' and ' + b + '.', a + b, '', 'Both parallel sides count.'),
              st('Multiply {1} by ' + (h / 2) + ', half the distance between them.', A, 'square metres', 'Half of the sum, times the height.'),
              st('Multiply {2} by ' + k + ' to find the cost.', A * k, 'dollars', 'Each square metre costs $' + k + '.')],
      answer: String(A * k), hint: 'Find the area of the trapezoid first.',
      explanation: 'The lawn is ½ × (' + a + ' + ' + b + ') × ' + h + ' = ' + A + ' m². At $' + k + ' each that is $' + (A * k) + '.' };
  }
  function wpCups() {
    var c = coneFit(), n = ri(4, 12), V = c.V, r2 = c.r * c.r;
    return { scenario: 'A paper cone cup has a radius of ' + c.r + ' cm and is ' + c.h + ' cm deep. A jug holds ' + (n * V) + 'π cm³ of water.',
      question: 'How many cups can the jug fill?',
      steps: [st('Multiply ' + c.r + ' by ' + c.r + '.', r2, '', 'The radius goes in twice.'),
              st('Multiply {1} by ' + c.h + '.', r2 * c.h, '', 'That times π would be a can the same size.'),
              st('Divide {2} by 3.', V, 'π cm³', 'A cone is a third of its can.'),
              st('Divide ' + (n * V) + ' by {3}.', n, 'cups', 'How many cups fit in the jug.')],
      answer: String(n), hint: 'Find what one cup holds first.',
      explanation: 'One cup holds ⅓ × π × ' + r2 + ' × ' + c.h + ' = ' + V + 'π cm³, and ' + (n * V) + 'π ÷ ' + V + 'π = ' + n + ' cups.' };
  }
  function wpScoop() {
    var r = pick([3, 6]), n = ri(4, 12), V = 4 * r * r * r / 3, r3 = r * r * r;
    return { scenario: 'A scoop of ice cream is a ball with a radius of ' + r + ' cm. A tub holds ' + (n * V) + 'π cm³.',
      question: 'How many scoops are in the tub?',
      steps: [st('Multiply ' + r + ' by ' + r + ' by ' + r + '.', r3, '', 'The radius goes in three times.'),
              st('Multiply {1} by 4.', 4 * r3, '', 'The formula is four thirds of that.'),
              st('Divide {2} by 3.', V, 'π cm³', 'That is one scoop.'),
              st('Divide ' + (n * V) + ' by {3}.', n, 'scoops', 'How many scoops fit in the tub.')],
      answer: String(n), hint: 'Find what one scoop holds first.',
      explanation: 'One scoop is 4/3 × π × ' + r3 + ' = ' + V + 'π cm³, and ' + (n * V) + 'π ÷ ' + V + 'π = ' + n + ' scoops.' };
  }
  function wpTiles() {
    var b = ri(4, 12), h = ri(3, 9), k = ri(2, 6), A = b * h;
    return { scenario: 'A parallelogram flower bed has a base of ' + b + ' m and a height of ' + h + ' m. Soil costs $' + k + ' for each square metre.',
      question: 'What does the soil cost?',
      steps: [st('Multiply ' + b + ' by ' + h + ' to find the area.', A, 'square metres', 'Base times height.'),
              st('Multiply {1} by ' + k + ' to find the cost.', A * k, 'dollars', 'Each square metre costs $' + k + '.')],
      answer: String(A * k), hint: 'Find the area first.',
      explanation: 'The area is ' + b + ' × ' + h + ' = ' + A + ' m², so the soil costs $' + (A * k) + '.' };
  }
  /* 3. A day that names one shape gets only that shape. */
  function arTriB() {
    var b = 2 * ri(2, 9), h = ri(3, 12), A = b * h / 2;
    return { q: 'Find the base', eq: 'Triangle: area ' + A + ' cm², height ' + h + ' cm. Base?', ans: String(b),
      hint: 'Area = ½ × base × height. Double the area first.', why: '2 × ' + A + ' ÷ ' + h + ' = ' + b + ' cm.' };
  }
  function arParaH() {
    var b = ri(4, 14), h = ri(3, 11);
    return { q: 'Find the height', eq: 'Parallelogram: area ' + (b * h) + ' m², base ' + b + ' m. Height?', ans: String(h),
      hint: 'Area = base × height.', why: (b * h) + ' ÷ ' + b + ' = ' + h + ' m.' };
  }
  function arTrapH() {
    var a = ri(3, 9), b = a + 2 * ri(1, 4), h = 2 * ri(2, 6), A = (a + b) * h / 2;
    return { q: 'Find the height', eq: 'Trapezoid: area ' + A + ' cm², parallel sides ' + a + ' cm and ' + b + ' cm. Height?', ans: String(h),
      hint: 'Area = ½ × (both parallel sides) × height.', why: '2 × ' + A + ' ÷ (' + a + ' + ' + b + ') = ' + h + ' cm.' };
  }
  function arTrapB() {
    var a = ri(3, 9), b = a + 2 * ri(1, 4), h = 2 * ri(2, 6), A = (a + b) * h / 2;
    return { q: 'Find the missing side', eq: 'Trapezoid: area ' + A + ' m², one parallel side ' + a + ' m, height ' + h + ' m. Base?', ans: String(b),
      hint: 'First find what the two parallel sides add up to.', why: '2 × ' + A + ' ÷ ' + h + ' = ' + (a + b) + ', and ' + (a + b) + ' − ' + a + ' = ' + b + ' m.' };
  }
  function voSphereR() {
    var r = pick([3, 6, 9]), V = 4 * r * r * r / 3;
    return { q: 'Find the radius', eq: 'Sphere: volume ' + V + 'π cm³. Radius?', ans: String(r),
      hint: 'Volume = 4/3 × π × r × r × r. Work backwards.', why: V + ' × 3 ÷ 4 = ' + (r * r * r) + ', and ' + r + ' × ' + r + ' × ' + r + ' = ' + (r * r * r) + '.' };
  }
  function voCyl() {
    var r = ri(2, 6), h = ri(3, 12);
    return { q: 'Find the volume', eq: 'Cylinder: radius ' + r + ' cm, height ' + h + ' cm. Leave π in.', ans: (r * r * h) + 'π',
      hint: 'A cylinder is π × r × r × h.', why: 'π × ' + r + '^2 × ' + h + ' = ' + (r * r * h) + 'π cm³.' };
  }
  function voCylH() {
    var r = ri(2, 6), h = ri(3, 12);
    return { q: 'Find the height', eq: 'Cylinder: volume ' + (r * r * h) + 'π cm³, radius ' + r + ' cm. Height?', ans: String(h),
      hint: 'Volume = π × r × r × h. Work backwards.', why: (r * r * h) + ' ÷ (' + r + ' × ' + r + ') = ' + h + ' cm.' };
  }
  function wpCan() {
    var r = ri(2, 6), h = ri(4, 12), n = ri(3, 9), r2 = r * r;
    return { scenario: 'A can is a cylinder with a radius of ' + r + ' cm and a height of ' + h + ' cm. A shop fills ' + n + ' of them.',
      question: 'How much do the cans hold altogether, as a number times π?',
      steps: [st('Multiply ' + r + ' by ' + r + '.', r2, '', 'The radius goes in twice.'),
              st('Multiply {1} by ' + h + '.', r2 * h, 'π cm³', 'That is one can.'),
              st('Multiply {2} by ' + n + '.', r2 * h * n, 'π cm³', 'All the cans.')],
      answer: String(r2 * h * n), hint: 'Find one can first.',
      explanation: 'One can is π × ' + r2 + ' × ' + h + ' = ' + (r2 * h) + 'π cm³, so ' + n + ' cans hold ' + (r2 * h * n) + 'π cm³.' };
  }
  /* ── EXPRESSIONS (Dec 31): like terms, the distributive property, factoring
     a number out. These titles had two shapes, 3x + 5x and 4(x + 2). ───── */
  function exv() { return pick(['x', 'x', 'n', 'y', 'a']); }
  function lin(a, v, b) { return (a === 1 ? '' : a === -1 ? M : a < 0 ? M + (-a) : a) + v + (b ? (b < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(b) : ''); }
  function exLike() {
    var v = exv(), a = ri(2, 9), c = ri(2, 9), b = ri(2, 12);
    return { q: 'Simplify', eq: a + v + ' + ' + b + ' + ' + c + v, ans: lin(a + c, v, b), hint: 'Only terms with the same letter go together.',
      why: a + v + ' + ' + c + v + ' = ' + (a + c) + v + '. The ' + b + ' has no ' + v + ', so it stays: ' + lin(a + c, v, b) + '.' };
  }
  function exLikeTake() {
    var v = exv(), c = ri(2, 6), a = c + ri(2, 6), b = ri(3, 12), d = ri(2, 12); while (d === b) d = ri(2, 12);
    return { q: 'Simplify', eq: a + v + ' + ' + b + ' ' + M + ' ' + c + v + ' ' + M + ' ' + d, ans: lin(a - c, v, b - d), hint: 'Each term keeps the sign in front of it.',
      why: a + v + ' ' + M + ' ' + c + v + ' = ' + (a - c) + v + ', and ' + b + ' ' + M + ' ' + d + ' = ' + sg(b - d) + '. So ' + lin(a - c, v, b - d) + '.' };
  }
  function exTwoLetters() {
    var a = ri(2, 8), b = ri(2, 8), c = ri(2, 8), d = ri(2, 8);
    return { q: 'Simplify', eq: a + 'a + ' + b + 'b + ' + c + 'a + ' + d + 'b', ans: (a + c) + 'a + ' + (b + d) + 'b', hint: 'a and b stand for different numbers, so they stay apart.',
      why: a + 'a + ' + c + 'a = ' + (a + c) + 'a and ' + b + 'b + ' + d + 'b = ' + (b + d) + 'b.' };
  }
  function exOneMore() {
    var v = exv(), a = ri(2, 9), b = ri(2, 9);
    return { q: 'Simplify', eq: v + ' + ' + a + v + ' + ' + b, ans: lin(a + 1, v, b), hint: v + ' on its own is 1' + v + '.', why: '1' + v + ' + ' + a + v + ' = ' + (a + 1) + v + ', and the ' + b + ' stays.' };
  }
  function exOpen() {
    var v = exv(), k = ri(2, 9), b = ri(2, 9) * pick([1, -1]);
    return { q: 'Expand', eq: k + '(' + lin(1, v, b) + ')', ans: lin(k, v, k * b), hint: 'The ' + k + ' multiplies everything inside the brackets.',
      why: k + ' × ' + v + ' = ' + k + v + ' and ' + k + ' × ' + sg(b) + ' = ' + sg(k * b) + '. So ' + lin(k, v, k * b) + '.' };
  }
  function exOpenNeg() {
    var v = exv(), k = -ri(2, 6), b = ri(2, 9) * pick([1, -1]);
    return { q: 'Expand', eq: M + (-k) + '(' + lin(1, v, b) + ')', ans: lin(k, v, k * b), hint: 'Multiply both terms by the negative number.',
      why: sg(k) + ' × ' + v + ' = ' + sg(k) + v + ' and ' + sg(k) + ' × ' + sg(b) + ' = ' + sg(k * b) + '. So ' + lin(k, v, k * b) + '.' };
  }
  function exOpenMore() {
    var v = exv(), k = ri(2, 6), a = ri(2, 4), b = ri(2, 9), c = ri(2, 6);
    return { q: 'Expand and simplify', eq: k + '(' + a + v + ' + ' + b + ') + ' + c + v, ans: lin(k * a + c, v, k * b), hint: 'Open the brackets first, then add the like terms.',
      why: k + '(' + a + v + ' + ' + b + ') = ' + (k * a) + v + ' + ' + (k * b) + '. Then ' + (k * a) + v + ' + ' + c + v + ' = ' + (k * a + c) + v + '.' };
  }
  function exOut() {
    var v = exv(), k = ri(2, 9), b = ri(2, 9) * pick([1, -1]);
    return { q: 'Factor', eq: lin(k, v, k * b), ans: k + '(' + lin(1, v, b) + ')', hint: 'Which number goes into both terms?',
      why: k + ' goes into ' + k + v + ' and ' + Math.abs(k * b) + ', so ' + lin(k, v, k * b) + ' = ' + k + '(' + lin(1, v, b) + ').' };
  }
  function exOutMore() {
    var v = exv(), k = ri(2, 6), a = pick([2, 3, 5]), b = pick([1, 4, 7, 11]);
    return { q: 'Factor', eq: lin(k * a, v, k * b), ans: k + '(' + lin(a, v, b) + ')', hint: 'Find the biggest number that goes into both.',
      why: 'The biggest number that goes into ' + (k * a) + ' and ' + (k * b) + ' is ' + k + ': ' + k + '(' + lin(a, v, b) + ').' };
  }
  function wpOrders() {
    var n = ri(3, 7), a = ri(5, 12), b = ri(2, 4), m = ri(2, 5), one = a + b, all = n * one + m * a;
    return { scenario: n + ' friends each buy a $' + a + ' sandwich and a $' + b + ' drink. Then they order ' + m + ' more sandwiches to share.',
      question: 'What does the whole order cost?',
      steps: [st('Add ' + a + ' and ' + b + '.', one, 'dollars', 'What one friend pays.'), st('Multiply {1} by ' + n + '.', n * one, 'dollars', 'Both things, for every friend.'),
              st('Multiply ' + m + ' by ' + a + '.', m * a, 'dollars', 'The extra sandwiches.'), st('Add {2} and {3}.', all, 'dollars', 'Everything on the bill.')],
      answer: String(all), hint: 'Every friend buys both things.', explanation: n + ' × (' + a + ' + ' + b + ') = ' + (n * one) + ' and ' + m + ' × ' + a + ' = ' + (m * a) + ', so the order is $' + all + '.' };
  }
  function expNumProduct() {
    var b = pick([2, 3, 5, 10]), x = ri(2, 6), y = ri(3, 7);
    return { q: 'Write as one power', eq: b + '^' + x + ' × ' + b + '^' + y, ans: b + '^' + (x + y), hint: 'Count how many ' + b + 's are multiplied altogether.', why: x + ' ' + b + 's and ' + y + ' more make ' + (x + y) + ' of them: ' + b + '^' + (x + y) + '.' };
  }
  function expNumQuot() {
    var b = pick([2, 3, 5, 10]), y = ri(2, 6), x = y + ri(3, 6);
    return { q: 'Write as one power', eq: b + '^' + x + ' ÷ ' + b + '^' + y, ans: b + '^' + (x - y), hint: 'Each ' + b + ' below cancels one above.', why: y + ' of the ' + x + ' ' + b + 's cancel, so ' + (x - y) + ' are left: ' + b + '^' + (x - y) + '.' };
  }
  function expCoef() {
    var a = ri(2, 6), b = ri(2, 6), x = ri(2, 6), y = ri(2, 6);
    return { q: 'Simplify', eq: a + 'x^' + x + ' × ' + b + 'x^' + y, ans: (a * b) + 'x^' + (x + y), hint: 'Multiply the numbers in front, then deal with the powers.', why: a + ' × ' + b + ' = ' + (a * b) + ', and x^' + x + ' × x^' + y + ' = x^' + (x + y) + '.' };
  }
  var SHAPED = {
    areas: { tri: [/triang/, [arTri, arTriH, arTriB], [wpSail]], para: [/parallelogram/, [arPara, arParaB, arParaH], [wpTiles]], trap: [/trapez/, [arTrap, arTrapH, arTrapB], [wpLawn]] },
    roundsolids: { cone: [/\bcones?\b/, [voCone, voConeD, voConeH], [wpCups]], sphere: [/\bspheres?\b/, [voSphere, voSphereR], [wpScoop]], cyl: [/cylinder/, [voCyl, voCylH], [wpCan]] },
    expressions: { like: [/like terms|combin|simplif/, [exLike, exLikeTake, exTwoLetters, exOneMore], [wpOrders]], open: [/distribut|expand|bracket|parenthes/, [exOpen, exOpenNeg, exOpenMore], [wpOrders]], out: [/factor/, [exOut, exOutMore], [wpOrders]] }
  };
  /* The shapes a title names (all of them when it names none). */
  function named(key, title) {
    var all = Object.keys(SHAPED[key]), t = String(title || '').toLowerCase();
    var got = all.filter(function (k) { return SHAPED[key][k][0].test(t); });
    return got.length ? got : all;
  }
  function shaped(key, title, i) { return [].concat.apply([], named(key, title).map(function (k) { return SHAPED[key][k][i]; })); }
  var SHAPE_FORMS = {
    areas: { tri: ['Find the area', 'Find the area', 'Find the height', 'Find the base'], para: ['Find the area', 'Find the area', 'Find the height', 'Find the base'], trap: ['Find the area', 'Find the area', 'Find the height', 'Find the missing side'] },
    roundsolids: { cone: ['Find the volume', 'Find the volume', 'Find the height'], sphere: ['Find the volume', 'Find the volume', 'Find the radius'], cyl: ['Find the volume', 'Find the volume', 'Find the height'] },
    expressions: { like: ['Simplify'], open: ['Expand', 'Expand', 'Expand and simplify'], out: ['Factor'] }
  };
  var SHAPE_RULE = {
    areas: ['area', { tri: '"Triangle: base 8 m, height 5 m" (answer 20), "Triangle: area 24 m², base 6 m. Height?" (answer 8), "Triangle: area 30 cm², height 10 cm. Base?" (answer 6)', para: '"Parallelogram: base 9 cm, slanted side 6 cm, height 4 cm" (answer 36), "Parallelogram: area 36 cm², base 9 cm. Height?" (answer 4), "Parallelogram: area 40 m², height 5 m. Base?" (answer 8)', trap: '"Trapezoid: parallel sides 5 cm and 9 cm, height 4 cm" (answer 28), "Trapezoid: area 28 cm², parallel sides 5 cm and 9 cm. Height?" (answer 4), "Trapezoid: area 28 cm², one parallel side 5 cm, height 4 cm. Base?" (answer 9)' }, ' Answer a plain number.'],
    roundsolids: ['volume', { cone: '"Cone: radius 3 cm, height 7 cm. Leave π in." (answer "21π"), "Cone: volume 21π cm³, radius 3 cm. Height?" (answer "7")', sphere: '"Sphere: radius 3 cm. Leave π in." (answer "36π"), "Sphere: volume 36π cm³. Radius?" (answer "3"); a sphere radius is 3, 6 or 9 only', cyl: '"Cylinder: radius 2 cm, height 5 cm. Leave π in." (answer "20π"), "Cylinder: volume 20π cm³, radius 2 cm. Height?" (answer "5")' }, ' The number in front of π is always whole.']
  };
  var EXPR_RULE = { like: '"Simplify": equation "7x + 5 - 2x + 3" (answer "5x + 8"), "4a + 3b + 2a" (answer "6a + 3b"), "x + 6x - 4" (answer "7x - 4")',
    open: '"Expand": equation "4(x - 3)" (answer "4x - 12"), "-2(x + 5)" (answer "-2x - 10"); "Expand and simplify": equation "3(2x + 1) + 4x" (answer "10x + 3")', out: '"Factor": equation "6x + 15" (answer "3(2x + 5)"), "8x - 8" (answer "8(x - 1)")' };
  function shapeRule(key, title) {
    if (key === 'expressions') return 'every bigequation is an EXPRESSION to rewrite, never an equation to solve: no equals sign in it. The "equation" field IS the problem, only the expression, no words. Use ONLY these kinds: ' + named(key, title).map(function (k) { return EXPR_RULE[k]; }).join('; ') + '. The answer is the finished expression. The wordproblem is one real order with every number given and no letters ("5 friends each buy a $7 sandwich and a $3 drink, then 2 more sandwiches"): every step and the answer are plain numbers.';
    var r = SHAPE_RULE[key];
    return 'every bigequation is about ' + r[0] + '. Keep "question" as the short header given. The "equation" field IS the problem: the shape in words with its numbers, never a formula or any working. Use ONLY these kinds: ' + named(key, title).map(function (k) { return r[1][k]; }).join('; ') + '.' + r[2];
  }

  var WP = {
    all: [wpTickets, wpGarden, wpTax, wpInterest, wpTrip, wpTwoLegs, wpRecipe, wpConsecutive, wpAge, wpSavings, wpAverage, wpUnits,
          wpTemperature, wpGrowth, wpSquarePark, wpBulk, wpChange, wpFractionOf, wpReverse, wpCoins, wpWork, wpDiscountCoupon],
    systems:     [wpTickets, wpAge, wpCoins, wpConsecutive, wpChange],
    percent:     [wpTax, wpInterest, wpGrowth, wpReverse, wpDiscountCoupon],
    ratios:      [wpRecipe, wpFractionOf, wpBulk, wpUnits],
    fracadd:     [wpPieces, wpPieces],
    fractions:   [wpFractionOf, wpRecipe],
    fracmul:     [wpFractionOf, wpPart],
    probability: [wpFractionOf],
    compound:    [wpBulk, wpFractionOf],
    decimals:    [wpChange, wpBulk, wpDiscountCoupon],
    geometry:    [wpGarden, wpSquarePark],
    areas:       [wpSail, wpTiles, wpLawn],
    roundsolids: [wpCups, wpScoop, wpCan],
    expressions: [wpOrders],
    exponents:   [wpDoubling, wpDoubling],
    arithseq:    [wpRows, wpSavings],
    geoseq:      [wpDoubling, wpDoubling],
    sequences:   [wpRows, wpDoubling],
    trig:        [wpHill, wpHill, wpKite],
    lines:       [wpTrip, wpTwoLegs, wpSavings],
    inequalities:[wpSavings, wpAverage],
    data:        [wpAverage, wpConsecutive],
    numbers:     [wpConsecutive, wpUnits, wpBulk],
    multistep:   [wpTickets, wpAge, wpConsecutive, wpSavings],
    integers:    [wpTemperature, wpChange],
    arithmetic:  [wpChange, wpWork, wpCoins]
  };

  /* A lesson's title -> a family. Order matters: the narrower family goes first
     ("factors and multiples" is number theory, "factoring quadratics" is not). */
  var TOPICS = [
    ['systems',      /system|simultaneous|elimination|two equations|two unknowns|two variables/],
    ['inequalities', /inequalit/],
    ['numbers',      /\bgcf\b|\blcm\b|greatest common|least common|\bprime|multiples|factors and|rounding|round(?:ing)? numbers|place value/],
    ['quadratics',   /quadratic|polynomial|trinomial|factor(?:i[sz])?ing|\bfactor\b|parabola|zero.product|completing the square/],
    ['radicals',     /radical|square root|cube root|perfect (?:square|cube)s?\b|irrational|\bsurd/],
    ['exponents',    /exponent|\bpowers?\b|indices|index law|scientific notation/],
    ['lines',        /\bslope\b|linear function|\blines?\b|y-intercept|coordinate|midpoint|distance formula|graphing/],
    ['functions',    /function|f\(x\)/],
    ['geometry',     /\barea\b|perimeter|volume|geometry|pythagor|triangle|circle|\bangles?\b|polygon/],
    ['data',         /\bmean\b|median|\bmode\b|statistic|\bdata\b|probabilit|\brange\b/],
    ['multistep',    /multi.?step|both sides|variables on both|literal equation|equations with (?:fractions|decimals|brackets|parentheses)/],
    ['fractions',    /fraction/],
    ['decimals',     /decimal/],
    ['percent',      /percent|%|discount|interest|\btax\b|markup/],
    ['ratios',       /\bratios?\b|proportion|unit rate|scale (?:drawing|model|factor)|\bblueprints?\b|\bmap scales?\b|\bscales? (?:on|in|of) (?:a )?maps?\b|\brates?\b/],
    ['integers',     /integer|negative number|signed number/],
    ['arithmetic',   /order of operations|pemdas|bodmas|arithmetic|operations with whole/],
  ];

  var NOT_SYSTEMS = /\b(?:metric|solar|number|numeral|nervous|digestive|immune|respiratory|circulatory|skeletal|muscular|endocrine|reproductive|excretory|decimal|imperial|customary|binary|base[- ]?\w+|us|english|political|economic|legal|operating|weather)\s+systems?\b|\bsystems? of (?:measure\w*|units|numbers?|numeration|government)\b/g;
  /* Dec 26. Right-triangle trigonometry. The law of sines, the unit circle,
     identities, graphs and trigonometric equations are other lessons. */
  function isTrig(t) {
    return /trigonometr|soh.?cah.?toa|\bsines?\b|\bcosines?\b|tangent ratio|angles? of (?:elevation|depression)/.test(t) &&
      !/\blaws? of\b|(?:sine|cosine) (?:rule|law)|unit circle|radian|identit|graph|wave|amplitude|period|function|trigonometric equation|double.angle|half.angle|derivative|integral|special|polar|complex/.test(t);
  }
  /* Dec 28. Sequences: not DNA, events or transformations, and a title that
     also names functions or slope keeps the family it had. */
  function isSeq(t) {
    return /\bsequences?\b|(?:number|growing|shape|numerical) patterns?\b|\bnth term\b|common (?:difference|ratio)/.test(t) &&
      !/\bdna\b|\brna\b|\bgen(?:e|es|etic|ome)\b|protein|amino|event|transform|fibonacci|quadratic|cubic|triangular|converg|infinite|limit|\bseries\b|time|story|plot|code|algorithm|sequences? of|sum of|function|linear|exponential|slope|equation|order of operations/.test(t);
  }
  /* Dec 29. "Substitution method" is about two equations; putting a number into
     an expression, calculus and chemistry are not. */
  function isSub(t) {
    return /\bsubstitution\b/.test(t) && /method|system|solv\w*|equations/.test(t) &&
      !/integra|trig|\bu-?\s?sub|evaluat|expression|formula|reaction|chemi|cipher|check|quadratic/.test(t);
  }
  function topicFor(title) {
    /* Dec 12: "The metric system" is not a system of equations. Other
       systems (solar, nervous, number...) are dropped before the test. */
    var t = String(title == null ? '' : title).toLowerCase().replace(NOT_SYSTEMS, ' ')
      /* Dec 19: a "scale factor" is a ratio, not factoring a quadratic */
      .replace(/scale factors?/g, 'scale drawing')
      /* Dec 14: graphing "on a number line" is not a day about lines */
      .replace(/(?:graph\w* (?:on |with )?(?:a |the )?)?number[- ]lines?/g, ' ');
    /* Dec 25: no family here fits these, and a wrong one is worse than none:
       the plan builder told the model to write twelve order-of-operations
       problems for "Arithmetic sequences" and twelve slopes for "Transversals". */
    if (isTrig(t)) return 'trig';
    if (/triangle inequalit/.test(t)) return 'geometry';
    if (/\bareas?\b/.test(t) && /triang|parallelogram|trapez/.test(t) && !/surface|composite|similar|circle|curve|pythag|sine|\blaws?\b|\bangles?\b|congruen|coordinate/.test(t)) return 'areas';
    if (/\b(?:cones?|spheres?)\b/.test(t) && /\bvolumes?\b|cylinders?/.test(t) && !/surface|cells?\b|influence/.test(t)) return 'roundsolids';
    if (isSeq(t)) { var gq = /geometric|common ratio/.test(t), aq = /arithmetic|common difference|patterns?\b/.test(t); return gq && !aq ? 'geoseq' : aq && !gq ? 'arithseq' : 'sequences'; }
    if (/fraction|denominator/.test(t) && /\badd|subtract|\bunlike|different denominators?/.test(t) && !/multipl|divid|mixed|algebraic|rational|equation|decimal|percent/.test(t)) return 'fracadd';
    /* Dec 29. The narrower families: their titles fell to one that only shares a word. */
    if (/domain and range|\bdomain\b.*\brange\b/.test(t)) return 'functions';
    if (isSub(t)) return 'systems';
    if (!/statistic|\bdata\b|distribution|conditional|binomial|permutation|combinat|normal|\bfamily\b/.test(t)) {
      if (/compound (?:events?|probab)|independent (?:and dependent )?events?|tree diagrams?|probab\w* (?:of|with) (?:two|multiple|compound|independent)|counting principle/.test(t)) return 'compound';
      if (/probabilit/.test(t)) return 'probability';
    }
    if (/fraction/.test(t) && /multipl|fractions? of (?:a |an )?(?:number|set|amount|quantity|fraction)/.test(t) && !/divid|divis|\badd|subtract|algebraic|rational|equation|decimal|percent|equivalent/.test(t)) return 'fracmul';
    /* Dec 31. Rewriting an expression with letters in it: like terms, the
       distributive property, taking a number out. */
    if (/\blike terms\b|distributive property|\bdistributing\b|equivalent expressions|(?:simplify|expand)\w* (?:(?:algebraic|linear|variable) )?expressions|expand\w* (?:brackets|parenthes\w*)|factor\w* (?:out|linear expressions)|adding and subtracting (?:linear|algebraic) expressions/.test(t) &&
        !/numerical|radical|rational|exponent|polynomial|quadratic|trinomial|binomial|equations?\b|fraction|trig|logarithm|boolean|system/.test(t)) return 'expressions';
    var odd = /\bsequences?\b|transversal|transformation/.test(t) && !/slope|linear|equation|order of operations/.test(t);
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i][1].test(t)) return odd && /^(?:arithmetic|lines)$/.test(TOPICS[i][0]) ? '' : TOPICS[i][0];
    return '';
  }
  /* Dec 31. A lesson that names ONE thing in geometry gets that thing: a real
     "Volume of rectangular prisms" day was topped up with nonagons and circles. */
  function geoVolumeH() {
    var l = ri(2, 9), w = ri(2, 8), h = ri(2, 10);
    return { q: 'Find the height', eq: 'Box: volume ' + l * w * h + ' cm³, length ' + l + ' cm, width ' + w + ' cm. Height?', ans: String(h), hint: 'Find one layer first, then how many layers.', why: l + ' × ' + w + ' = ' + l * w + ', and ' + l * w * h + ' ÷ ' + l * w + ' = ' + h + ' cm.' };
  }
  function geoCubeV() {
    var a = ri(2, 12);
    return { q: 'Find the volume', eq: 'Cube: every edge is ' + a + ' cm', ans: String(a * a * a), hint: 'All three lengths are the same.', why: a + ' × ' + a + ' × ' + a + ' = ' + a * a * a + ' cm³.' };
  }
  function geoSurface() {
    var l = ri(2, 9), w = ri(2, 8), h = ri(2, 9), S = 2 * (l * w + l * h + w * h);
    return { q: 'Find the surface area', eq: 'Box: length ' + l + ' cm, width ' + w + ' cm, height ' + h + ' cm', ans: String(S), hint: 'Six faces, in three matching pairs.', why: '2 × (' + l * w + ' + ' + l * h + ' + ' + w * h + ') = ' + S + ' cm².' };
  }
  function geoSurfaceCube() {
    var a = ri(2, 11);
    return { q: 'Find the surface area', eq: 'Cube: every edge is ' + a + ' cm', ans: String(6 * a * a), hint: 'Six faces, all the same.', why: '6 × ' + a + ' × ' + a + ' = ' + 6 * a * a + ' cm².' };
  }
  function geoCircleD() {
    var r = ri(2, 15), area = Math.random() < 0.5;
    return { q: area ? 'Find the area' : 'Find the circumference', eq: 'Circle: ' + 2 * r + ' cm across. Leave your answer in terms of π.', ans: area ? r * r + 'π' : 2 * r + 'π', hint: area ? 'The radius is half the distance across.' : 'Circumference = π × the distance across.',
      why: area ? 'The radius is ' + r + ', and π × ' + r + ' × ' + r + ' = ' + r * r + 'π cm².' : 'π × ' + 2 * r + ' = ' + 2 * r + 'π cm.' };
  }
  function geoOnly(title) {
    var t = String(title || '').toLowerCase(), has = function (re) { return re.test(t); };
    if (has(/similar|congruen|transform|proof|theorem.*circle|sector|\barcs?\b|composite|coordinate/)) return null;
    var out = [], put = function (re, g) { if (has(re)) out = out.concat(g); };
    if (!has(/cylinder|cone|sphere|pyramid|triangular/)) { put(/surface area|\bnets?\b/, [geoSurface, geoSurfaceCube]); put(/volume/, [geoVolume, geoVolumeH, geoCubeV]); }
    put(/circumference|\bcircles?\b/, [geoCircle, geoCircleD]);
    put(/pythag|hypotenuse|right triangles?/, [geoPythHyp, geoPythLeg]);
    put(/polygon/, has(/\bangles?\b|interior/) && !has(/area|perimeter/) && !(has(/exterior/) && !has(/interior/)) ? [geoPolygon, geoPolyMissing, geoRegular] : [geoPolygon, geoTriAngle]);
    if (!has(/polygon/)) put(/\bangles?\b/, [geoTriAngle, geoSupp]);
    if (!has(/triang|surface|circle|circumference|volume|polygon/)) { put(/perimeter/, [geoRectPerim]); put(/\bareas?\b/, [geoRectArea]); }
    return out.length ? out : null;
  }
  /* A day on the RULES of exponents practises the rules, not 3^2 + 4^2. */
  function expRules(key, title) { return key === 'exponents' && /rules?\b|laws?\b|propert|product|quotient|power of a|multiply|divid|same base/i.test(String(title || '')); }
  function equations(key, title) { if (expRules(key, title)) return [expNumProduct, expProduct, expNumQuot, expQuot, expPower, expCoef, expNeg, expSpecial]; var one = key === 'geometry' && geoOnly(title); if (one) return one; if (key === 'percent' && /percent(?:age)? errors?/i.test(String(title || ''))) return [peFind, peFind, peBand]; return SHAPED[key] ? shaped(key, title, 1) : EQ[key] ? EQ[key].slice() : null; }
  function wordFor(key, title) { return SHAPED[key] ? shaped(key, title, 2) : (WP[key] || WP.all).slice(); }

  /* What the plan builder asks the model for on a lesson of this family: the card's
     header for each of the 12 equation cards, and one rule saying how to write the
     problem and the answer so the card and the grader can read them. app.html uses
     it; the topic is matched by topicFor above, so there is ONE list of families. */
  function rep12(a) { var o = []; for (var i = 0; i < 12; i++) o.push(a[i % a.length]); return o; }
  var PROMPTS = {
    inequalities: { forms: rep12(['Solve the inequality']),
      rule: 'every bigequation is an INEQUALITY to solve: question "Solve the inequality", equation like "3x - 5 > 10", answer written like "x > 5" (use ≤ ≥ or <= >=). Include some that divide by a negative number so the sign flips. Whole numbers only.' },
    quadratics: { forms: rep12(['Factor', 'Expand', 'Solve for x', 'Factor', 'Solve for x', 'Find the discriminant']),
      rule: 'question "Factor": equation "x^2 + 5x + 6", answer "(x + 2)(x + 3)". Question "Expand": equation "(x + 3)(x + 2)", answer "x^2 + 5x + 6". Question "Solve for x": equation "x^2 - 5x + 6 = 0", answer EVERY root, "x = 2 or x = 3". Question "Find the discriminant": equation "x^2 + 3x - 4", answer a number. Whole-number roots.' },
    fracadd: { forms: rep12(['Add the fractions', 'Subtract the fractions']),
      rule: 'equation like "2/3 + 1/6" or "3/4 - 1/6": only adding and taking away, mostly with DIFFERENT denominators, every denominator 12 or less; answer a fraction in LOWEST TERMS written "5/6" (or a whole number).' },
    fractions: { forms: rep12(['Add the fractions', 'Subtract the fractions', 'Multiply the fractions', 'Divide the fractions', 'Simplify the fraction', 'Find the amount']),
      rule: 'equation like "2/3 + 1/6", "3/4 × 2/5" or "12/18"; answer a fraction in LOWEST TERMS written "5/6" (or a whole number).' },
    decimals: { forms: rep12(['Evaluate']), rule: 'equation like "3.4 + 2.75" or "4.5 × 0.6"; answer a decimal without trailing zeros.' },
    percent: { forms: rep12(['Percent of a number', 'Find the percent', 'Percent change', 'Find the whole']),
      rule: 'equation is the short problem, like "15% of 80", "What percent is 12 of 48?", "Increase 60 by 25%" or "30 is 20% of what number?"; answer a number ("12") or a percent ("25%"). Whole-number answers only.' },
    ratios: { forms: rep12(['Solve the proportion', 'Simplify the ratio', 'Find the unit rate']),
      rule: 'question "Solve the proportion": equation "x/6 = 10/15", answer a number; "Simplify the ratio": equation "18 : 24", answer "3:4"; "Find the unit rate": equation "36 miles in 4 hours. How many miles in 1 hour?", answer a number.' },
    expressions: { forms: [], rule: '' },
    exponents: { forms: rep12(['Evaluate', 'Simplify']),
      rule: 'write powers with ^: "2^5", "(-2)^3", "x^3 * x^4", "x^9 / x^4", "(x^2)^3". Answers like "32", "x^7", or "1/8" for a negative power.' },
    radicals: { forms: rep12(['Evaluate', 'Simplify', 'Solve for x']),
      rule: 'use √: "√144" (answer 12), "√50" (answer "5√2", fully simplified), "√x = 7" (answer 49).' },
    lines: { forms: rep12(['Find the slope', 'What is the slope?', 'Find the midpoint', 'Find the distance', 'What is the y-intercept?']),
      rule: 'give two points as "(1, 2) and (3, 8)" or a line as "y = 2x + 3"; answer a number, or a point "(2, 5)" for a midpoint. Whole-number answers.' },
    functions: { forms: rep12(['Evaluate the function']),
      rule: 'question "Evaluate the function", equation "f(x) = 3x + 2. Find f(4).", answer a number.' },
    geometry: { forms: rep12(['Find the area', 'Find the perimeter', 'Find the hypotenuse', 'Find the volume', 'Find the missing angle']),
      rule: 'the equation field describes the shape in words with its numbers ("Rectangle: length 9 cm, width 4 cm", "Right triangle: legs 6 and 8"); answer a plain number, or "25π" when asked in terms of π.' },
    arithseq: { forms: rep12(['Find the next number', 'Find the common difference', 'Find term 10', 'Which term is it?', 'Find the missing number', 'Find term 20']),
      rule: 'every bigequation is about an ARITHMETIC SEQUENCE (the same number added or taken away each time); the equation field lists the first terms: "5, 9, 13, 17, ...". "Find term 20": same list, answer the 20th number (term 1 is the first one listed). "Which term is it?": equation "4, 7, 10, ... Which term is 61?", answer the position, a whole number; the equation MUST say the number asked about. "Find the missing number": equation "6, __, 16, 21", exactly ONE blank. A word problem says what is there at number 1 ("row 1 has 8 seats") and asks about a numbered one ("row 7"), never "after 5 weeks". Work every answer out by counting steps from term 1; whole numbers only.' },
    geoseq: { forms: rep12(['Find the next number', 'Find the common ratio', 'Find term 6', 'Which term is it?', 'Find the missing number', 'Find term 5']),
      rule: 'every bigequation is about a GEOMETRIC SEQUENCE (multiplied by the same whole number each time); the equation field lists the first terms: "3, 6, 12, 24, ...". "Find term 6": same list, answer the 6th number (term 1 is the first one listed). "Which term is it?": equation "2, 6, 18, ... Which term is 486?", answer the position; the equation MUST say the number asked about. "Find the missing number": equation "5, __, 20, 40", exactly ONE blank. A word problem says what is there at number 1 ("day 1 has 5 cells") and asks about a numbered one ("day 5"), never "after 5 days". Keep every answer under 5000; whole numbers only.' },
    sequences: { forms: rep12(['Find the next number', 'Find the common difference', 'Find the common ratio', 'Find term 10', 'Which term is it?', 'Find the missing number']),
      rule: 'every bigequation is about a SEQUENCE; the equation field lists the first terms: "5, 9, 13, 17, ..." (adds the same number) or "3, 6, 12, 24, ..." (multiplies by the same number). Mix both kinds; use "Find term 10" only for the adding kind. Term 1 is the first one listed. "Which term is it?": equation "4, 7, 10, ... Which term is 61?", answer the position; the equation MUST say the number asked about. "Find the missing number" has exactly ONE blank. A word problem says what is there at number 1 ("row 1 has 8 seats") and asks about a numbered one ("row 7"), never "after 5 weeks". Whole numbers only.' },
    trig: { forms: rep12(['Find the ratio', 'Find the side', 'Find the side', 'Solve for x']),
      rule: 'right triangles only, and the learner has NO calculator. "Find the ratio": equation "Right triangle, seen from angle A: opposite 3, adjacent 4, hypotenuse 5. sin A = ?", answer a fraction in LOWEST TERMS, "3/5". "Find the side": equation "sin A = 3/5. The hypotenuse is 20. Find the opposite side.", answer a whole number, "12". "Solve for x": equation "sin 35° = cos x°", answer "55". Only sine with cosine there, never tangent. The three sides must really make a right triangle (3-4-5, 5-12-13, 8-15-17, 7-24-25 or a multiple). Never ask for the sine of an angle in degrees without giving its value.' },
    data: { forms: rep12(['Find the mean', 'Find the median', 'Find the mode', 'Find the range']),
      rule: 'equation is the list "4, 8, 6, 10, 12"; answer a number. Make the mean a whole number and the mode unique.' },
    fracmul: { forms: rep12(['Multiply the fractions', 'Find the part', 'Find the amount', 'Multiply']),
      rule: 'every bigequation is about MULTIPLYING fractions. "Multiply the fractions": equation "3/4 × 2/5"; "Find the part": equation "2/3 of 3/4"; "Find the amount": equation "3/5 of 20"; "Multiply": equation "6 × 2/3". No adding, no dividing. Answer a fraction in LOWEST TERMS written "3/10", or a whole number.' },
    probability: { forms: rep12(['Find the probability', 'Find how many to expect', 'Find the probability']),
      rule: 'every bigequation is about the chance of ONE event. "Find the probability": the equation field says what is there and what is asked, "A bag has 3 red and 5 blue marbles. P(red)?" or "P(not red)?", answer a fraction in LOWEST TERMS written "3/8". "Find how many to expect": "The chance of winning is 1/4. How many wins in 20 games?", answer a whole number.' },
    areas: { forms: rep12(['Find the area', 'Find the area', 'Find the height', 'Find the base']),
      rule: 'every bigequation is about the area of a TRIANGLE, PARALLELOGRAM or TRAPEZOID. Keep "question" as the short header given. The "equation" field IS the problem: the shape in words with its numbers, never a formula or any working: "Triangle: base 8 m, height 5 m" (answer 20), "Parallelogram: base 9 cm, slanted side 6 cm, height 4 cm" (answer 36), "Trapezoid: parallel sides 5 cm and 9 cm, height 4 cm" (answer 28), or backwards: "Triangle: area 24 m², base 6 m. Height?" (answer 8). Answer a plain number.' },
    roundsolids: { forms: rep12(['Find the volume', 'Find the volume', 'Find the height']),
      rule: 'every bigequation is about the volume of a CONE, SPHERE or CYLINDER with π left in. Keep "question" as the short header given. The "equation" field IS the problem: the solid in words with its numbers, never a formula or any working: "Cone: radius 3 cm, height 7 cm. Leave π in." answer "21π"; "Sphere: radius 3 cm. Leave π in." answer "36π"; "Cylinder: radius 2 cm, height 5 cm. Leave π in." answer "20π"; or backwards "Cone: volume 21π cm³, radius 3 cm. Height?" answer "7". A sphere radius is 3, 6 or 9 only, so the number in front of π is whole.' },
    compound: { forms: rep12(['Find the probability', 'Count the outcomes', 'Find the probability']),
      rule: 'every bigequation is about TWO events. "Find the probability": the equation field says both events, "You flip a coin and roll a number cube. P(heads and a 5)?", and when something is picked twice it says whether it is put back; answer a fraction in LOWEST TERMS written "1/12". "Count the outcomes": "3 shirts and 4 trousers, one of each. How many outfits?", answer a whole number.' },
    numbers: { forms: rep12(['Greatest common factor', 'Least common multiple', 'Round the number']),
      rule: 'equation like "Greatest common factor of 24 and 36" or "Round 4.867 to the nearest tenth"; answer a number.' },
    integers: { forms: rep12(['Evaluate']), rule: 'equation like "-7 + (-5)", "(-8) × 6" or "-56 ÷ 8" with negative numbers; answer an integer.' },
    arithmetic: { forms: rep12(['Evaluate']), rule: 'equation is a multi-step expression for the ORDER OF OPERATIONS, like "3 + 4 × 2" or "(6 + 2) × 5 - 4"; answer a whole number.' },
    multistep: { forms: rep12(['Solve for x']), rule: 'multi-step equations: brackets, x on both sides, negative coefficients, fractions like "x/3 + 4 = 9"; whole-number answers.' }
  };
  function promptFor(key, title) {
    var p = promptOf(key, title);
    /* Dec 31. Every family says where the problem goes: without it a real model
       put the numbers in "question" and a bare formula in "equation". */
    return p && !/field IS the problem/.test(p.rule) ? { forms: p.forms, rule: p.rule + ' Keep "question" as the short header given; the "equation" field IS the problem, with every number in it.' } : p;
  }
  function promptOf(key, title) {
    var p = PROMPTS[key] || null;
    if (expRules(key, title)) return { forms: rep12(['Write as one power', 'Simplify', 'Simplify', 'Evaluate']),
      rule: 'every bigequation uses a RULE OF EXPONENTS. The "equation" field IS the problem, only symbols, powers written with ^. "Write as one power": equation "2^3 × 2^4" (answer "2^7") or "5^9 ÷ 5^2" (answer "5^7"); "Simplify": equation "x^3 × x^4" (answer "x^7"), "x^9 ÷ x^4" (answer "x^5"), "(x^2)^3" (answer "x^6") or "3x^2 × 4x^5" (answer "12x^7"); "Evaluate": equation "4^0" (answer "1"), "2^-3" (answer "1/8") or "3^5 ÷ 3^3" (answer "9"). Mix the rules so the learner has to choose. No sums of powers. The wordproblem multiplies or divides two real amounts written as powers ("A box holds 10^3 clips and a truck carries 10^2 boxes"); every step and the answer are plain numbers up to 100000. Never say an amount that doubles or triples multiplies its exponent: that is false.' };
    if (!p || !SHAPED[key]) return p;
    /* The headers follow the shapes too: a sphere has no height to find. */
    var shapes = named(key, title), headers = [].concat.apply([], shapes.map(function (k) { return SHAPE_FORMS[key][k]; })), forms = [];
    for (var i = 0; i < 12; i++) forms.push(headers[i % headers.length]);
    return { forms: forms, rule: shapeRule(key, title) };
  }

  /* ── AN ANSWER WITH LETTERS IN IT (Dec 31) ─────────────────────────────
     "4x - 6", "x^7", "3a + 2b", "4(x + 3)", "y = 2x - 3". The equation card read
     these as digits alone, so 4x + 6 was right for 4x - 6, 9 for 9x and 7x for
     x^7, while 6 - 2x was wrong for -2x + 6. Here the typed answer must come to
     the same expression AND be finished: "2x + 3x" is equal to 5x and is still
     the question. Returns null when the key is not this kind of answer (a
     number, words, "12 m"), else { ok, equal }. */
  function exCanon(s) {
    var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
    return String(s == null ? '' : s).toLowerCase().replace(/[−–—]/g, '-').replace(/[⁻⁰¹²³⁴-⁹]+/g, function (m) { return '^(' + m.replace(/./g, function (c) { return SUP[c]; }) + ')'; })
      .replace(/[×·⋅]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^').replace(/[\[{]/g, '(').replace(/[\]}]/g, ')').replace(/\s+/g, '').replace(/\.$/, '');
  }
  /* A sum of terms, { 'x2y1': coefficient }; null when it cannot be read. */
  function exParse(s) {
    var i = 0, bad = false;
    var mul = function (a, b) { var o = {}; Object.keys(a).forEach(function (k) { Object.keys(b).forEach(function (j) { var m = join(k, j); o[m] = (o[m] || 0) + a[k] * b[j]; }); }); return tidy(o); };
    var tidy = function (o) { Object.keys(o).forEach(function (k) { if (Math.abs(o[k]) < 1e-9) delete o[k]; }); return o; };
    var vars = function (k) { var v = {}; (k.match(/[a-z]-?\d+/g) || []).forEach(function (x) { v[x[0]] = +x.slice(1); }); return v; };
    var name = function (v) { return Object.keys(v).filter(function (x) { return v[x]; }).sort().map(function (x) { return x + v[x]; }).join(''); };
    var join = function (k, j) { var a = vars(k), b = vars(j); Object.keys(b).forEach(function (x) { a[x] = (a[x] || 0) + b[x]; }); return name(a); };
    var inv = function (a) { var k = Object.keys(a); if (k.length !== 1) { bad = true; return a; } var v = vars(k[0]), o = {}; Object.keys(v).forEach(function (x) { v[x] = -v[x]; }); o[name(v)] = 1 / a[k[0]]; return o; };
    var pow = function (a, n) { if (Math.abs(n) > 60) { bad = true; return a; } if (n < 0) return pow(inv(a), -n); var o = { '': 1 }; if (Object.keys(a).length > 1 && n > 6) { bad = true; return a; } while (n--) o = mul(o, a); return o; };
    function sum() { var o = {}, sg = 1, t; if (s[i] === '+' || s[i] === '-') sg = s[i++] === '-' ? -1 : 1;
      for (;;) { t = product(); if (bad) return o; Object.keys(t).forEach(function (k) { o[k] = (o[k] || 0) + sg * t[k]; }); if (s[i] === '+' || s[i] === '-') sg = s[i++] === '-' ? -1 : 1; else return tidy(o); } }
    function product() { var o = power(), d;
      while (!bad && i < s.length && s[i] !== ')' && s[i] !== '+' && s[i] !== '-') { d = s[i] === '/'; if (d || s[i] === '*') i++; o = mul(o, d ? inv(power()) : power()); } return o; }
    function power() { var a = atom(), m; if (!bad && s[i] === '^') { m = /^\^(?:\((-?\d+)\)|(-?\d+))/.exec(s.slice(i)); if (!m) { bad = true; return a; } i += m[0].length; a = pow(a, +(m[1] || m[2])); } return a; }
    function atom() { var m, o = {}; if (s[i] === '-') { i++; return mul({ '': -1 }, power()); }
      if (s[i] === '(') { i++; o = sum(); if (s[i] !== ')') bad = true; i++; return o; }
      if ((m = /^\d+(?:\.\d+)?|^\.\d+/.exec(s.slice(i)))) { i += m[0].length; o[''] = parseFloat(m[0]); return o; }
      if (/[a-z]/.test(s[i] || '')) { o[s[i++] + '1'] = 1; return o; }
      bad = true; return o; }
    if (!s) return null;
    var r = sum(); return bad || i < s.length ? null : r;
  }
  function exSame(a, b) { var k = Object.keys(a); return k.length === Object.keys(b).length && k.every(function (x) { return b[x] !== undefined && Math.abs(a[x] - b[x]) < 1e-6; }); }
  /* The terms, or the factors, outside every bracket. */
  function exSplit(s, re) { var d = 0, out = [], cur = ''; s.split('').forEach(function (c, i) { if (c === '(') d++; if (c === ')') d--; if (!d && re.test(c) && cur && s[i - 1] !== '^') { out.push(cur); cur = ''; if (c === '*') return; } cur += c; }); if (cur) out.push(cur); return out; }
  function exPlainExp(s) { return s.replace(/\^\((-?\d+)\)/g, '^$1'); }
  /* Each letter once a term, one number a term, one term for each kind. */
  function exFinished(s, poly) {
    s = exPlainExp(s).replace(/(^|[^\d.])1\*?(?=[a-z])/g, '$1').replace(/^\((.*)\)$/, function (m, x) { return /[()]/.test(x) ? m : x; });
    if (/[()]/.test(s)) return false;
    var terms = exSplit(s, /[+-]/);
    if (terms.length !== Math.max(1, Object.keys(poly).length)) return false;
    return terms.every(function (t) {
      var b = t.replace(/\^-?\d+/g, ''), L = b.match(/[a-z]/g) || [], n = b.replace(/^[+-]?1\//, '').match(/[\d.]+/g) || [];
      if (n.length > 1) { var f = /^[+-]?\(?(\d+)\/(\d+)\)?\*?[a-z]*$/.exec(b) || /^[+-]?(\d+)\*?[a-z]+\/(\d+)$/.exec(b); if (!f || gcd(+f[1], +f[2]) !== 1) return false; }
      return L.every(function (x, i) { return L.indexOf(x) === i; });
    });
  }
  /* The number (or single term) standing outside the brackets, no sign. */
  function exOuter(s) { var o = { '': 1 }, n = 0; var rest = s.replace(/\([^()]*\)(?:\^\d+)?/g, function (m) { n++; return '*'; }).replace(/^[+-]/, '').replace(/^\*+|\*+$/g, '').replace(/\*{2,}/g, '*'); if (rest) o = exParse(rest); return o && n ? JSON.stringify(Object.keys(o).map(function (k) { return [k, Math.abs(o[k])]; })) + n : ''; }
  var EX_VERBS = /\b(?:simplify|expand|factor(?:i[sz]e)?|combine|evaluate|rewrite|write|solve|for|the|this|expression|like|terms|fully|completely|out|using|positive|exponents?|as|one|power|single)\b:?/g;
  function exprGrade(typed, correct, equation, header) {
    var c = exCanon(correct), t = exCanon(typed), raw = String(equation == null ? '' : equation).toLowerCase(), e = exCanon(equation);
    if (!c || c.length > 60 || /[<>≤≥≠,;√π%$°'"|]|pi|sqrt/.test(c)) return null;
    /* a power left as a power: "2^7" may be typed 128, never 27 */
    if (/^\(?-?\d+\)?\^\(?-?\d+\)?$/.test(c)) {
      var P = exParse(c), T = /[a-z]/.test(t) ? null : exParse(t); if (!P) return null;
      var eq0 = !!T && exSame(P, T), short0 = (t.match(/\d+/g) || []).length <= 2 && !/\)\^|[*]/.test(t.replace(/^\(-?\d+\)\^/, ''));
      return { ok: eq0 && short0, equal: eq0 };
    }
    var pre = /^([a-z]|[fgh]\([a-z]\))=/.exec(c), body = pre ? c.slice(pre[0].length) : c;
    if (body.indexOf('=') >= 0 || !/[a-z]/.test(body) || /[a-z]{3}/.test(body)) return null;
    /* "60 in" for "5 ft to in", "15 m²" for "5 m × 3 m": a number with its unit. A
       lone letter is a unit only where the problem writes it apart from its
       number ("5 m"), so 5m + 2m is still an expression. */
    var un = /^-?[\d.\/]+([a-z]{1,2})(?:\^\(?[23]\)?)?$/.exec(body);
    if (un && /^(?:mm|cm|km|in|ft|yd|mi|mg|kg|lb|oz|ml)$/.test(un[1])) return null;
    if (un && un[1].length === 1 && /[mgshlc]/.test(un[1]) && (new RegExp('\\d\\s+' + un[1] + '\\b').test(raw) || /\d\s*(?:mm|cm|km|in|ft|yd|mi|mg|kg|lb|oz|ml)\b/.test(raw))) return null;
    var poly = exParse(body), letters = (body.match(/[a-z]/g) || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    /* "12 m" is a length and "x7" is not a power: a single term is read this way
       only when its letters are the ones in a problem made of symbols. */
    var clean = raw.replace(EX_VERBS, ' '), symbolic = !/[a-z]{3}/.test(clean) && letters.every(function (x) { return clean.indexOf(x) >= 0; });
    var one = !poly || Object.keys(poly).length < 2;
    if ((one && !pre || /[a-z]{2}/.test(body)) && !symbolic) return null;
    if (one && pre && !symbolic && /^-?[\d.\/]+[a-z]{1,2}(?:\^\d)?$/.test(body)) return null;
    if (!poly) return /[a-z]/.test(t) ? null : { ok: false, equal: false };
    var side = t.split('=');
    if (side.length > 2) return { ok: false, equal: false };
    if (side.length === 2) {
      var head = pre ? pre[1] : '', at = side[0] === head ? 1 : side[1] === head ? 0 : -1;
      if (!pre && /^[a-z]?$/.test(side[0])) at = side[0] && letters.indexOf(side[0]) >= 0 ? -1 : 1;
      if (at < 0) return { ok: false, equal: false };
      t = side[at];
    }
    var tp = exParse(t);
    if (!tp || !exSame(tp, poly)) return { ok: false, equal: false };
    var rearr = /solve|isolat|rearrang|make|in terms of/i.test(String(header || '')) || !!pre;
    if (t === e && c !== e) return { ok: false, equal: true };
    if (rearr) return { ok: true, equal: true };
    var ok = /\(/.test(exPlainExp(body)) ? /\(/.test(exPlainExp(t)) && exOuter(t) === exOuter(body) : exFinished(t, poly);
    return { ok: ok, equal: true };
  }

  window.SFMathGen = {
    exprGrade: exprGrade,
    parse: function (x) { return exParse(exCanon(x)); },
    promptFor: promptFor,
    topicFor: topicFor,
    equations: equations,
    wordFor: wordFor,
    general: GENERAL_EXTRA.slice(),
    families: function () { var o = {}; for (var k in EQ) if (EQ.hasOwnProperty(k)) o[k] = EQ[k].length; return o; },
    wordCount: function () { return WP.all.length; }
  };
})();
