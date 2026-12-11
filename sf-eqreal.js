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
    { kind: 'up', pcts: [10, 20, 25, 40], text: function (p, n) { return 'A shop buys a bike for $' + n + ' and marks the price up ' + p + '%. What is the new price?'; } },
    /* Dec 11: backwards. The sale price is known, the old one is asked:
       old × 0.8 = 48, so old = 48 ÷ 0.8. The usual slip is adding the 20%
       back on (48 × 1.2), which the card names. */
    { kind: 'was', pcts: [10, 20, 25, 40], text: function (p, n) { return 'After ' + p + '% off, a pair of shoes costs $' + n + '. What was the price before the sale?'; } }
  ];
  /* A price whose answer comes out in whole dollars: n × m / 100 whole. */
  function price(p, kind, h, max) {
    var m = kind === 'off' ? 100 - p : 100 + p, step = 100 / gcd(100, m), out = [];
    for (var n = step; n <= (max || 300); n += step) if (n >= 20) out.push(n);
    return out[h % out.length];
  }
  function multText(v) { return String(Math.round(v * 100) / 100); }
  function priceTag(seed) {
    var h = hash(seed), s = SCEN[h % SCEN.length], p = s.pcts[(h >> 3) % s.pcts.length];
    var down = s.kind === 'off' || s.kind === 'was';
    var n = price(p, down ? 'off' : s.kind, h >> 5, s.kind === 'was' ? 160 : 0), m = down ? 100 - p : 100 + p;
    var opp = down ? 100 + p : 100 - p;
    /* The wrong multipliers are the usual mistakes: the percent alone (the
       change, not the new price), the wrong direction, and the percent as a
       whole number. */
    var vals = [m / 100, p / 100, opp / 100, p];
    var order = vals.map(function (v, i) { return { v: v, k: hash(seed + '#' + i) }; })
      .sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.v; });
    var cents = n * m;
    if (s.kind === 'was') {
      /* n is the OLD price here; the story gives the sale price. */
      var sale = cents / 100;
      return { kind: 'was', pct: p, n: sale, old: n, text: s.text(p, sale), mult: m / 100, opts: order,
        cents: n * 100, answer: String(n), keep: m, addBack: money(Math.round(sale * (100 + p))) };
    }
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
      up: 'The new price is the old one plus the markup: 100% + ' + t.pct + '% = ' + t.keep + '%.',
      was: 'The sale price is what is left of the old price: 100% − ' + t.pct + '% = ' + t.keep + '%.' }[t.kind];
    if (t.kind === 'was') return w + ' So old × ' + multText(t.mult) + ' = ' + t.n + ', and old = ' + t.n + ' ÷ ' + multText(t.mult) + ' = ' + t.answer + '.';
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

  /* ── Set up the proportion (Dec 10) ─────────────────────────────────── */
  /* A story with two quantities that grow together. The learner puts the
     three numbers and x into a frame whose ROWS are named by unit (cups on
     top, loaves under), so like units sit across: 3/2 = x/8. Then solves.
     The pair is built as (p·s1, q·s1) and (p·s2, q·s2) with p ≠ q coprime,
     so the answer is whole and the "add the difference" mistake gives a
     different number. CCSS 7.RP.A.2c, 7.RP.A.3, 6.RP.A.3b. */
  var RATIO = [
    { top: 'cups of flour', bot: 'loaves', ask: 'top',
      text: function (a, b, c) { return 'A recipe uses ' + a + ' cups of flour for ' + b + ' loaves. How many cups for ' + c + ' loaves?'; } },
    { top: 'cm on the map', bot: 'km', ask: 'bot',
      text: function (a, b, c) { return 'On a map, ' + a + ' cm stands for ' + b + ' km. How many km does ' + c + ' cm stand for?'; } },
    { top: 'dollars', bot: 'pounds', ask: 'top',
      text: function (a, b, c) { return 'Apples cost $' + a + ' for ' + b + ' pounds. What do ' + c + ' pounds cost?'; } },
    { top: 'miles', bot: 'hours', ask: 'top',
      text: function (a, b, c) { return 'A bus goes ' + a + ' miles in ' + b + ' hours at a steady speed. How far does it go in ' + c + ' hours?'; } },
    { top: 'cans of paint', bot: 'rooms', ask: 'bot',
      text: function (a, b, c) { return 'Painters use ' + a + ' cans of paint for ' + b + ' rooms. How many rooms can ' + c + ' cans paint?'; } },
    { top: 'cups of juice', bot: 'cups of water', ask: 'bot',
      text: function (a, b, c) { return 'A drink mixes ' + a + ' cups of juice with ' + b + ' cups of water. How much water goes with ' + c + ' cups of juice?'; } }
  ];
  var PQ = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 4]];
  function proportion(seed) {
    for (var k = 0; k < 40; k++) {
      var h = hash(seed + (k ? '~' + k : '')), sc = RATIO[h % RATIO.length], pq = PQ[(h >> 3) % PQ.length];
      var s1 = 2 + ((h >> 7) % 4), s2 = s1 + 1 + ((h >> 10) % 5);
      if ((h >> 13) % 2) { var tmp = s1; s1 = s2; s2 = tmp; }
      var top1 = pq[0] * s1, bot1 = pq[1] * s1, top2 = pq[0] * s2, bot2 = pq[1] * s2;
      var known = sc.ask === 'top' ? bot2 : top2, answer = sc.ask === 'top' ? top2 : bot2;
      /* the "add the same amount" mistake: answer = other + (known − its partner) */
      var additive = sc.ask === 'top' ? top1 + (bot2 - bot1) : bot1 + (top2 - top1);
      var nums = [top1, bot1, known];
      if (nums[0] === nums[1] || nums[0] === nums[2] || nums[1] === nums[2] || additive === answer || answer > 200) continue;
      return { top: sc.top, bot: sc.bot, ask: sc.ask, text: sc.text(top1, bot1, known),
        top1: top1, bot1: bot1, top2: sc.ask === 'top' ? null : top2, bot2: sc.ask === 'top' ? bot2 : null,
        known: known, answer: answer, additive: additive,
        chips: [String(top1), String(bot1), String(known), 'x'] };
    }
    return null;
  }
  /* slots: [topL, botL, topR, botR], each a chip string. Right when each
     column is one of the story's two situations and each row holds its
     own unit: the given pair in one column, the known number and x in the
     other, either column first. */
  function judgeProportion(slots, t) {
    if (!slots || slots.length !== 4 || slots.some(function (s) { return !s; })) return false;
    var A = { top: String(t.top1), bot: String(t.bot1) };
    var B = t.ask === 'top' ? { top: 'x', bot: String(t.known) } : { top: String(t.known), bot: 'x' };
    function col(i, c) { return slots[i] === c.top && slots[i + 1] === c.bot; }
    return (col(0, A) && col(2, B)) || (col(0, B) && col(2, A));
  }
  function whyProportion(t) {
    var a = t.ask === 'top';
    return 'Like units go across: ' + t.top1 + ' ' + t.top + ' / ' + t.bot1 + ' ' + t.bot + ' = ' +
      (a ? 'x / ' + t.known : t.known + ' / x') + '. Cross-multiply: ' +
      (a ? t.bot1 + 'x = ' + t.top1 + ' × ' + t.known : t.top1 + 'x = ' + t.bot1 + ' × ' + t.known) +
      ', so x = ' + t.answer + '.';
  }

  /* ── Find the rule (Dec 10) ─────────────────────────────────────────── */
  /* A table from everyday life, y = m·x + b, that does NOT start at x = 0
     and steps x by 2 or 3: the two errors this card is for are taking the
     first y as the start, and taking the change in y as the rate without
     dividing by the change in x. The learner types m and b into
     "y = __ × x + __", then uses the rule past the table. CCSS 8.F.B.4. */
  var RULES = [
    { x: 'Months', y: 'Total paid ($)', money: true, ms: [15, 20, 25, 30, 35], bs: [20, 30, 40, 50, 60],
      say: 'A phone plan charges a sign-up fee, then the same amount each month.', ask: function (x) { return 'What is the total after ' + x + ' months?'; } },
    { x: 'Miles', y: 'Fare ($)', money: true, ms: [2, 3, 4], bs: [3, 4, 5, 6],
      say: 'A taxi charges a fee to start, then the same amount for each mile.', ask: function (x) { return 'What is the fare for ' + x + ' miles?'; } },
    { x: 'Weeks', y: 'Saved ($)', money: true, ms: [5, 8, 10, 12, 15], bs: [10, 20, 25, 40],
      say: 'Maya had some money saved, then added the same amount every week.', ask: function (x) { return 'How much will she have after ' + x + ' weeks?'; } },
    { x: 'Hours', y: 'Height (cm)', money: false, ms: [-2, -3], bs: [40, 45, 50, 60],
      say: 'A candle burns down the same amount every hour.', ask: function (x) { return 'How tall is it after ' + x + ' hours?'; } },
    { x: 'Minutes', y: 'Water (liters)', money: false, ms: [-4, -5, -6], bs: [120, 150, 180],
      say: 'A tank drains the same amount every minute.', ask: function (x) { return 'How much water is left after ' + x + ' minutes?'; } }
  ];
  function rule(seed) {
    for (var k = 0; k < 40; k++) {
      var h = hash(seed + (k ? '~' + k : '')), sc = RULES[h % RULES.length];
      var m = sc.ms[(h >> 3) % sc.ms.length], b = sc.bs[(h >> 6) % sc.bs.length];
      var x0 = 1 + ((h >> 9) % 3), dx = 2 + ((h >> 11) % 2), xs = [0, 1, 2, 3].map(function (i) { return x0 + i * dx; });
      var xp = xs[3] + dx * (2 + ((h >> 13) % 3));
      var ys = xs.map(function (x) { return m * x + b; }), yp = m * xp + b;
      /* a falling quantity must still be there at the question's x */
      if (yp <= 0 || ys[0] === b) continue;
      return { xName: sc.x, yName: sc.y, money: sc.money, say: sc.say, ask: sc.ask(xp), xs: xs, ys: ys,
        m: m, b: b, dx: dx, dy: m * dx, xp: xp, answer: yp };
    }
    return null;
  }
  /* What a wrong pair says about the slip, so the card can name it. */
  function ruleSlip(mRaw, bRaw, r) {
    var n = function (s) { s = String(s).replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, ''); return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; };
    var m = n(mRaw), b = n(bRaw), out = [];
    if (m === r.dy && r.dx !== 1) out.push('step');
    if (b === r.ys[0]) out.push('first');
    if (m === -r.m && m !== r.m) out.push('sign');
    return { m: m === r.m, b: b === r.b, slips: out };
  }
  function whyRule(r) {
    var unit = r.money ? '$' : '', sign = r.m < 0 ? '−' : '+';
    return 'Each step of ' + r.dx + ' ' + r.xName.toLowerCase() + ' changes it by ' + sign + unit + Math.abs(r.dy) +
      ', so each 1 changes it by ' + sign + unit + Math.abs(r.m) + '. Work back from ' + r.xs[0] + ' to 0' +
      ': ' + unit + r.ys[0] + ' ' + (r.m < 0 ? '+ ' : '− ') + unit + Math.abs(r.m * r.xs[0]) + ' = ' + unit + r.b +
      ' at 0. So y = ' + ruleText(r) + ', and at ' + r.xp + ': ' + String(r.m).replace('-', '−') + ' × ' + r.xp + ' + ' + r.b + ' = ' + r.answer + '.';
  }
  function ruleText(r) { return (r.m < 0 ? '−' : '') + Math.abs(r.m) + 'x + ' + r.b;
  }

  /* The model for a question that carries {realKind, realSeed}. */
  function model(q) {
    if (!q || !q.realSeed) return null;
    if (q.realKind === 'price') return priceTag(q.realSeed);
    if (q.realKind === 'alone') return getItAlone(q.realSeed);
    if (q.realKind === 'ratio') return proportion(q.realSeed);
    if (q.realKind === 'rule') return rule(q.realSeed);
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
    /* A ratios day (or one that names proportions, unit rates, scale or
       recipes) sets up proportions; a linear-functions day finds the rule. */
    if ((topic === 'ratios' && !/rate of change/.test(title)) || /proportion|\bratios?\b|unit rates?|scale (?:drawing|factor)|\bmap scale|recipe/.test(title)) out.push('ratio');
    if (topic !== 'quadratics' && topic !== 'systems' && topic !== 'exponents' &&
        (topic === 'lines' || /rate of change|linear (?:function|relationship|model|equation)|\bslope|intercept|y\s*=\s*mx|function table|input.output|initial value/.test(title))) out.push('rule');
    return out;
  }
  /* At most two cards a day, only in place of the app's own generated
     equations, never among the first three equations, never next to another
     special equation card (Same to both sides, Write the equation, or each
     other). Run AFTER SFEqMoves.assign. opts.method: the plan carries the
     teacher's way, so no price tag (it teaches the multiplier method). */
  function assign(cards, opts) {
    opts = opts || {};
    /* The teacher's own method: no price tag (it teaches the multiplier) and
       no proportion frame (it teaches one setup); a teacher may use unit
       rates or a ratio table. Find the rule asks only for numbers. */
    var kinds = kindsFor(opts.title).filter(function (k) { return !((k === 'price' || k === 'ratio') && opts.method); });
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
      } else if (kind === 'ratio') {
        var pr = proportion(seed);
        if (!pr) return;
        q = { type: 'bigequation', question: 'Set up the proportion', equation: pr.text, answer: String(pr.answer), difficulty: 'Medium',
          realKind: 'ratio', realSeed: seed, _generated: true,
          hint: 'Put like units across: ' + pr.top + ' on top, ' + pr.bot + ' underneath.',
          explanation: whyProportion(pr) };
      } else if (kind === 'rule') {
        var ru = rule(seed);
        if (!ru) return;
        q = { type: 'bigequation', question: 'Find the rule', equation: ru.say + ' ' + ru.ask, answer: String(ru.answer), difficulty: 'Medium',
          realKind: 'rule', realSeed: seed, _generated: true,
          hint: 'How much does it change for each 1? Then work back to 0.',
          explanation: whyRule(ru) };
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
    assign: assign, money: money, FORMS: FORMS,
    proportion: proportion, judgeProportion: judgeProportion, whyProportion: whyProportion,
    rule: rule, ruleSlip: ruleSlip, whyRule: whyRule, ruleText: ruleText };
  if (typeof window !== 'undefined') window.SFEqReal = api;
})();
