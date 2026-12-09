/* Two equation cards from everyday life (Dec 2026).
   "Price tag" - percent off, tax, tips and markups as ONE multiplication
   (CCSS 7.RP.A.3). "Get it alone" - rearrange a formula, then use it
   (HSA.CED.A.4). Every number and key is computed here; no model call and
   no model number. A card takes the place of one of the app's OWN generated
   equation cards (_generated), so the day keeps its count of equations
   (invariant 1) and the model's questions are never replaced.
   The question carries only {realKind, realSeed}: the card is rebuilt from
   the seed every time it is shown, so a retry, a saved review or a reload
   draws the same problem. No DOM; window.SFEqReal only. */
(function () {
  function hash(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function money(c) { /* cents -> "12.50" or "12" */
    var d = Math.floor(c / 100), r = c % 100;
    return r ? d + '.' + (r < 10 ? '0' : '') + r : String(d);
  }

  /* ── Price tag ─────────────────────────────────────────────────────── */
  /* 50% is left out on purpose: "× 0.5" is then both the right multiplier
     and the "percent alone" mistake, so the card would lose a choice. */
  var SCEN = [
    { kind: 'off', pcts: [10, 20, 25, 30, 40], text: function (p, n) { return 'A jacket costs $' + n + '. This week it is ' + p + '% off. What is the sale price?'; } },
    { kind: 'off', pcts: [15, 20, 25, 40], text: function (p, n) { return 'Headphones cost $' + n + ' and the store takes ' + p + '% off. What do you pay?'; } },
    { kind: 'tax', pcts: [5, 8, 10], text: function (p, n) { return 'A game costs $' + n + ' before ' + p + '% sales tax. What is the total at the register?'; } },
    { kind: 'tip', pcts: [15, 18, 20], text: function (p, n) { return 'Dinner costs $' + n + ' and you leave a ' + p + '% tip. What is the bill with the tip?'; } },
    { kind: 'up', pcts: [10, 20, 25, 40], text: function (p, n) { return 'A shop buys a bike for $' + n + ' and marks the price up ' + p + '%. What is the new price?'; } }
  ];
  /* A price whose answer comes out in whole dollars: n × m / 100 whole. */
  function price(p, kind, h) {
    var m = kind === 'off' ? 100 - p : 100 + p, step = 100 / gcd(100, m), out = [];
    for (var n = step; n <= 300; n += step) if (n >= 20) out.push(n);
    return out[h % out.length];
  }
  function multText(v) { return String(Math.round(v * 100) / 100); }
  function priceTag(seed) {
    var h = hash(seed), s = SCEN[h % SCEN.length], p = s.pcts[(h >> 3) % s.pcts.length];
    var n = price(p, s.kind, h >> 5), m = s.kind === 'off' ? 100 - p : 100 + p;
    var opp = s.kind === 'off' ? 100 + p : 100 - p;
    /* The wrong multipliers are the usual mistakes: the percent alone (the
       change, not the new price), the wrong direction, and the percent as a
       whole number. */
    var vals = [m / 100, p / 100, opp / 100, p];
    var order = vals.map(function (v, i) { return { v: v, k: hash(seed + '#' + i) }; })
      .sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.v; });
    var cents = n * m;
    return { kind: s.kind, pct: p, n: n, text: s.text(p, n), mult: m / 100, opts: order,
      cents: cents, answer: money(cents), keep: m };
  }
  function judgeMoney(raw, t) {
    var s = String(raw).replace(/[$,\s]/g, '');
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return false;
    var parts = s.split('.'), c = parseInt(parts[0], 10) * 100 + (parts[1] ? parseInt((parts[1] + '0').slice(0, 2), 10) : 0);
    return c === t.cents;
  }
  function why(t) {
    var w = { off: 'You pay what is left: 100% − ' + t.pct + '% = ' + t.keep + '%.',
      tax: 'You pay the price plus the tax: 100% + ' + t.pct + '% = ' + t.keep + '%.',
      tip: 'You pay the bill plus the tip: 100% + ' + t.pct + '% = ' + t.keep + '%.',
      up: 'The new price is the old one plus the markup: 100% + ' + t.pct + '% = ' + t.keep + '%.' }[t.kind];
    return w + ' So ' + t.n + ' × ' + multText(t.mult) + ' = ' + t.answer + '.';
  }

  /* ── Get it alone ──────────────────────────────────────────────────── */
  var FORMS = [
    { key: 'drt', show: 'd = r × t', vars: ['d', 'r', 't'], nums: [],
      truth: function (target, v) { return target === 'r' ? v.d / v.t : v.d / v.r; },
      shown: { r: 'r = d ÷ t', t: 't = d ÷ r' } },
    /* Length and width are capitals: a lowercase l reads as a 1 or an I. */
    { key: 'alw', show: 'A = L × W', vars: ['A', 'L', 'W'], nums: [],
      truth: function (target, v) { return target === 'L' ? v.A / v.W : v.A / v.L; },
      shown: { L: 'L = A ÷ W', W: 'W = A ÷ L' } },
    { key: 'plw', show: 'P = 2L + 2W', vars: ['P', 'L', 'W'], nums: ['2'],
      truth: function (target, v) { return target === 'W' ? (v.P - 2 * v.L) / 2 : (v.P - 2 * v.W) / 2; },
      shown: { W: 'W = (P − 2L) ÷ 2', L: 'L = (P − 2W) ÷ 2' } },
    { key: 'fc', show: 'F = 9/5 × C + 32', vars: ['F', 'C'], nums: ['5', '9', '32'],
      truth: function (target, v) { return (v.F - 32) * 5 / 9; },
      shown: { C: 'C = (F − 32) × 5/9' } }
  ];
  var PICK = [[0, 'r'], [0, 't'], [1, 'L'], [1, 'W'], [2, 'W'], [2, 'L'], [3, 'C']];

  /* A small safe reader for a formula: numbers, letters, + − × ÷ and
     brackets. No eval. Writing two things side by side ("2l", "5/9(F − 32)")
     multiplies, at the same level as × and ÷, left to right, as a calculator
     reads it. A letter not in `vars` (case forgiven when it cannot clash)
     makes the whole thing unreadable (null). */
  function evalExpr(src, vars) {
    var s = String(src).replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/');
    if (!s.trim() || s.length > 60 || !/^[0-9a-zA-Z.+\-*\/()\s]+$/.test(s)) return null;
    var toks = s.match(/\d+(?:\.\d+)?|\.\d+|[a-zA-Z]|[-+*\/()]/g) || [], i = 0, bad = false;
    function look(name) {
      if (Object.prototype.hasOwnProperty.call(vars, name)) return vars[name];
      var hit = Object.keys(vars).filter(function (k) { return k.toLowerCase() === name.toLowerCase(); });
      if (hit.length === 1) return vars[hit[0]];
      bad = true; return 0;
    }
    function startsAtom(t) { return t !== undefined && (t === '(' || /^[\d.a-zA-Z]/.test(t)); }
    function atom() {
      var t = toks[i];
      if (t === '(') { i++; var v = expr(); if (toks[i] !== ')') { bad = true; return 0; } i++; return v; }
      if (t === '-') { i++; return -atom(); }
      if (t !== undefined && /^[\d.]/.test(t)) { i++; return parseFloat(t); }
      if (t !== undefined && /^[a-zA-Z]$/.test(t)) { i++; return look(t); }
      bad = true; return 0;
    }
    function term() {
      var v = atom();
      while (!bad) {
        var t = toks[i];
        if (t === '*' || t === '/') { i++; var r = atom(); v = t === '*' ? v * r : v / r; }
        else if (startsAtom(t)) v *= atom();
        else break;
      }
      return v;
    }
    function expr() {
      var v = term();
      while (!bad && (toks[i] === '+' || toks[i] === '-')) { var o = toks[i++], r = term(); v = o === '+' ? v + r : v - r; }
      return v;
    }
    var out = expr();
    if (bad || i !== toks.length || !isFinite(out)) return null;
    return out;
  }
  /* "t = d ÷ r" or just "d ÷ r". Right when the left side is the letter
     asked for, the right side does not use it, and the two agree with the
     true formula at six different sets of numbers - so any correct form is
     accepted (d/r, d × 1/r...). */
  function judgeRearr(raw, g) {
    var s = String(raw).replace(/\s+/g, ''), parts = s.split('=');
    if (parts.length > 2) return false;
    var body = parts.length === 2 ? parts[1] : parts[0];
    if (parts.length === 2 && parts[0].toLowerCase() !== g.target.toLowerCase()) return false;
    if (!body) return false;
    var f = FORMS[g.form], names = f.vars.filter(function (k) { return k !== g.target; });
    for (var t = 0; t < 6; t++) {
      var v = {};
      names.forEach(function (k, j) { v[k] = 3 + ((t * 7 + j * 5 + 3) % 11) + (t % 2) * 0.5; });
      var want = f.truth(g.target, v), got = evalExpr(body, v);
      if (got === null || Math.abs(got - want) > 1e-6 * Math.max(1, Math.abs(want))) return false;
    }
    return true;
  }
  /* Whole-number values, so "use it" has a clean answer. */
  function pickValues(fi, target, h) {
    var a = h % 7, b = (h >> 3) % 5;
    switch (FORMS[fi].key) {
      case 'drt':
        if (target === 't') { var r = [30, 40, 45, 50, 60, 55, 35][a], t = 2 + b; return { v: { d: r * t, r: r }, ans: t, unit: 'hours',
          story: 'A train travels ' + r * t + ' miles at ' + r + ' miles per hour. How many hours does the trip take?' }; }
        var r2 = [12, 15, 20, 24, 30, 40, 45][a], t2 = 2 + b; return { v: { d: r2 * t2, t: t2 }, ans: r2, unit: 'miles per hour',
          story: 'A cyclist rides ' + r2 * t2 + ' miles in ' + t2 + ' hours. What is the speed in miles per hour?' };
      case 'alw':
        var l = 6 + a * 2, w = 3 + b;
        if (target === 'L') return { v: { A: l * w, W: w }, ans: l, unit: 'feet', story: 'A rug covers ' + l * w + ' square feet and is ' + w + ' feet wide. How long is it?' };
        return { v: { A: l * w, L: l }, ans: w, unit: 'feet', story: 'A garden bed covers ' + l * w + ' square feet and is ' + l + ' feet long. How wide is it?' };
      case 'plw':
        var L = 10 + a * 3, W = 4 + b * 2;
        if (target === 'W') return { v: { P: 2 * L + 2 * W, L: L }, ans: W, unit: 'meters', story: 'A fence around a field is ' + (2 * L + 2 * W) + ' meters long. The field is ' + L + ' meters long. How wide is it?' };
        return { v: { P: 2 * L + 2 * W, W: W }, ans: L, unit: 'meters', story: 'A picture frame has a perimeter of ' + (2 * L + 2 * W) + ' cm and is ' + W + ' cm wide. How long is it?' };
      case 'fc':
        var C = [-10, 0, 5, 10, 15, 20, 25, 30, 35, 40][(a + b * 3) % 10], F = C * 9 / 5 + 32;
        return { v: { F: F }, ans: C, unit: '°C', story: 'A weather app says it is ' + F + '°F. What is that in °C?' };
    }
    return null;
  }
  function getItAlone(seed) {
    var h = hash(seed), pk = PICK[h % PICK.length], f = FORMS[pk[0]], target = pk[1];
    var pv = pickValues(pk[0], target, h >> 4);
    /* Check the key with the formula itself, not by trust. */
    if (!pv || Math.abs(f.truth(target, pv.v) - pv.ans) > 1e-9) return null;
    var others = f.vars.filter(function (k) { return k !== target; });
    /* The tile bank: the letters, the formula's own numbers, the four signs
       and brackets. The letter asked for and "=" stand on the line already. */
    var tiles = others.concat(f.nums, ['+', '−', '×', '÷', '(', ')']);
    return { form: pk[0], target: target, formula: f.show, shown: f.shown[target], tiles: tiles,
      story: pv.story, given: pv.v, answer: pv.ans, unit: pv.unit };
  }
  function judgeNumber(raw, want) {
    var s = String(raw).replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, '');
    if (!/^-?\d+(\.\d+)?$/.test(s)) return false;
    return Math.abs(parseFloat(s) - want) < 1e-9;
  }

  /* The model for a question that carries {realKind, realSeed}. */
  function model(q) {
    if (!q || !q.realSeed) return null;
    if (q.realKind === 'price') return priceTag(q.realSeed);
    if (q.realKind === 'alone') return getItAlone(q.realSeed);
    return null;
  }

  /* Which days get them: the lesson's TITLE must name the skill. A percent
     day gets price tags; a formulas, area, perimeter, speed or temperature
     day gets rearranging. Any other maths day (systems, quadratics,
     fractions...) gets neither, so it never loses an equation of its own
     kind to an off-topic one. */
  function kindsFor(title) {
    title = String(title || '').toLowerCase();
    var topic = (typeof window !== 'undefined' && window.SFMathGen && window.SFMathGen.topicFor) ? window.SFMathGen.topicFor(title) : '';
    var out = [];
    if (topic === 'percent' || /percent|discount|sales? tax|\btax\b|\btips?\b|gratuit|mark-?ups?|mark-?downs?|commission/.test(title)) out.push('price');
    if (/formula|literal|rearrang|isolat|subject of|perimeter|\barea\b|speed|distance|temperature|celsius|fahrenheit/.test(title)) out.push('alone');
    return out;
  }
  /* At most two cards a day, only in place of the app's own generated
     equations, never among the first three equations, never next to another
     special equation card (Same to both sides, Write the equation, or each
     other). Run AFTER SFEqMoves.assign. opts.method: the plan carries the
     teacher's way, so no price tag (it teaches the multiplier method). */
  function assign(cards, opts) {
    opts = opts || {};
    var kinds = kindsFor(opts.title).filter(function (k) { return !(k === 'price' && opts.method); });
    if (!kinds.length) return 0;
    var n = 0, idx = [], done = 0;
    var special = function (c) { return !!(c && (c.mode || (c.q && c.q.realKind))); };
    cards.forEach(function (c, i) {
      if (!c || c.type !== 'bigequation' || !c.q) return;
      if (c.isPretest || c.isReview || c.isSpacedRepeat) return;
      if (++n <= 3) return;
      if (c.q._generated && !special(c)) idx.push(i);
    });
    var limit = 2;
    idx.forEach(function (i) {
      if (done >= limit || special(cards[i - 1]) || special(cards[i + 1]) || special(cards[i])) return;
      var kind = kinds[done % kinds.length], seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|' + i, q;
      if (kind === 'price') {
        var t = priceTag(seed);
        q = { type: 'bigequation', question: 'Price tag', equation: t.text, answer: t.answer, difficulty: 'Medium',
          realKind: 'price', realSeed: seed, _generated: true,
          hint: 'Write the new price as the old price times one number.',
          explanation: why(t) };
      } else {
        var g = getItAlone(seed);
        if (!g) return;
        q = { type: 'bigequation', question: 'Get it alone', equation: g.story, answer: String(g.answer), difficulty: 'Medium',
          realKind: 'alone', realSeed: seed, _generated: true,
          hint: 'Undo what is done to ' + g.target + ', the same way on both sides, until ' + g.target + ' stands alone.',
          explanation: g.formula + ' becomes ' + g.shown + '. Then ' + g.target + ' = ' + g.answer + ' ' + g.unit + '.' };
      }
      cards[i].q = q; done++;
    });
    return done;
  }

  var api = { priceTag: priceTag, judgeMoney: judgeMoney, multText: multText, why: why, getItAlone: getItAlone,
    judgeRearr: judgeRearr, judgeNumber: judgeNumber, evalExpr: evalExpr, model: model, kindsFor: kindsFor,
    assign: assign, money: money, FORMS: FORMS };
  if (typeof window !== 'undefined') window.SFEqReal = api;
})();
