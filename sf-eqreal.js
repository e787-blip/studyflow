/* Two equation cards from everyday life (Dec 2026): "Price tag" - percent off,
   tax and tip (CCSS 7.RP.A.3) - and "Get it alone" - rearrange a formula
   (HSA.CED.A.4). Every number and key is computed here in whole-number
   arithmetic; no model call, no model number. A card replaces one of the
   day's own bigequation cards (same type, same count: invariant 1).
   No DOM; window.SFEqReal only. */
(function () {
  function hash(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function money(c) { /* cents -> "12.50" or "12" */
    var d = Math.floor(c / 100), r = c % 100;
    return r ? d + '.' + (r < 10 ? '0' : '') + r : String(d);
  }

  /* ── Price tag ─────────────────────────────────────────────────────── */
  var SCEN = [
    { kind: 'off', pcts: [10, 20, 25, 30, 40, 50], text: function (p, n) { return 'A jacket costs $' + n + '. This week it is ' + p + '% off. What is the sale price?'; } },
    { kind: 'off', pcts: [15, 20, 25, 40], text: function (p, n) { return 'Headphones are $' + n + ' and the store takes ' + p + '% off. What do you pay?'; } },
    { kind: 'tax', pcts: [5, 10, 20], text: function (p, n) { return 'A game costs $' + n + ' before ' + p + '% sales tax. What is the total at the register?'; } },
    { kind: 'tip', pcts: [10, 15, 20], text: function (p, n) { return 'Dinner is $' + n + ' and you leave a ' + p + '% tip. What is the bill with the tip?'; } },
    { kind: 'up', pcts: [10, 20, 25, 50], text: function (p, n) { return 'A shop buys a bike for $' + n + ' and marks it up ' + p + '%. What is the selling price?'; } }
  ];
  /* The price must make every cent exact: n * (100 +- p) divisible by 100. */
  function price(p, kind, h) {
    var m = kind === 'off' ? 100 - p : 100 + p, step = 100 / gcd(100, m), out = [];
    for (var n = step; n <= 400; n += step) if (n >= 20) out.push(n);
    return out[h % out.length];
  }
  function priceTag(seed) {
    var h = hash(seed), s = SCEN[h % SCEN.length], p = s.pcts[(h >> 3) % s.pcts.length];
    var n = price(p, s.kind, h >> 5), m = s.kind === 'off' ? 100 - p : 100 + p;
    var cents = n * m; /* n dollars * m/100 -> cents = n * m */
    var right = m / 100;
    /* The wrong multipliers are the real mistakes: only the percent itself,
       the opposite direction, and the percent as a whole number. */
    var opp = s.kind === 'off' ? 100 + p : 100 - p;
    var opts = [right, p / 100, opp / 100, p / 10].filter(function (v, i, a) { return a.indexOf(v) === i; });
    var order = opts.map(function (v, i) { return { v: v, k: hash(seed + i) }; }).sort(function (a, b) { return a.k - b.k; });
    return { kind: s.kind, pct: p, n: n, text: s.text(p, n), mult: right, opts: order.map(function (o) { return o.v; }),
      cents: cents, answer: money(cents), change: money(n * p) };
  }
  function multText(v) { return String(Math.round(v * 100) / 100).replace(/^0\./, '0.'); }
  function judgeMoney(raw, t) {
    var s = String(raw).replace(/[$,\s]/g, '');
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return false;
    var parts = s.split('.'), c = parseInt(parts[0], 10) * 100 + (parts[1] ? parseInt((parts[1] + '0').slice(0, 2), 10) : 0);
    return c === t.cents;
  }

  /* ── Get it alone ──────────────────────────────────────────────────── */
  /* vars in order; f(v) is the true relation as "left = right" in the form
     target = g(others). Each formula can be solved for several letters. */
  var FORMS = [
    { name: 'distance', show: 'd = r × t', vars: { d: 'distance', r: 'speed', t: 'time' }, use: 'A car goes at r mph for t hours.',
      solve: { r: function (v) { return v.d / v.t; }, t: function (v) { return v.d / v.r; } }, shown: { r: 'r = d ÷ t', t: 't = d ÷ r' },
      gen: { r: [2, 6, 3], t: [3, 5, 4] } },
    { name: 'area of a rectangle', show: 'A = l × w', vars: { A: 'area', l: 'length', w: 'width' },
      solve: { l: function (v) { return v.A / v.w; }, w: function (v) { return v.A / v.l; } }, shown: { l: 'l = A ÷ w', w: 'w = A ÷ l' } },
    { name: 'interest', show: 'I = P × r × t', vars: { I: 'interest', P: 'money saved', r: 'rate', t: 'years' },
      solve: { P: function (v) { return v.I / (v.r * v.t); }, t: function (v) { return v.I / (v.P * v.r); } }, shown: { P: 'P = I ÷ (r × t)', t: 't = I ÷ (P × r)' } },
    { name: 'perimeter of a rectangle', show: 'P = 2l + 2w', vars: { P: 'perimeter', l: 'length', w: 'width' },
      solve: { w: function (v) { return (v.P - 2 * v.l) / 2; }, l: function (v) { return (v.P - 2 * v.w) / 2; } }, shown: { w: 'w = (P − 2l) ÷ 2', l: 'l = (P − 2w) ÷ 2' } },
    { name: 'temperature', show: 'F = 9/5 × C + 32', vars: { F: 'Fahrenheit', C: 'Celsius' },
      solve: { C: function (v) { return (v.F - 32) * 5 / 9; } }, shown: { C: 'C = (F − 32) × 5/9' } }
  ];

  /* A small safe reader for what the learner types: numbers, letters, + - * / ×
     ÷ and brackets. Anything else is refused (null). No eval. */
  function evalExpr(src, vars) {
    var s = String(src).replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
    if (!s || s.length > 40 || !/^[0-9a-zA-Z.+\-*\/()]+$/.test(s)) return null;
    var i = 0, bad = false;
    function peek() { return s.charAt(i); }
    function num() {
      var m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)); if (!m) return null; i += m[0].length; return parseFloat(m[0]);
    }
    function atom() {
      var c = peek(), v;
      if (c === '(') { i++; v = expr(); if (peek() !== ')') { bad = true; return 0; } i++; return v; }
      if (c === '-') { i++; return -atom(); }
      if (/\d|\./.test(c)) { v = num(); if (v === null) { bad = true; return 0; } return v; }
      if (/[a-zA-Z]/.test(c)) {
        if (!Object.prototype.hasOwnProperty.call(vars, c)) { bad = true; return 0; }
        i++; return vars[c];
      }
      bad = true; return 0;
    }
    function factor() {
      var v = atom();
      /* "2l", "5(F-32)" and "9C" mean times; a letter after a letter too. */
      while (!bad && /[a-zA-Z(]/.test(peek()) || (!bad && /\d/.test(peek()) && false)) v *= atom();
      return v;
    }
    function term() {
      var v = factor();
      while (!bad && (peek() === '*' || peek() === '/')) { var o = s.charAt(i++), r = factor(); v = o === '*' ? v * r : v / r; }
      return v;
    }
    function expr() {
      var v = term();
      while (!bad && (peek() === '+' || peek() === '-')) { var o = s.charAt(i++), r = term(); v = o === '+' ? v + r : v - r; }
      return v;
    }
    var out = expr();
    if (bad || i !== s.length || !isFinite(out)) return null;
    return out;
  }
  /* The learner may write "t = d/r" or just "d/r". The left side must be the
     letter asked for. Right when it agrees with the true formula at six
     different sets of numbers (so any equivalent form is accepted). */
  function judgeRearr(raw, g) {
    var s = String(raw).replace(/\s+/g, ''), m = /^([a-zA-Z])=(.+)$/.exec(s);
    if (m && m[1] !== g.target) return false;
    var body = m ? m[2] : s;
    if (/=/.test(body)) return false;
    var names = Object.keys(g.form.vars).filter(function (k) { return k !== g.target; });
    for (var t = 0; t < 6; t++) {
      var v = {}, full = {};
      names.forEach(function (k, j) { v[k] = 2 + ((t * 7 + j * 5 + 3) % 9) + (t % 2) * 0.5; });
      /* Build the true value: the target from the formula, given the others. */
      var want = truth(g.form, g.target, v);
      var got = evalExpr(body, v);
      if (got === null || want === null || Math.abs(got - want) > 1e-6 * Math.max(1, Math.abs(want))) return false;
    }
    /* A reply that is only the letter, or just a number, never passes the six checks above. */
    return true;
  }
  /* The target in terms of the others: pick the other letters freely, then
     compute the one that is isolated by the formula. d = r*t etc. */
  function truth(f, target, v) {
    var all = {}, k;
    for (k in v) all[k] = v[k];
    switch (f.show) {
      case 'd = r × t': return target === 'r' ? all.d / all.t : all.d / all.r;
      case 'A = l × w': return target === 'l' ? all.A / all.w : all.A / all.l;
      case 'I = P × r × t': return target === 'P' ? all.I / (all.r * all.t) : all.I / (all.P * all.r);
      case 'P = 2l + 2w': return target === 'w' ? (all.P - 2 * all.l) / 2 : (all.P - 2 * all.w) / 2;
      case 'F = 9/5 × C + 32': return (all.F - 32) * 5 / 9;
    }
    return null;
  }
  function pickValues(f, target, h) {
    /* Whole-number values so the "use it" step has a clean whole answer. */
    var v = {}, ans = 2 + (h % 9), a, b;
    switch (f.show) {
      case 'd = r × t': a = 2 + ((h >> 3) % 8) * 5; b = ans + 1; v = target === 'r' ? { d: ans * b, t: b } : { d: ans * a, r: a }; ans = target === 'r' ? ans : ans; break;
      case 'A = l × w': a = 3 + ((h >> 3) % 8); v = target === 'l' ? { A: ans * a, w: a } : { A: ans * a, l: a }; break;
      case 'I = P × r × t': a = [2, 5, 4][(h >> 3) % 3]; b = 2 + ((h >> 4) % 4); v = target === 'P' ? { I: ans * 50 * a * b / 100 * 2, r: a / 100, t: b } : { I: 0 }; break;
      case 'P = 2l + 2w': a = 3 + ((h >> 3) % 9); v = target === 'w' ? { P: 2 * a + 2 * ans, l: a } : { P: 2 * ans + 2 * a, w: a }; break;
      case 'F = 9/5 × C + 32': ans = 5 * (1 + (h % 12)) - 10; v = { F: ans * 9 / 5 + 32 }; break;
    }
    return { v: v, ans: ans };
  }
  var PICK = [[0, 'r'], [0, 't'], [1, 'l'], [1, 'w'], [3, 'w'], [3, 'l'], [4, 'C']];
  function getItAlone(seed) {
    var h = hash(seed), pk = PICK[h % PICK.length], f = FORMS[pk[0]], target = pk[1];
    var pv = pickValues(f, target, h >> 4);
    var g = { form: f, target: target };
    var given = Object.keys(pv.v).map(function (k) { return k + ' = ' + (k === 'r' && f.show.indexOf('I =') === 0 ? pv.v[k] * 100 + '%' : pv.v[k]); });
    /* Check the key with the checked formula, not by trust. */
    var back = truth(f, target, pv.v);
    if (Math.abs(back - pv.ans) > 1e-9) return null;
    return { form: f, target: target, formula: f.show, shown: f.shown[target], name: f.name, label: f.vars[target],
      given: given, answer: pv.ans, values: pv.v };
  }
  /* Right when the typed number matches (a trailing unit or % is ignored). */
  function judgeNumber(raw, want) {
    var s = String(raw).replace(/[−–]/g, '-').replace(/[^0-9.\-\/]/g, '');
    if (!/^-?\d+(\.\d+)?$/.test(s)) return false;
    return Math.abs(parseFloat(s) - want) < 1e-9;
  }

  /* Which of a day's equation cards become these. At most two, none in the
     first three, never two in a row, and the title steers: a percent day gets
     price tags, a formulas / geometry / physics day gets rearranging. */
  function assign(cards, opts) {
    opts = opts || {};
    var title = String(opts.title || '').toLowerCase(), topic = (window.SFMathGen && SFMathGen.topicFor) ? SFMathGen.topicFor(title) : '';
    var wantPrice = topic === 'percent' || /percent|discount|tax|tip|interest|markup|sale/.test(title);
    var wantRearr = /formula|literal|rearrang|isolate|geometry|perimeter|area|physics|speed|temperature/.test(title) || topic === 'geometry' || topic === 'multistep';
    var kinds = [];
    if (wantPrice) kinds.push('price');
    if (wantRearr) kinds.push('alone');
    if (!kinds.length) kinds.push((opts.dayIndex || 0) % 2 ? 'alone' : 'price'); /* any other maths day: one of them */
    var n = 0, idx = [], done = 0, taken = {};
    cards.forEach(function (c, i) {
      if (!c || c.type !== 'bigequation' || c.isPretest || c.isReview || c.mode || !c.q) return;
      if (++n > 3) idx.push(i);
    });
    var limit = kinds.length > 1 ? 2 : 1;
    idx.forEach(function (i, j) {
      if (done >= limit || taken[i - 1] || taken[i] || taken[i + 1]) return;
      var kind = kinds[done % kinds.length], seed = (opts.seed || '') + '|' + i + '|' + done, q;
      if (kind === 'price') {
        var t = priceTag(seed);
        q = { question: 'Price tag', equation: t.text, answer: t.answer, difficulty: 'Medium', real: t, realKind: 'price',
          hint: 'A percent is a multiplier. Off means you keep (100 − ' + t.pct + ')% of the price; tax and tips add to it.',
          explanation: 'The multiplier is ' + multText(t.mult) + ', and ' + t.n + ' × ' + multText(t.mult) + ' = ' + t.answer + '.' };
      } else {
        var g = getItAlone(seed);
        if (!g) return;
        q = { question: 'Get it alone', equation: g.formula + ', solve for ' + g.target, answer: String(g.answer), difficulty: 'Medium', real: g, realKind: 'alone',
          hint: 'Do the same thing to both sides until ' + g.target + ' stands alone.',
          explanation: g.formula + ' becomes ' + g.shown + '. With ' + g.given.join(', ') + ', ' + g.target + ' = ' + g.answer + '.' };
      }
      c.q = q; c.mode = kind === 'price' ? 'price' : 'alone'; taken[i] = true; done++;
    });
    return done;
  }

  window.SFEqReal = { priceTag: priceTag, judgeMoney: judgeMoney, multText: multText, getItAlone: getItAlone, judgeRearr: judgeRearr,
    judgeNumber: judgeNumber, evalExpr: evalExpr, assign: assign, money: money };
})();
