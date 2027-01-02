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

  /* 25000 -> "25,000"; four digits stay plain, as the answer is typed. */
  function commas(n) { n = String(n); return n.length < 5 ? n : n.replace(/\B(?=(\d{3})+$)/g, ','); }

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


  /* ── Shade the answer (Dec 11) ──────────────────────────────────────── */
  /* A story that needs an inequality, CCSS 7.EE.B.4b ("graph the solution
     set ... and interpret it in the context of the problem") and 6.EE.B.8.
     Three steps: pick the sign the story's words call for ("at most" ≤,
     "less than" <, "at least" ≥, "more than" >); mark x on a number line
     (where, open or closed, which way); then say the answer in WHOLE
     things. The form is q + p·x ⋈ r with x a count, so the boundary b is
     whole and on a tick; p < 0 (a tank draining, a battery running down)
     flips the sign when you divide, which is the classic slip. A strict
     sign moves the whole-number answer one off the boundary, the second
     slip. Every key is computed here. */
  var SIGNS = ['≤', '≥', '<', '>'];
  var FLIP = { '≤': '≥', '≥': '≤', '<': '>', '>': '<' };
  var INEQ = [
    { unit: 'rides', ask: 'most', qs: [5, 8, 10, 12], ps: [3, 4, 5, 6], bs: [4, 5, 6, 7, 8, 9],
      words: { '≤': 'at most', '<': 'less than' },
      text: function (q, p, r, w) { return 'A fair costs $' + q + ' to get in and $' + p + ' for each ride. Kai can spend ' + w + ' $' + r + '.'; },
      q2: 'What is the most rides Kai can go on?' },
    { unit: 'weeks', ask: 'fewest', qs: [20, 30, 40, 50], ps: [5, 10, 15], bs: [3, 4, 5, 6, 7, 8, 9],
      words: { '≥': 'at least', '>': 'more than' },
      text: function (q, p, r, w) { return 'Lena has $' + q + ' and saves $' + p + ' each week. She wants to have ' + w + ' $' + r + '.'; },
      q2: 'What is the fewest whole weeks she needs?' },
    { unit: 'boxes', ask: 'most', qs: [70, 80, 90], ps: [15, 20, 25], bs: [6, 7, 8, 9, 10, 11, 12],
      words: { '≤': 'at most', '<': 'less than' },
      text: function (q, p, r, w) { return 'A worker who weighs ' + q + ' kg rides a lift with boxes of ' + p + ' kg each. The lift must carry ' + w + ' ' + r + ' kg.'; },
      q2: 'What is the most boxes that can go with the worker?' },
    { unit: 'minutes', ask: 'fewest', qs: [100, 120, 150, 200], ps: [-4, -5, -8, -10], bs: [5, 6, 7, 8, 9, 10, 11, 12],
      words: { '≤': 'at most', '<': 'less than' },
      text: function (q, p, r, w) { return 'A tank holds ' + q + ' liters and drains ' + (-p) + ' liters each minute. We wait until it holds ' + w + ' ' + r + ' liters.'; },
      q2: 'What is the fewest whole minutes to wait?' },
    { unit: 'hours', ask: 'most', qs: [100], ps: [-5, -8, -10, -12], bs: [3, 4, 5, 6, 7],
      words: { '≥': 'at least', '>': 'more than' },
      text: function (q, p, r, w) { return 'A phone starts at ' + q + '% battery and uses ' + (-p) + '% each hour. Ana wants it to keep ' + w + ' ' + r + '%.'; },
      q2: 'What is the most whole hours she can use it?' }
  ];
  function shade(seed) {
    for (var k = 0; k < 40; k++) {
      var h = hash(seed + (k ? '~' + k : '')), sc = INEQ[h % INEQ.length];
      var q = sc.qs[(h >> 3) % sc.qs.length], p = sc.ps[(h >> 5) % sc.ps.length], b = sc.bs[(h >> 7) % sc.bs.length];
      var r = q + p * b, signs = Object.keys(sc.words), sign = signs[(h >> 10) % signs.length];
      if (r <= 0) continue;
      var sol = p < 0 ? FLIP[sign] : sign;                 /* x ⋈ b after dividing by p */
      var closed = sol === '≤' || sol === '≥', right = sol === '>' || sol === '≥';
      var answer = right ? (closed ? b : b + 1) : (closed ? b : b - 1);
      if (answer < 1) continue;
      var lo = b - 1 - ((h >> 12) % 5);                    /* 7 ticks, b at index 1..5 */
      return { unit: sc.unit, ask: sc.ask, q: q, p: p, r: r, b: b, sign: sign, sol: sol, closed: closed, right: right,
        text: sc.text(q, p, r, sc.words[sign]), q2: sc.q2, answer: answer, ticks: [0, 1, 2, 3, 4, 5, 6].map(function (i) { return lo + i; }),
        lhs: p > 0 ? q + ' + ' + p + 'x' : q + ' − ' + (-p) + 'x' };
    }
    return null;
  }
  /* Does whole x satisfy the story? (The test plugs the answer back in.) */
  function shadeHolds(t, x) {
    var v = t.q + t.p * x;
    return t.sign === '≤' ? v <= t.r : t.sign === '<' ? v < t.r : t.sign === '≥' ? v >= t.r : v > t.r;
  }
  /* A marked line: {at, closed, right}. What is wrong with it, by name. */
  function shadeSlips(line, t) {
    var out = [];
    if (!line || line.at == null) return ['none'];
    if (line.at !== t.b) out.push('where');
    if (line.closed !== t.closed) out.push('dot');
    if (line.right !== t.right) out.push(t.p < 0 ? 'flip' : 'way');
    return out;
  }
  function solText(t) { return 'x ' + t.sol + ' ' + t.b; }
  function whyShade(t) {
    var steps = t.lhs + ' ' + t.sign + ' ' + t.r + '. ';
    steps += t.p > 0
      ? 'Take away ' + t.q + ': ' + t.p + 'x ' + t.sign + ' ' + (t.r - t.q) + '. Divide by ' + t.p + ': ' + solText(t) + '. '
      : 'Take away ' + t.q + ': −' + (-t.p) + 'x ' + t.sign + ' ' + (t.r - t.q) + '. Divide by −' + (-t.p) + ', and the sign flips: ' + solText(t) + '. ';
    steps += (t.closed ? 'The dot is closed: ' + t.b + ' counts. ' : 'The dot is open: ' + t.b + ' itself does not count. ');
    steps += 'So the ' + t.ask + ' whole ' + t.unit + ' is ' + t.answer + '.';
    return steps;
  }

  /* ── Convert the units (Dec 11) ─────────────────────────────────────── */
  /* CCSS 6.RP.A.3d ("use ratio reasoning to convert measurement units")
     and N-Q.A.1 ("use units ... to guide the solution"). The learner builds
     a chain of conversion fractions, each a true pair equal to 1 (5280 ft
     = 1 mi), turning each so the unit it should cancel sits opposite, then
     works out the number. One fraction in the bank is from another
     measure. Every answer is whole, and checked in the test. */
  var UNITS = { mi: 'mi', ft: 'ft', yd: 'yd', inch: 'in', h: 'h', min: 'min', s: 's', d: 'days', wk: 'weeks',
    km: 'km', m: 'm', gal: 'gal', qt: 'qt', cup: 'cups', floz: 'fl oz', lb: 'lb', oz: 'oz', kg: 'kg', g: 'g', usd: '$', cent: '¢' };
  var FACTS = {
    mift: ['mi', 'ft', 5280], ftin: ['ft', 'inch', 12], ydft: ['yd', 'ft', 3], hmin: ['h', 'min', 60], mins: ['min', 's', 60],
    dh: ['d', 'h', 24], wkd: ['wk', 'd', 7], kmm: ['km', 'm', 1000], galqt: ['gal', 'qt', 4], qtcup: ['qt', 'cup', 4],
    cupfloz: ['cup', 'floz', 8], lboz: ['lb', 'oz', 16], kgg: ['kg', 'g', 1000], usdcent: ['usd', 'cent', 100]
  };
  var CONV = [
    { from: ['mi'], to: ['ft'], path: ['mift'], odd: 'ydft', vals: [2, 3],
      text: function (v) { return 'A hiking trail is ' + v + ' miles long. How many feet is that?'; } },
    { from: ['inch'], to: ['ft'], path: ['ftin'], odd: 'ydft', vals: [36, 48, 60, 72, 96],
      text: function (v) { return 'A shelf board is ' + v + ' inches long. How many feet is that?'; } },
    { from: ['floz'], to: ['cup'], path: ['cupfloz'], odd: 'qtcup', vals: [24, 32, 40, 48, 56],
      text: function (v) { return 'A pitcher holds ' + v + ' fluid ounces of lemonade. How many cups is that?'; } },
    { from: ['oz'], to: ['lb'], path: ['lboz'], odd: 'kgg', vals: [32, 48, 64, 80],
      text: function (v) { return 'A bag of flour weighs ' + v + ' ounces. How many pounds is that?'; } },
    { from: ['h'], to: ['s'], path: ['hmin', 'mins'], odd: 'dh', vals: [2, 3],
      text: function (v) { return 'A movie lasts ' + v + ' hours. How many seconds is that?'; } },
    { from: ['gal'], to: ['cup'], path: ['galqt', 'qtcup'], odd: 'cupfloz', vals: [2, 3, 5],
      text: function (v) { return 'A jug holds ' + v + ' gallons of milk. How many cups is that?'; } },
    { from: ['wk'], to: ['h'], path: ['wkd', 'dh'], odd: 'hmin', vals: [2, 3],
      text: function (v) { return 'Summer camp lasts ' + v + ' weeks. How many hours is that?'; } },
    { from: ['km', 'h'], to: ['m', 'min'], path: ['kmm', 'hmin'], odd: 'mins', vals: [60, 72, 90, 120],
      text: function (v) { return 'A train travels ' + v + ' kilometers per hour. How many meters per minute is that?'; } },
    { from: ['usd', 'lb'], to: ['cent', 'oz'], path: ['usdcent', 'lboz'], odd: 'kgg', vals: [4, 8, 12, 16],
      text: function (v) { return 'Grapes cost $' + v + ' per pound. How many cents per ounce is that?'; } }
  ];
  /* A tile: {f: fact key, up: true when the BIG number's unit is on top}. */
  function tileParts(t) {
    var f = FACTS[t.f];
    return t.up ? { top: [f[2], f[1]], bot: [1, f[0]] } : { top: [1, f[0]], bot: [f[2], f[1]] };
  }
  function unitsOf(c, tiles) {
    var net = {};
    var add = function (u, d) { net[u] = (net[u] || 0) + d; if (!net[u]) delete net[u]; };
    add(c.from[0], 1); if (c.from[1]) add(c.from[1], -1);
    (tiles || []).forEach(function (t) { if (!t) return; var pp = tileParts(t); add(pp.top[1], 1); add(pp.bot[1], -1); });
    return net;
  }
  function chainValue(c, tiles) {
    var v = c.v;
    tiles.forEach(function (t) { var pp = tileParts(t); v = v * pp.top[0] / pp.bot[0]; });
    return v;
  }
  function convert(seed) {
    var h = hash(seed), c = CONV[h % CONV.length], v = c.vals[(h >> 4) % c.vals.length];
    var t = { from: c.from, to: c.to, v: v, text: c.text(v), path: c.path, odd: c.odd };
    /* the right chain: each fact turned so the unit before it cancels */
    var right = [], net = unitsOf(t, []);
    c.path.forEach(function (k) { var f = FACTS[k], up = !!net[f[0]] && net[f[0]] > 0; var tl = { f: k, up: up }; right.push(tl); net = unitsOf(t, right); });
    t.right = right; t.answer = chainValue(t, right);
    /* the bank: every needed fact plus the odd one, each turned by the
       seed (not always the right way), in a seeded order */
    t.bank = c.path.concat([c.odd]).map(function (k, i) { return { f: k, up: !!((h >> (8 + i)) & 1), k: hash(seed + '#' + k) }; })
      .sort(function (a, b) { return a.k - b.k; }).map(function (o) { return { f: o.f, up: o.up }; });
    t.target = {}; t.target[c.to[0]] = 1; if (c.to[1]) t.target[c.to[1]] = -1;
    return t;
  }
  function sameUnits(a, b) {
    var ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(function (k) { return a[k] === b[k]; });
  }
  function judgeChain(tiles, t) {
    return !!tiles && tiles.length === t.path.length && tiles.every(Boolean) && sameUnits(unitsOf(t, tiles), t.target);
  }
  /* Units left over that the answer should not have, in words. */
  function chainLeft(tiles, t) {
    var net = unitsOf(t, tiles), out = [];
    Object.keys(net).forEach(function (u) {
      if (t.target[u] === net[u]) return;
      out.push(net[u] > 0 ? UNITS[u] + ' is still on top' : UNITS[u] + ' is still on the bottom');
    });
    return out;
  }
  var ONE = { d: 'day', wk: 'week', cup: 'cup' };
  /* "1 day", not "1 days": n is the number in front, when there is one. */
  function unitName(u, n) { return n === 1 && ONE[u] ? ONE[u] : UNITS[u]; }
  function convText(t) { return (t.from[0] === 'usd' ? '$' + t.v : t.v + ' ' + UNITS[t.from[0]]) + (t.from[1] ? ' per ' + UNITS[t.from[1]] : ''); }
  function whyConvert(t) {
    var parts = t.right.map(function (tl) { var pp = tileParts(tl); return pp.top[0] + ' ' + unitName(pp.top[1], pp.top[0]) + ' / ' + pp.bot[0] + ' ' + unitName(pp.bot[1], pp.bot[0]); });
    var nums = t.right.map(function (tl) { var pp = tileParts(tl); return pp.top[0] === 1 ? '÷ ' + pp.bot[0] : '× ' + pp.top[0]; });
    return 'Each fraction is two equal amounts, so it equals 1. Turn each one so the unit you want gone is across from itself: ' +
      convText(t) + ' × ' + parts.join(' × ') + '. The units cancel and leave ' + UNITS[t.to[0]] + (t.to[1] ? ' per ' + UNITS[t.to[1]] : '') +
      '. Then ' + t.v + ' ' + nums.join(' ') + ' = ' + t.answer + '.';
  }


  /* ── Simple interest (Dec 13) ──────────────────────────────────────────
     Savings that earn and loans that cost: I = P × r × t. The learner puts
     the story's three numbers where they belong (principal, yearly rate,
     time), picks the working that has the percent as a decimal AND the time
     in years, then types the interest (or the total). CCSS 7.RP.A.3
     ("simple interest"); everyday: savings accounts, loans, credit cards.
     Whole dollars only, so every key is exact. */
  var INTEREST = [
    { id: 'save', ask: 'I', text: function (P, r, tt) { return 'You put $' + P + ' in a savings account that pays ' + r + '% simple interest a year. How much interest do you earn in ' + tt + '?'; } },
    { id: 'loan', ask: 'I', text: function (P, r, tt) { return 'A family borrows $' + P + ' at ' + r + '% simple interest a year. How much interest do they pay over ' + tt + '?'; } },
    { id: 'bond', ask: 'T', text: function (P, r, tt) { return 'A $' + P + ' savings bond earns ' + r + '% simple interest a year. How much is it worth after ' + tt + '?'; } },
    { id: 'card', ask: 'T', text: function (P, r, tt) { return 'You owe $' + P + ' and are charged ' + r + '% simple interest a year. If you pay nothing for ' + tt + ', how much do you owe?'; } }
  ];
  function interest(seed) {
    var h = hash('int|' + seed), s = INTEREST[h % INTEREST.length];
    for (var k = 0; k < 80; k++) {
      var g = hash(seed + '|i' + k);
      var P = 100 * (2 + g % 19), r = [2, 3, 4, 5, 6, 8][(g >> 5) % 6];
      var months = (g >> 9) % 3 === 0 ? [6, 9, 18, 24, 30, 36][(g >> 11) % 6] : 12 * (2 + (g >> 11) % 4);
      var I = P * r * months / 1200;
      if (I !== Math.round(I) || I < 10) continue;
      var yrs = months / 12, tt = months % 12 === 0 ? yrs + ' years' : months + ' months';
      var dec = r / 100, mon = months % 12 !== 0;
      var ans = s.ask === 'I' ? I : P + I;
      var fmt = function (v) { return String(Math.round(v * 1000) / 1000); };
      /* the four workings; the right one first (shuffled on the card) */
      var opts = [
        { id: 'ok', txt: P + ' × ' + fmt(dec) + ' × ' + fmt(yrs) },
        { id: 'pct', txt: P + ' × ' + r + ' × ' + fmt(yrs) },
        mon ? { id: 'mon', txt: P + ' × ' + fmt(dec) + ' × ' + months } : { id: 'not', txt: P + ' × ' + fmt(dec) },
        { id: 'add', txt: P + ' + ' + fmt(dec) + ' + ' + fmt(yrs) }
      ];
      return { kind: 'interest', id: s.id, ask: s.ask, text: s.text(P, r, tt), P: P, r: r, months: months, yrs: yrs, tt: tt, mon: mon,
        I: I, answer: ans, opts: opts,
        slips: { pct: P * r * yrs, mon: P * dec * months, not: P * dec, I: I } };
    }
    return null;
  }
  function interestSlip(n, t) {
    n = Number(n);
    if (t.ask === 'T' && n === t.I) return 'forgotP';
    if (n === t.slips.pct && n !== t.answer) return 'pct';
    if (t.mon && n === t.slips.mon && n !== t.answer) return 'mon';
    if (t.ask === 'T' && n === t.P - t.I) return 'minus';
    return '';
  }
  function whyInterest(t) {
    var base = 'Interest = P × r × t = ' + t.P + ' × ' + (t.r / 100) + ' × ' + (Math.round(t.yrs * 1000) / 1000) + ' = ' + t.I + ' dollars.';
    return t.ask === 'I' ? base : base + ' You still owe or hold the starting $' + t.P + ' too: ' + t.P + ' + ' + t.I + ' = $' + t.answer + '.';
  }

  /* ── Hit the average (Dec 13) ──────────────────────────────────────────
     "Your scores are 82, 90 and 76. What do you need on the next test to
     average 85?" An average is the total divided by how many, so the total
     you need is the goal times ALL the scores (the new one too), and the
     missing score is what is left after the ones you have. CCSS 6.SP.A.3,
     6.SP.B.5c, 7.EE.B.4a; everyday: grades, game scores, race times. */
  var AVG = [
    { id: 'test', what: 'test', unit: 'points', text: function (list, g, c) { return 'Your scores on your first ' + ['','','','three','four'][arguments[2]] + ' tests are ' + list + '. What score do you need on the next test to bring your average to ' + g + '?'; } },
    { id: 'game', what: 'game', unit: 'points', text: function (list, g) { return 'You scored ' + list + ' points in your first games. How many points do you need in the next game to average ' + g + ' a game?'; } },
    { id: 'quiz', what: 'quiz', unit: 'points', text: function (list, g) { return 'Your quiz scores so far are ' + list + '. What do you need on the last quiz to finish with an average of ' + g + '?'; } }
  ];
  function listText(a) { return a.length < 2 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function average(seed) {
    var h = hash('avg|' + seed), s = AVG[h % AVG.length];
    for (var k = 0; k < 80; k++) {
      var g = hash(seed + '|a' + k), cnt = 3 + g % 2, goal = 70 + 5 * ((g >> 3) % 6), arr = [], sum = 0;
      for (var i = 0; i < cnt; i++) { var v = goal - 14 + ((g >> (6 + 3 * i)) % 24); arr.push(v); sum += v; }
      var n = cnt + 1, total = goal * n, need = total - sum;
      /* a real, reachable, different-from-everything score */
      if (need < 60 || need > 100 || arr.some(function (v, i) { return arr.indexOf(v) !== i || v > 100 || v < 40; }) || need === goal || arr.indexOf(need) >= 0) continue;
      return { kind: 'avg', id: s.id, what: s.what, unit: s.unit, text: s.text(listText(arr), goal, cnt), scores: arr, goal: goal, count: cnt, n: n,
        sum: sum, total: total, answer: need, wrongTotal: goal * cnt };
    }
    return null;
  }
  function avgTotalSlip(n, t) { n = Number(n); return n === t.wrongTotal ? 'count' : n === t.sum ? 'sum' : ''; }
  function avgSlip(n, t) {
    n = Number(n);
    if (n === t.total) return 'total';
    if (n === t.goal) return 'goal';
    if (n === t.wrongTotal - t.sum) return 'count';
    return '';
  }
  function whyAvg(t) {
    return 'An average is the total divided by how many. With the next ' + t.what + ' there are ' + t.n + ', so you need ' + t.goal + ' × ' + t.n + ' = ' + t.total +
      ' in all. You have ' + t.scores.join(' + ') + ' = ' + t.sum + ', so you need ' + t.total + ' − ' + t.sum + ' = ' + t.answer + '.';
  }

  /* ── Two orders (Dec 22) ───────────────────────────────────────────────
     Two receipts, two unknown prices. Write the first as an equation, make it
     enough times over that one item matches, take the other order away, then
     read off both prices. CCSS 8.EE.C.8c, HSA.CED.A.3, HSA.REI.C.6. "Solved
     for only one variable" is a named systems error (Booth et al. 2014), so
     both prices are asked. No study of this card's shape; question-design 27. */
  var ORDERS = [
    { id: 'taco', A: 'taco', As: 'tacos', B: 'lemonade', Bs: 'lemonades', va: 't', vb: 'l', where: 'At a food truck' },
    { id: 'movie', A: 'ticket', As: 'tickets', B: 'popcorn bag', Bs: 'popcorn bags', va: 't', vb: 'p', where: 'At the cinema' },
    { id: 'school', A: 'notebook', As: 'notebooks', B: 'marker', Bs: 'markers', va: 'n', vb: 'm', where: 'At the school store' },
    { id: 'garden', A: 'rose bush', As: 'rose bushes', B: 'soil bag', Bs: 'soil bags', va: 'r', vb: 's', where: 'At a garden shop' },
    { id: 'pool', A: 'towel', As: 'towels', B: 'ball', Bs: 'balls', va: 't', vb: 'b', where: 'At the pool shop' }
  ];
  function items(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function receipts(seed) {
    var h = hash('receipts|' + seed), s = ORDERS[h % ORDERS.length];
    for (var i = 0; i < 2000; i++) {
      var g = hash(seed + '|r' + i), x = 3 + g % 10, y = 2 + (g >> 4) % 8, a = 2 + (g >> 7) % 3, b = 2 + (g >> 9) % 4, k = 2 + (g >> 11) % 2;
      var n = 2 + (g >> 13) % 5, c = k * a, d = k * b - n, T1 = a * x + b * y, T2 = c * x + d * y;
      if (x === y || d < 1 || c > 9 || k * b > 12) continue;
      if ([a, b, c, d, T1, T2].indexOf(x) >= 0 || [a, b, c, d, T1, T2].indexOf(y) >= 0) continue;
      var eqs = [
        { id: 'ok', txt: a + s.va + ' + ' + b + s.vb + ' = ' + T1 },
        { id: 'swap', txt: (a === b ? a + s.va + ' = ' + T1 + s.vb : b + s.va + ' + ' + a + s.vb + ' = ' + T1) },
        { id: 'lump', txt: (a + b) + '(' + s.va + ' + ' + s.vb + ') = ' + T1 }];
      var rot = (g >> 17) % 3;
      return { id: s.id, A: s.A, As: s.As, B: s.B, Bs: s.Bs, va: s.va, vb: s.vb, x: x, y: y, a: a, b: b, c: c, d: d, k: k, n: n,
        T1: T1, T2: T2, gap: n * y, short: s.where + ' you see two orders. What does one ' + s.A + ' cost, and one ' + s.B + '?', eqs: eqs.slice(rot).concat(eqs.slice(0, rot)), answer: x + ', ' + y,
        text: s.where + ', ' + items(a, s.A, s.As) + ' and ' + items(b, s.B, s.Bs) + ' cost $' + T1 + '. ' +
          items(c, s.A, s.As) + ' and ' + items(d, s.B, s.Bs) + ' cost $' + T2 + '. What does each one cost?' };
    }
    return null;
  }
  function judgeWhole(raw, want) {
    var v = String(raw).replace(/[$,\s]/g, '');
    return /^\d+(\.0+)?$/.test(v) && Number(v) === want;
  }
  /* stage: 'total' (order 1 k times over), 'gap' (after taking order 2 away),
     'b' then 'a' (the two prices). */
  function receiptSlip(stage, raw, t) {
    var v = Number(String(raw).replace(/[$,\s]/g, ''));
    if (stage === 'total') return v === t.T1 ? 'items' : v === t.T1 + t.k ? 'plus' : '';
    if (stage === 'gap') return v === t.k * t.T1 + t.T2 ? 'added' : v === t.T2 - t.T1 ? 'unscaled' : v === t.y ? 'one' : '';
    if (stage === 'b') return v === t.gap ? 'all' : v === t.x ? 'other' : '';
    return v === t.a * t.x ? 'all' : v === t.y ? 'other' : v === t.T1 - t.y ? 'onlyone' : '';
  }
  function whyReceipts(t) {
    return 'Order 1 is ' + t.a + t.va + ' + ' + t.b + t.vb + ' = ' + t.T1 + '. Order it ' + t.k + ' times: ' + t.c + t.va + ' + ' + t.k * t.b + t.vb + ' = ' + t.k * t.T1 + '. ' +
      'Take order 2 (' + t.c + t.va + ' + ' + t.d + t.vb + ' = ' + t.T2 + ') away: the ' + t.As + ' cancel, so ' + t.n + t.vb + ' = ' + t.gap + ' and ' + t.vb + ' = ' + t.y + '. ' +
      'Put that in order 1: ' + t.a + t.va + ' + ' + t.b * t.y + ' = ' + t.T1 + ', so ' + t.va + ' = ' + t.x + '. A ' + t.A + ' is $' + t.x + ' and a ' + t.B + ' is $' + t.y + '. ' +
      'Check in order 2: ' + t.c + ' × ' + t.x + ' + ' + t.d + ' × ' + t.y + ' = ' + t.T2 + '.';
  }

  /* ── How many fit? (Dec 22) ────────────────────────────────────────────
     Dividing by a fraction as "how many of this fit in that": pick the
     calculation, lay whole batches along a strip, then say what part of a
     BATCH the leftover is. CCSS 6.NS.A.1. Naming the leftover as part of a
     cup is a documented slip (Illustrative Mathematics task commentary; no
     rate found). The strip is IES 2010 panel advice; question-design 27. */
  var FITS = [
    { id: 'muffin', U: 'cup', Us: 'cups', one: 'batch', many: 'batches', text: function (S, T) { return 'One batch of muffins uses ' + S + ' of flour. You have ' + T + '. How many batches can you make, counting part of a batch?'; } },
    { id: 'ribbon', U: 'yard', Us: 'yards', one: 'bow', many: 'bows', text: function (S, T) { return 'One gift bow takes ' + S + ' of ribbon. The roll holds ' + T + '. How many bows is that, counting part of a bow?'; } },
    { id: 'juice', U: 'liter', Us: 'liters', one: 'glass', many: 'glasses', text: function (S, T) { return 'One glass holds ' + S + ' of juice. A jug holds ' + T + '. How many glasses can it fill, counting part of a glass?'; } },
    { id: 'dog', U: 'cup', Us: 'cups', one: 'meal', many: 'meals', text: function (S, T) { return 'A dog eats ' + S + ' of food at each meal. The bag has ' + T + ' left. How many meals is that, counting part of a meal?'; } }
  ];
  var FIT_SIZE = [[3, 4], [2, 3], [3, 8], [3, 2], [3, 5]];
  function frac(n, d) { var g = gcd(n, d) || 1; return [n / g, d / g]; }
  function mixed(f) {
    var r = frac(f[0], f[1]), n = r[0], d = r[1], w = Math.floor(n / d), m = n - w * d;
    return !m ? String(w) : (w ? w + ' ' : '') + m + '/' + d;
  }
  function readFrac(raw) {
    var v = String(raw).trim().replace(/\s+and\s+/i, ' ').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' '), m;
    if ((m = /^(?:(\d{1,4}) )?(\d{1,4})\/(\d{1,4})$/.exec(v))) return +m[3] ? frac((+m[1] || 0) * +m[3] + +m[2], +m[3]) : null;
    if ((m = /^(\d{1,4})(?:\.(\d{1,4}))?$/.exec(v))) { var p = Math.pow(10, (m[2] || '').length); return frac(+m[1] * p + +(m[2] || 0), p); }
    return null;
  }
  function judgeFrac(raw, want) { var f = readFrac(raw); return !!f && f[0] * want[1] === want[0] * f[1]; }
  function fitAmount(f, t) { var s = mixed(f); return s + ' ' + (f[0] > f[1] ? t.Us : t.U); }
  function fits(seed) {
    var h = hash('fits|' + seed), s = FITS[h % FITS.length];
    for (var i = 0; i < 300; i++) {
      var g = hash(seed + '|f' + i), z = FIT_SIZE[g % FIT_SIZE.length], p = z[0], q = z[1];
      var T = 2 * p + (g >> 5) % (6 * p), whole = Math.floor(T / p), rem = T - whole * p;
      if (T > 32 || T <= q || whole > 8 || (!rem && (g >> 9) % 3)) continue;
      var t = { id: s.id, U: s.U, Us: s.Us, one: s.one, many: s.many, p: p, q: q, T: T, whole: whole, rem: rem };
      t.size = frac(p, q); t.total = frac(T, q); t.answer = frac(T, p); t.part = frac(rem, p); t.left = frac(rem, q);
      var S = mixed(t.size), A = mixed(t.total), exprs = [
        { id: 'ok', txt: A + ' ÷ ' + S }, { id: 'flip', txt: S + ' ÷ ' + A }, { id: 'times', txt: A + ' × ' + S }], rot = (g >> 12) % 3;
      t.exprs = exprs.slice(rot).concat(exprs.slice(0, rot));
      t.text = s.text(fitAmount(t.size, t), fitAmount(t.total, t));
      return t;
    }
    return null;
  }
  function fitSlip(stage, raw, t) {
    var f = readFrac(raw);
    if (!f) return '';
    var is = function (n, d) { return d && f[0] * d === n * f[1]; };
    if (stage === 'part') return is(t.rem, t.q) ? 'cups' : is(t.rem, 1) ? 'count' : '';
    if (t.rem && is(t.whole * t.q + t.rem, t.q)) return 'cups';
    if (is(t.T * t.p, t.q * t.q)) return 'times';
    if (is(t.p, t.T)) return 'flip';
    if (t.rem && is(t.whole, 1)) return 'drop';
    return '';
  }
  function whyFits(t) {
    var S = mixed(t.size), A = mixed(t.total);
    return '"How many ' + S + '-' + t.U + ' ' + t.many + ' fit in ' + fitAmount(t.total, t) + '" is ' + A + ' ÷ ' + S + '. ' +
      t.whole + ' whole ' + t.many + ' fit' + (t.rem ? ', with ' + fitAmount(t.left, t) + ' left. A ' + t.one + ' needs ' + fitAmount(t.size, t) + ', so what is left is ' + mixed(t.part) + ' of a ' + t.one : ' with nothing left') +
      '. So ' + A + ' ÷ ' + S + ' = ' + mixed(t.answer) + '. Check: ' + mixed(t.answer) + ' × ' + S + ' = ' + A + '.';
  }

  /* The model for a question that carries {realKind, realSeed}. */

  /* ── Split the shape (Dec 12) ──────────────────────────────────────────
     An L-shaped floor, yard or patio. Four sides are marked: the whole
     bottom (W), the whole left (H), the top of the tall part (W - cw) and
     the right of the low part (H - ch). The two sides of the notch are NOT
     marked, so whichever cut the learner makes, one piece has a side found
     by subtraction. CCSS 6.G.A.1 ("composing into rectangles or decomposing
     into triangles and other shapes"), 7.G.B.6 (area of two-dimensional
     objects composed of quadrilaterals); everyday: flooring, sod, paving. */
  var SPLIT = [
    { unit: 'ft', what: 'flooring', text: function () { return 'An L-shaped bedroom needs new flooring. How many square feet of flooring cover the whole floor?'; } },
    { unit: 'm', what: 'grass', text: function () { return 'An L-shaped yard is being covered with new grass. How many square metres of grass are needed?'; } },
    { unit: 'ft', what: 'paving', text: function () { return 'An L-shaped patio is being paved. How many square feet of paving stones cover it?'; } },
    { unit: 'm', what: 'carpet', text: function () { return 'An L-shaped classroom gets new carpet. How many square metres of carpet are needed?'; } }
  ];
  function split(seed) {
    var h = hash('split|' + seed), s = SPLIT[h % SPLIT.length];
    for (var k = 0; k < 60; k++) {
      var g = hash(seed + '|' + k);
      var W = 9 + g % 10, H = 7 + (g >> 4) % 8, cw = 3 + (g >> 8) % (W - 5), ch = 2 + (g >> 12) % (H - 4);
      var tw = W - cw, rh = H - ch;
      /* Every marked or missing length different, so a typed number says
         which side it came from; pieces not slivers; area under 250. */
      var L = [W, H, tw, rh, cw, ch];
      var dup = L.some(function (v, i) { return L.indexOf(v) !== i; });
      if (dup || tw < 3 || rh < 2 || W * H - cw * ch > 250) continue;
      var area = W * H - cw * ch;
      return { kind: 'split', unit: s.unit, what: s.what, text: s.text(), W: W, H: H, cw: cw, ch: ch, tw: tw, rh: rh, answer: area,
        cuts: {
          /* down from the inner corner: tall left piece tw x H, short right piece cw x rh */
          v: { pieces: [{ w: tw, h: H, find: null }, { w: cw, h: rh, find: 'w' }], missing: cw, from: [W, tw] },
          /* across from the inner corner: top piece tw x ch, wide bottom piece W x rh */
          h: { pieces: [{ w: tw, h: ch, find: 'h' }, { w: W, h: rh, find: null }], missing: ch, from: [H, rh] }
        },
        perimeter: 2 * (W + H), whole: W * H };
    }
    return null;
  }
  /* What a typed area most likely came from, beyond "wrong". */
  function splitSlip(n, t) {
    n = Number(n);
    if (n === t.perimeter) return 'perimeter';
    if (n === t.whole) return 'whole';
    if (n === t.tw * t.H + t.W * t.rh) return 'overlap';
    return '';
  }
  function whySplit(t, cut) {
    var c = t.cuts[cut || 'v'], p = c.pieces, u = t.unit;
    var miss = (cut || 'v') === 'v' ? 'The short piece is ' + t.W + ' − ' + t.tw + ' = ' + t.cw + ' ' + u + ' wide.' : 'The top piece is ' + t.H + ' − ' + t.rh + ' = ' + t.ch + ' ' + u + ' tall.';
    return miss + ' Pieces: ' + p[0].w + ' × ' + p[0].h + ' = ' + p[0].w * p[0].h + ' and ' + p[1].w + ' × ' + p[1].h + ' = ' + p[1].w * p[1].h +
      '. Total: ' + (p[0].w * p[0].h) + ' + ' + (p[1].w * p[1].h) + ' = ' + t.answer + ' square ' + (u === 'ft' ? 'feet' : 'metres') + '.';
  }

  /* ── Right triangle (Dec 12) ───────────────────────────────────────────
     A story with a right angle in it: a ladder, a TV screen, a path across
     a field, a ramp, a kite string. Whole-number triples, so the key is
     exact. The learner taps the hypotenuse on the drawing, picks the
     equation (add the squares for the long side, subtract for a short one,
     both under a root), then types the length. CCSS 8.G.B.7 ("Apply the
     Pythagorean Theorem to determine unknown side lengths in right
     triangles in real-world and mathematical problems"). */
  var TRIP = { a: [3, 4, 5], b: [5, 12, 13], c: [8, 15, 17], d: [7, 24, 25], e: [20, 21, 29] };
  var PYTH = [
    { id: 'ladder', unit: 'ft', ask: 'v', names: { h: 'ground', v: 'wall', c: 'ladder' }, smallH: true,
      sets: [['a', 2, 5], ['b', 1, 2], ['c', 1, 1], ['d', 1, 1]],
      text: function (H, V, C) { return 'A ' + C + '-foot ladder leans against a wall. Its foot is ' + H + ' feet from the wall. How high up the wall does it reach?'; } },
    { id: 'tv', unit: 'in', ask: 'c', names: { h: 'width', v: 'height', c: 'diagonal' }, smallH: false,
      sets: [['a', 6, 14], ['c', 2, 3], ['b', 3, 4]],
      text: function (H, V) { return 'A TV screen is ' + H + ' inches wide and ' + V + ' inches tall. TVs are sold by the diagonal. How long is it?'; } },
    { id: 'park', unit: 'm', ask: 'c', names: { h: 'length', v: 'width', c: 'path across' }, smallH: false,
      sets: [['a', 20, 40], ['b', 5, 9], ['c', 4, 7], ['e', 2, 4]],
      text: function (H, V) { return 'A field is ' + H + ' m by ' + V + ' m. You cut straight across, corner to corner. How long is that path?'; } },
    { id: 'ramp', unit: 'ft', ask: 'h', names: { h: 'ground', v: 'rise', c: 'ramp' }, smallH: false,
      sets: [['d', 1, 1], ['b', 1, 2], ['c', 1, 1]],
      text: function (H, V, C) { return 'A ' + C + '-foot ramp rises ' + V + ' feet to a doorway. How far along the ground does it reach?'; } },
    { id: 'kite', unit: 'm', ask: 'v', names: { h: 'ground', v: 'height', c: 'string' }, smallH: true,
      sets: [['a', 10, 20], ['b', 4, 7], ['c', 3, 5], ['e', 2, 3]],
      text: function (H, V, C) { return 'A kite string is ' + C + ' m long and pulled straight. The kite is right above a spot ' + H + ' m away. How high is the kite?'; } }
  ];
  function pythag(seed) {
    var h = hash('pyth|' + seed), s = PYTH[h % PYTH.length], set = s.sets[(h >> 5) % s.sets.length];
    var tr = TRIP[set[0]], k = set[1] + (h >> 9) % (set[2] - set[1] + 1);
    var a = tr[0] * k, b = tr[1] * k, c = tr[2] * k;
    var H = s.smallH ? a : b, V = s.smallH ? b : a;
    var side = { h: H, v: V, c: c }, ask = s.ask, ans = side[ask];
    var known = ['h', 'v', 'c'].filter(function (x) { return x !== ask; });
    var p = side[known[0]], q = side[known[1]];
    /* The four equations offered, the right one first here (shuffled on the
       card): add the squares when the long side is asked, subtract when a
       short one is. */
    var big = Math.max(p, q), small = Math.min(p, q);
    var right = ask === 'c' ? { op: '+', x: p, y: q } : { op: '−', x: c, y: ask === 'h' ? V : H };
    var opts = [right,
      ask === 'c' ? { op: '−', x: big, y: small } : { op: '+', x: right.x, y: right.y },
      { op: 'sum', x: right.x, y: right.y },
      { op: 'noroot', x: right.x, y: right.y, sub: right.op === '−' }];
    return { kind: 'pythag', id: s.id, unit: s.unit, names: s.names, text: s.text(H, V, c), H: H, V: V, C: c, ask: ask, answer: ans,
      opts: opts, plus: Math.sqrt(right.x * right.x + right.y * right.y), legSum: right.x + right.y, squared: ans * ans };
  }
  function pythOptText(o) {
    if (o.op === 'sum') return o.x + ' + ' + o.y;
    if (o.op === 'noroot') return o.x + '² ' + (o.sub ? '−' : '+') + ' ' + o.y + '²';
    return '√(' + o.x + '² ' + o.op + ' ' + o.y + '²)';
  }
  function pythSlip(n, t) {
    n = Number(n);
    if (n === t.squared) return 'root';
    if (t.ask !== 'c' && Math.abs(n - t.plus) < 0.06) return 'added';
    if (t.ask !== 'c' && Math.abs(n - Math.round(t.plus * 10) / 10) < 1e-9) return 'added';
    if (n === t.legSum) return 'sum';
    return '';
  }
  function whyPyth(t) {
    var u = t.unit;
    if (t.ask === 'c') return 'The ' + t.names.c + ' is the hypotenuse, across from the square corner. ' + t.H + '² + ' + t.V + '² = ' + (t.H * t.H) + ' + ' + (t.V * t.V) + ' = ' + t.squared + ', and √' + t.squared + ' = ' + t.answer + ' ' + u + '.';
    var leg = t.ask === 'h' ? t.V : t.H;
    return 'The ' + t.names.c + ' (' + t.C + ' ' + u + ') is the hypotenuse, so it is the one you subtract from: ' + t.C + '² − ' + leg + '² = ' + (t.C * t.C) + ' − ' + (leg * leg) + ' = ' + t.squared + ', and √' + t.squared + ' = ' + t.answer + ' ' + u + '.';
  }

  /* ── Angle equation (Dec 14) ───────────────────────────────────────────
     A figure with one angle written as (ax + b)°. Say how the angles fit
     together, build the equation from tiles, then give x AND the angle.
     CCSS 7.G.B.5 ("Use facts about supplementary, complementary, vertical,
     and adjacent angles in a multi-step problem to write and solve simple
     equations for an unknown angle in a figure"); triangle sum 8.G.A.5. */
  function angles(seed) {
    var h = hash('ang|' + seed), shape = ['line', 'right', 'vert', 'tri'][h % 4];
    for (var k = 0; k < 120; k++) {
      var g = hash(seed + '|g' + k);
      var a = 2 + g % 4, x = 6 + (g >> 3) % 30, b = 5 + 5 * ((g >> 9) % 5), ang = a * x + b, known, total;
      if (shape === 'line') { total = 180; known = [180 - ang]; if (ang < 35 || ang > 145) continue; }
      else if (shape === 'right') { total = 90; known = [90 - ang]; if (ang < 25 || ang > 65) continue; }
      else if (shape === 'vert') { total = null; known = [ang]; if (ang < 35 || ang > 145) continue; }
      else {
        total = 180;
        var c = 30 + 5 * ((g >> 13) % 11);
        known = [c, 180 - ang - c];
        if (ang < 30 || ang > 100 || known[1] < 30 || known[1] === c) continue;
      }
      /* x must not already be printed on the figure */
      if (known.indexOf(x) >= 0 || x === b || x === a || x === total) continue;
      var rel = shape === 'vert' ? 'eq' : String(total);
      var tiles = [a + 'x', '+', String(b)].concat(known.map(String)).concat(['+', '−', '=']);
      [90, 180].forEach(function (v) { if (tiles.indexOf(String(v)) < 0) tiles.push(String(v)); });
      var text = shape === 'line' ? 'These two angles sit on a straight line.'
        : shape === 'right' ? 'These two angles fill a square corner.'
        : shape === 'vert' ? 'Two straight lines cross. These angles are opposite each other.'
        : 'These are the three angles of one triangle.';
      return { kind: 'angles', shape: shape, a: a, b: b, x: x, angle: ang, known: known, total: total, rel: rel, tiles: tiles,
        expr: '(' + a + 'x + ' + b + ')°', text: text + ' Find x, then the size of the angle marked (' + a + 'x + ' + b + ')°.' };
    }
    return null;
  }
  /* Both sides of the built equation, at a given x. */
  function sidesAt(said, x) {
    var parts = said.join(' ').split('=');
    if (parts.length !== 2) return null;
    var l = evalExpr(parts[0], { x: x }), r = evalExpr(parts[1], { x: x });
    return l === null || r === null ? null : [l, r];
  }
  /* True at the answer and not for every x, and built from the figure's own
     parts - so "3x = 60" worked out in the head is not the equation asked. */
  function judgeAngleEq(said, t) {
    var has = function (v) { return said.indexOf(String(v)) >= 0; };
    if (!has(t.a + 'x') || !has(t.b) || !t.known.every(has)) return false;
    var at = sidesAt(said, t.x), off = sidesAt(said, t.x + 1);
    return !!(at && off && Math.abs(at[0] - at[1]) < 1e-9 && Math.abs(off[0] - off[1]) > 1e-9);
  }
  function angleKey(t) {
    return t.rel === 'eq' ? t.a + 'x + ' + t.b + ' = ' + t.known[0]
      : t.a + 'x + ' + t.b + ' + ' + t.known.join(' + ') + ' = ' + t.total;
  }
  function whyAngles(t) {
    var fact = t.shape === 'line' ? 'Angles on a straight line add to 180°.' : t.shape === 'right' ? 'Angles in a square corner add to 90°.'
      : t.shape === 'vert' ? 'Opposite angles where two lines cross are equal.' : 'The angles of a triangle add to 180°.';
    return fact + ' So ' + angleKey(t) + ', x = ' + t.x + ', and the angle is ' + t.a + ' × ' + t.x + ' + ' + t.b + ' = ' + t.angle + '°.';
  }

  /* ── Same cost (Dec 14) ────────────────────────────────────────────────
     Two plans with a start fee and a rate. Try numbers until they cost the
     same, write the equation that says so, then decide which plan to take
     for longer. Trying numbers first is the informal strategy students
     succeed with (Koedinger & Nathan 2004). CCSS 8.EE.C.8a and c, 7.EE.B.4a;
     everyday: gym fees, phone plans, rentals. */
  var PLANS = [
    { id: 'gym', unit: 'month', units: 'months', names: ['Gym A', 'Gym B'], start: 'to join', rate: 'a month' },
    { id: 'phone', unit: 'month', units: 'months', names: ['Plan A', 'Plan B'], start: 'for the phone', rate: 'a month' },
    { id: 'bike', unit: 'hour', units: 'hours', names: ['Shop A', 'Shop B'], start: 'to rent a bike', rate: 'an hour' },
    { id: 'music', unit: 'lesson', units: 'lessons', names: ['Teacher A', 'Teacher B'], start: 'to sign up', rate: 'a lesson' }
  ];
  function sameCost(seed) {
    var h = hash('same|' + seed), s = PLANS[h % PLANS.length];
    for (var k = 0; k < 80; k++) {
      var g = hash(seed + '|p' + k);
      var x = 3 + g % 8, r2 = 4 + (g >> 3) % 9, step = 2 + (g >> 7) % 7, r1 = r2 + step;
      var s1 = 5 * (1 + (g >> 11) % 6), s2 = s1 + step * x;
      if (s2 > 90) continue;
      var n = x + 2 + (g >> 15) % 5, p = [{ name: s.names[0], start: s1, rate: r1 }, { name: s.names[1], start: s2, rate: r2 }];
      if ((g >> 19) % 2) p = [{ name: s.names[0], start: s2, rate: r2 }, { name: s.names[1], start: s1, rate: r1 }];
      var c0 = p[0].start + p[0].rate * n, c1 = p[1].start + p[1].rate * n;
      var line = function (q) { return q.name + ': $' + q.start + ' ' + s.start + ', then $' + q.rate + ' ' + s.rate + '.'; };
      return { kind: 'even', id: s.id, unit: s.unit, units: s.units, p: p, x: x, n: n, at: p[0].start + p[0].rate * x,
        cheaper: c0 < c1 ? 0 : 1, save: Math.abs(c0 - c1), costs: [c0, c1], text: line(p[0]) + ' ' + line(p[1]) };
    }
    return null;
  }
  function judgePlanEq(said, t) {
    var has = function (v) { return said.indexOf(String(v)) >= 0; };
    if (!has(t.p[0].rate + 'x') || !has(t.p[1].rate + 'x') || !has(t.p[0].start) || !has(t.p[1].start)) return false;
    /* each side is one plan: its start fee with its own rate */
    var parts = said.join(' ').split('=');
    if (parts.length !== 2) return false;
    var fits = function (src, q) {
      var a = evalExpr(src, { x: 0 }), b = evalExpr(src, { x: 1 });
      return a !== null && b !== null && a === q.start && b - a === q.rate;
    };
    return (fits(parts[0], t.p[0]) && fits(parts[1], t.p[1])) || (fits(parts[0], t.p[1]) && fits(parts[1], t.p[0]));
  }
  function planKey(t) { return t.p[0].start + ' + ' + t.p[0].rate + 'x = ' + t.p[1].start + ' + ' + t.p[1].rate + 'x'; }
  function whySame(t) {
    var w = t.cheaper;
    return planKey(t) + ' gives x = ' + t.x + ': after ' + t.x + ' ' + t.units + ' both cost $' + t.at + '. For ' + t.n + ' ' + t.units + ', ' +
      t.p[w].name + ' is $' + t.costs[w] + ' and ' + t.p[1 - w].name + ' is $' + t.costs[1 - w] + ', so ' + t.p[w].name + ' saves $' + t.save + '.';
  }

  /* ── Best buy (Dec 15) ─────────────────────────────────────────────────
     Two sizes of the same thing. Price for ONE unit = price ÷ amount; the
     smaller price per unit is the better buy, whatever the totals say. Then
     what the better buy saves on the amount you need. CCSS 6.RP.A.2 and
     6.RP.A.3b (unit rates); everyday: groceries, supplies. All prices are in
     whole cents per unit so every key is exact. */
  var BUYS = [
    { id: 'juice', thing: 'juice', unit: 'oz', pack: 'bottle', lo: 9, hi: 30, small: [8, 10, 12, 16], more: [6, 8, 12], diffs: [2, 4, 5] },
    { id: 'rice', thing: 'rice', unit: 'lb', pack: 'bag', lo: 40, hi: 120, small: [2, 3, 4, 5], more: [3, 5, 6], diffs: [5, 10] },
    { id: 'cereal', thing: 'cereal', unit: 'oz', pack: 'box', lo: 20, hi: 45, small: [10, 12, 14, 18], more: [6, 10, 12], diffs: [2, 4, 5] },
    { id: 'pencils', thing: 'pencils', unit: 'pencil', pack: 'pack', lo: 5, hi: 25, small: [6, 8, 10, 12], more: [6, 10, 12, 24], diffs: [2, 4, 5], each: true },
    { id: 'water', thing: 'water', unit: 'bottle', pack: 'case', lo: 15, hi: 60, small: [6, 8, 12], more: [6, 12, 18], diffs: [4, 5, 10], each: true },
    { id: 'mix', thing: 'trail mix', unit: 'oz', pack: 'bag', lo: 25, hi: 60, small: [8, 10, 12, 16], more: [8, 12, 16], diffs: [4, 5, 10] }
  ];
  var BUY_N = [10, 12, 15, 20, 24, 30, 36, 40, 48, 50, 60, 72, 100];
  function usd(c) { return '$' + (Math.floor(c / 100)) + '.' + (c % 100 < 10 ? '0' : '') + (c % 100); }
  function best(seed) {
    var h = hash('best|' + seed), s = BUYS[h % BUYS.length];
    for (var k = 0; k < 120; k++) {
      var g = hash(seed + '|b' + k);
      var u0 = s.lo + g % (s.hi - s.lo), diff = s.diffs[(g >> 7) % s.diffs.length], bigBetter = (g >> 10) % 10 < 7;
      var a0 = s.small[(g >> 12) % s.small.length], a1 = a0 + s.more[(g >> 16) % s.more.length];
      var u1 = bigBetter ? u0 - diff : u0 + diff;
      if (u1 < 4 || u0 < 4 || u0 === a0 || u1 === a1) continue;   /* a price for one is never mistaken for an amount */
      var p0 = u0 * a0, p1 = u1 * a1;
      if (p1 <= p0) continue;                       /* the big one costs more in all */
      var N = BUY_N[(g >> 20) % BUY_N.length], saveC = diff * N;
      if (saveC < 100 || saveC / 100 === diff) continue;   /* the one-unit slip must differ from the key */
      var u = [u0, u1], a = [a0, a1], p = [p0, p1], bi = u0 < u1 ? 0 : 1;
      var lab = function (i) { return s.each ? a[i] + '-' + s.unit + ' ' + s.pack : a[i] + ' ' + s.unit + ' ' + s.pack; };
      var pk = function (i) { return 'the ' + lab(i) + ' for ' + usd(p[i]); };
      var amtWord = s.each ? '' : ' ' + s.unit;
      return { kind: 'best', id: s.id, thing: s.thing, unit: s.unit, pack: s.pack, each: !!s.each, a: a, p: p, u: u, better: bi, diff: diff, N: N,
        lab: [lab(0), lab(1)], saveC: saveC, save: saveC % 100 ? usd(saveC).slice(1) : String(saveC / 100), saveD: saveC / 100,
        text: 'A shop sells ' + s.thing + ' two ways: ' + pk(0) + ', or ' + pk(1) + '. Which is the better buy? You will need ' + N + (s.each ? ' ' + s.unit + 's' : ' ' + s.unit + ' of ' + s.thing) + ' in all.',
        opts: [{ id: 'ok', txt: usd(p[0]) + ' ÷ ' + a[0] }, { id: 'flip', txt: a[0] + ' ÷ ' + usd(p[0]) }, { id: 'sub', txt: usd(p[0]) + ' − ' + a[0] }, { id: 'mul', txt: usd(p[0]) + ' × ' + a[0] }] };
    }
    return null;
  }
  function bestSlip(n, t, which) {  /* n typed as a plain number; which = 0 or 1 */
    n = Number(n);
    if (n === t.p[which] || n === t.p[which] / 100) return 'total';
    if (n === t.u[1 - which] && t.u[0] !== t.u[1]) return 'other';
    if (n === t.a[which]) return 'amount';
    return '';
  }
  function bestSaveSlip(n, t) {
    n = Number(n);
    if (n === t.diff) return 'perunit';
    if (n === t.saveC && t.saveC !== t.saveD) return 'cents';
    if (n === t.N * t.u[1 - t.better] / 100 || n === t.N * t.u[t.better] / 100) return 'total';
    return '';
  }
  function whyBest(t) {
    var w = t.better, l = 1 - w, pu = function (i) { return usd(t.p[i]) + ' ÷ ' + t.a[i] + ' = ' + t.u[i] + '¢'; };
    var per = t.each ? 'each' : 'per ' + t.unit;
    return 'Price ÷ amount gives the price for one: ' + pu(0) + ' ' + per + ' and ' + pu(1) + ' ' + per + '. The ' + t.lab[w] + ' is the better buy, ' + t.diff + '¢ less ' + per + '. For ' + t.N + ': ' + t.diff + ' × ' + t.N + ' = ' + t.saveC + '¢ = $' + t.save + ' saved.';
  }

  /* ── Fill the box (Dec 15) ─────────────────────────────────────────────
     A box (planter, tank, pool). One layer on the floor covers length ×
     width; stack as many layers as the height; volume counts cubes, so the
     unit is cubic. "fill": find the volume. "find": the volume is known,
     find the height (divide by the one layer). CCSS 6.G.A.2, 7.G.B.6;
     everyday: soil, water, concrete, packing. Dimensions are all different
     so no slip can look like the answer by accident. */
  var BOXES = [
    { id: 'planter', unit: 'ft', cu: 'cubic feet', what: 'a planter box', fill: 'soil', ht: 'deep' },
    { id: 'tank', unit: 'in', cu: 'cubic inches', what: 'a fish tank', fill: 'water', ht: 'tall' },
    { id: 'pool', unit: 'm', cu: 'cubic metres', what: 'a swimming pool', fill: 'water', ht: 'deep' },
    { id: 'crate', unit: 'cm', cu: 'cubic centimetres', what: 'a shipping box', fill: 'packing foam', ht: 'tall' },
    { id: 'sand', unit: 'ft', cu: 'cubic feet', what: 'a sandbox', fill: 'sand', ht: 'deep' }
  ];
  function box(seed) {
    var h = hash('vol|' + seed), s = BOXES[h % BOXES.length], find = (h >> 4) % 2 === 1;
    for (var k = 0; k < 120; k++) {
      var g = hash(seed + '|v' + k);
      var l = 4 + g % 9, w = 2 + (g >> 4) % 8, ht = 2 + (g >> 8) % 8;
      if (l === w || w === ht || l === ht || l < w) continue;
      var base = l * w, V = base * ht;
      if (V > 9000 || base === V) continue;
      /* every named slip must be a different number from the answer and from
         each other, or the card could name the wrong one */
      var vals = find ? [ht, V, base, V / l, V / w, l + w] : [V, base, l + w + ht, 2 * (l + w), l + w];
      if (new Set(vals).size !== vals.length) continue;
      var d = l + ' ' + s.unit + ' long, ' + w + ' ' + s.unit + ' wide';
      var text = find
        ? 'A ' + s.what.replace(/^an? /, '') + ' is ' + d + '. It holds ' + V + ' ' + s.cu + ' of ' + s.fill + ' when full. How ' + s.ht + ' is it?'
        : 'A ' + s.what.replace(/^an? /, '') + ' is ' + d + ' and ' + ht + ' ' + s.unit + ' ' + s.ht + '. How many ' + s.cu + ' of ' + s.fill + ' fill it to the top?';
      return { kind: find ? 'find' : 'fill', id: s.id, unit: s.unit, cu: s.cu, fillWith: s.fill, ht: s.ht, l: l, w: w, h: ht, base: base, V: V,
        answer: find ? ht : V, text: text };
    }
    return null;
  }
  function boxSlip(n, t) {
    n = Number(n);
    if (t.kind === 'fill') {
      if (n === t.base) return 'base';
      if (n === t.l + t.w + t.h) return 'sum';
      if (n === 2 * (t.l + t.w)) return 'perim';
      return '';
    }
    if (n === t.V) return 'same';
    if (n === t.base) return 'base';
    if (n === t.V / t.l || n === t.V / t.w) return 'one';
    return '';
  }
  function whyBox(t) {
    var sq = t.unit + '²';
    return t.kind === 'fill'
      ? 'One layer on the floor is ' + t.l + ' × ' + t.w + ' = ' + t.base + ' ' + sq + '. The box is ' + t.h + ' layers high, so ' + t.base + ' × ' + t.h + ' = ' + t.V + ' ' + t.unit + '³ (' + t.cu + '). Volume counts cubes, so the unit is cubed.'
      : 'One layer on the floor is ' + t.l + ' × ' + t.w + ' = ' + t.base + ' ' + sq + '. ' + t.V + ' ÷ ' + t.base + ' = ' + t.h + ' layers, so it is ' + t.h + ' ' + t.unit + ' ' + t.ht + '. A height is a length, so the unit is ' + t.unit + ', not cubed.';
  }

  /* ── Around or inside (Dec 16) ─────────────────────────────────────────
     A round thing with ONE length marked, the radius or the diameter. First
     decide whether the story wants the edge or the space inside, then pick
     the working, then work it out. CCSS 7.G.B.4; everyday: wheels, pizzas,
     rugs, fences round a pond. r is never 2 (2r and r x r would be equal). */
  var ROUND = [
    { id: 'wheel', kind: 'around', given: 'd', unit: 'in', lo: 10, hi: 14, text: function (g) { return 'A bike wheel is ' + g + ' in across. How far does the bike roll when the wheel turns once?'; } },
    { id: 'pond', kind: 'around', given: 'd', unit: 'm', lo: 3, hi: 9, text: function (g) { return 'You want a string of lights around the edge of a round pond that is ' + g + ' m across. How long does the string need to be?'; } },
    { id: 'table', kind: 'around', given: 'r', unit: 'ft', lo: 3, hi: 6, text: function (g) { return 'A round table measures ' + g + ' ft from its centre to its edge. How much trim goes all the way around it?'; } },
    { id: 'fountain', kind: 'around', given: 'r', unit: 'm', lo: 3, hi: 12, text: function (g) { return 'A round fountain has a radius of ' + g + ' m. How long is a fence that runs around its edge?'; } },
    { id: 'pizza', kind: 'inside', given: 'd', unit: 'in', lo: 5, hi: 9, text: function (g) { return 'A pizza is ' + g + ' in across. How much pizza is there to put toppings on?'; } },
    { id: 'trampoline', kind: 'inside', given: 'd', unit: 'ft', lo: 4, hi: 8, text: function (g) { return 'A round trampoline is ' + g + ' ft across. How much mat does it take to cover the top?'; } },
    { id: 'rug', kind: 'inside', given: 'r', unit: 'ft', lo: 3, hi: 7, text: function (g) { return 'A round rug has a radius of ' + g + ' ft. How much floor does it cover?'; } },
    { id: 'grass', kind: 'inside', given: 'r', unit: 'm', lo: 3, hi: 12, text: function (g) { return 'A sprinkler waters everything up to ' + g + ' m away from it, all the way round. How much lawn does it water?'; } }
  ];
  function circle(seed) {
    /* a seed ending "|around" or "|inside" asks for that kind (see assign) */
    var want = (String(seed).match(/\|(around|inside)$/) || [])[1];
    var pool = want ? ROUND.filter(function (x) { return x.kind === want; }) : ROUND;
    var h = hash('circle|' + seed), s = pool[h % pool.length], g = hash(seed + '|r');
    var r = s.lo + g % (s.hi - s.lo + 1), d = 2 * r;
    var v = function (k) { return Math.round(314 * k) / 100; };
    var o = {
      d: { txt: '3.14 × ' + d, val: v(d) }, r: { txt: '3.14 × ' + r, val: v(r) },
      rr: { txt: '3.14 × ' + r + ' × ' + r, val: v(r * r) }, dd: { txt: '3.14 × ' + d + ' × ' + d, val: v(d * d) }
    };
    var ids = s.kind === 'around'
      ? [['ok', 'd'], ['radius', 'r'], ['area', 'rr'], ['square', 'dd']]
      : [['ok', 'rr'], ['diameter', 'dd'], ['edge', 'd'], ['nosquare', 'r']];
    var opts = ids.map(function (p) { return { id: p[0], txt: o[p[1]].txt, val: o[p[1]].val }; });
    var k = s.kind === 'around' ? d : r * r;
    return { kind: s.kind, id: s.id, given: s.given, unit: s.unit, r: r, d: d, k: k, answer: v(k), opts: opts,
      text: s.text(s.given === 'r' ? r : d), note: 'Use 3.14 for π.' };
  }
  function typedNumber(raw) {
    var x = String(raw).replace(/(?:in|ft|m)\s*(?:²|\^?2)\s*$/i, '').replace(/,/g, '').replace(/[^0-9.]/g, '');
    return /^\d+(\.\d+)?$/.test(x) ? parseFloat(x) : NaN;
  }
  /* 3.14 and a calculator's pi both count, to the nearest tenth. */
  function judgeCircle(raw, t) {
    var n = typedNumber(raw);
    return Math.abs(n - t.answer) < 0.051 || Math.abs(n - Math.PI * t.k) < 0.051;
  }
  function circleSlip(raw, t) {
    var n = typedNumber(raw);
    if (isNaN(n) || judgeCircle(raw, t)) return '';
    if (Math.abs(n - t.k) < 0.011) return 'nopi';
    for (var i = 1; i < t.opts.length; i++) if (Math.abs(n - t.opts[i].val) < Math.max(0.06, t.opts[i].val * 0.001)) return t.opts[i].id;
    if (Math.abs(n - t.answer) < 1) return 'round';
    return '';
  }
  function circleOptWhy(id, t) {
    var dbl = t.given === 'r' ? 'The diameter is twice the radius: ' + t.d + ' ' + t.unit + '. ' : '';
    var half = t.given === 'd' ? 'The radius is half of the ' + t.d + ' ' + t.unit + ' across: ' + t.r + ' ' + t.unit + '. ' : '';
    if (id === 'radius') return 'That uses the radius. The distance around is π × the DIAMETER. ' + dbl;
    if (id === 'area') return 'That is the space inside. The distance around the edge is π × diameter.';
    if (id === 'square') return 'Nothing is squared for a distance. Around the edge is π × diameter.';
    if (id === 'diameter') return 'That squares the diameter. Area uses the RADIUS: π × r × r. ' + half;
    if (id === 'edge') return 'That is the distance around the edge. The space inside is π × r × r.';
    if (id === 'nosquare') return 'The radius is only there once. Area is π × r × r.';
    if (id === 'round') return 'So close. Keep the decimals, or round to the nearest tenth.';
    if (id === 'nopi') return 'π is missing. Multiply by 3.14 as well.';
    return '';
  }
  function whyCircle(t) {
    return t.kind === 'around'
      ? 'The story wants the distance around the edge, the circumference: π × diameter. The diameter is ' + (t.given === 'r' ? '2 × ' + t.r + ' = ' : '') + t.d + ' ' + t.unit + ', so 3.14 × ' + t.d + ' = ' + t.answer + ' ' + t.unit + '.'
      : 'The story wants the space inside, the area: π × r × r. The radius is ' + (t.given === 'd' ? t.d + ' ÷ 2 = ' : '') + t.r + ' ' + t.unit + ', so 3.14 × ' + t.r + ' × ' + t.r + ' = ' + t.answer + ' ' + t.unit + '².';
  }

  /* ── How big a change (Dec 16) ─────────────────────────────────────────
     Two bars, before and after. Tap the bar that counts as 100% (where it
     started), type the change, then the percent. CCSS 7.RP.A.3; everyday:
     prices, sales, pay, scores. Keys are whole percents, and percents where
     "divide by the new amount" would land within a point of the key are out. */
  var MOVES = [
    { id: 'ticket', kind: 'up', lo: 20, hi: 120, pre: '$', suf: '', lab: ['Last year', 'This year'], verb: 'did the price go up', text: function (a, b) { return 'A concert ticket was $' + a + ' last year. This year it is $' + b + '.'; } },
    { id: 'plant', kind: 'up', lo: 12, hi: 80, pre: '', suf: ' cm', lab: ['May', 'June'], verb: 'did the plant grow', text: function (a, b) { return 'A tomato plant was ' + a + ' cm tall in May. In June it is ' + b + ' cm tall.'; } },
    { id: 'club', kind: 'up', lo: 20, hi: 90, pre: '', suf: '', lab: ['September', 'January'], verb: 'did the club grow', text: function (a, b) { return 'The robotics club had ' + a + ' members in September and has ' + b + ' in January.'; } },
    { id: 'rent', kind: 'up', lo: 400, hi: 1600, pre: '$', suf: '', lab: ['Old rent', 'New rent'], verb: 'did the rent go up', text: function (a, b) { return 'A family’s rent was $' + a + ' a month. The landlord raised it to $' + b + '.'; } },
    { id: 'shoes', kind: 'down', lo: 40, hi: 160, pre: '$', suf: '', lab: ['Before', 'Now'], verb: 'did the price go down', text: function (a, b) { return 'Running shoes cost $' + a + ' before the sale. Now they cost $' + b + '.'; } },
    { id: 'screen', kind: 'down', lo: 80, hi: 300, pre: '', suf: ' min', lab: ['Last week', 'This week'], verb: 'did the screen time go down', text: function (a, b) { return 'Kai’s screen time was ' + a + ' minutes a day last week and ' + b + ' minutes a day this week.'; } },
    { id: 'bus', kind: 'down', lo: 200, hi: 900, pre: '', suf: '', lab: ['2024', '2025'], verb: 'did ridership fall', text: function (a, b) { return 'A bus line carried ' + a + ' riders a day in 2024 and ' + b + ' a day in 2025.'; } },
    { id: 'phone', kind: 'down', lo: 200, hi: 900, pre: '$', suf: '', lab: ['At launch', 'Today'], verb: 'did the price fall', text: function (a, b) { return 'A phone cost $' + a + ' at launch. Today the same phone costs $' + b + '.'; } }
  ];
  var MOVE_PCT = { up: [15, 20, 25, 30, 40, 50, 60, 75], down: [15, 20, 25, 30, 40, 60] };
  function change(seed) {
    var h = hash('change|' + seed), s = MOVES[h % MOVES.length], list = MOVE_PCT[s.kind];
    for (var k = 0; k < 120; k++) {
      var g = hash(seed + '|c' + k), p = list[g % list.length], step = 100 / gcd(100, p);
      var a = Math.ceil(s.lo / step) * step + step * ((g >> 5) % (Math.floor((s.hi - Math.ceil(s.lo / step) * step) / step) + 1));
      var diff = a * p / 100, b = s.kind === 'up' ? a + diff : a - diff;
      var byNew = diff / b * 100, ratio = b / a * 100;
      if (a === 100 || diff === p || diff === ratio || ratio === p || Math.abs(diff - byNew) < 1 || Math.abs(ratio - byNew) < 1 || Math.abs(byNew - p) < 1.5) continue;
      return { kind: s.kind, id: s.id, oldV: a, newV: b, diff: diff, pct: p, pre: s.pre, suf: s.suf, lab: s.lab,
        text: s.text(a, b) + ' By what percent ' + s.verb + '?' };
    }
    return null;
  }
  function changeSlip(raw, t) {
    var n = typedNumber(raw);
    if (isNaN(n) || n === t.pct) return '';
    if (n === t.diff) return 'amount';
    if (Math.abs(n - t.newV / t.oldV * 100) < 0.51) return 'ratio';
    if (Math.abs(n - t.diff / t.newV * 100) < 0.51) return 'new';
    return '';
  }
  function whyChange(t) {
    var f = function (n) { return t.pre + n + t.suf; };
    return 'It went from ' + f(t.oldV) + ' to ' + f(t.newV) + ', a change of ' + f(t.diff) + '. Compare the change with where it started: ' + t.diff + ' ÷ ' + t.oldV + ' = ' + (t.pct / 100) + ', which is ' + t.pct + '%. It is ' + (t.kind === 'up' ? 'an increase' : 'a decrease') + ' of ' + t.pct + '%.';
  }

  /* ── Up, then down (Dec 17) ────────────────────────────────────────────
     Two percent changes in a row. The second one is taken from the NEW
     amount, so the two do not cancel. CCSS 7.RP.A.3 (multi-step percent
     problems). Everyday: a price marked up then put on sale, a sale plus a
     coupon, a raise two years in a row. Amounts are multiples of 100 and
     the two percents are chosen so every amount AND the overall percent are
     whole numbers, and so "add the percents" gives a different answer. */
  var TWICE = [
    { id: 'jacket', amts: [100, 200], kind: 'ud', pre: '$', suf: '', noun: 'price', lab: ['Start', 'After the mark-up', 'On sale'], text: function (a, p, q) { return 'A store marks a jacket up ' + p + '% from $' + a + '. Later it puts the jacket on sale for ' + q + '% off the new price.'; } },
    { id: 'game', amts: [200, 300, 400, 500], kind: 'ud', pre: '$', suf: '', noun: 'price', lab: ['Start', 'After the rise', 'After the drop'], text: function (a, p, q) { return 'A game console costs $' + a + '. The price rises ' + p + '% when it is popular, then drops ' + q + '% a month later.'; } },
    { id: 'club', amts: [100, 200, 300], kind: 'ud', pre: '', suf: ' members', noun: 'number of members', lab: ['Start', 'After fall', 'After spring'], text: function (a, p, q) { return 'A chess club has ' + a + ' members. It grows ' + p + '% in the fall, then shrinks ' + q + '% in the spring.'; } },
    { id: 'bike', amts: [200, 300, 400, 500, 600, 800], kind: 'dd', pre: '$', suf: '', noun: 'price', lab: ['Start', 'After the sale', 'After the coupon'], text: function (a, p, q) { return 'A bike costs $' + a + '. It is ' + p + '% off in a sale. At the register a coupon takes ' + q + '% off the sale price.'; } },
    { id: 'shoes', amts: [100, 200], kind: 'dd', pre: '$', suf: '', noun: 'price', lab: ['Start', 'First markdown', 'Second markdown'], text: function (a, p, q) { return 'Shoes that cost $' + a + ' are marked down ' + p + '%. A week later they are marked down ' + q + '% more from that price.'; } },
    { id: 'views', amts: [100, 200, 400, 500, 800, 1000], kind: 'uu', pre: '', suf: ' views', noun: 'number of views', lab: ['Start', 'Day 2', 'Day 3'], text: function (a, p, q) { return 'A video gets ' + a + ' views on Monday. Tuesday it gets ' + p + '% more than Monday. Wednesday it gets ' + q + '% more than Tuesday.'; } },
    { id: 'rent', amts: [500, 600, 800, 1000, 1200, 1500, 2000], top: 25, kind: 'uu', pre: '$', suf: '', noun: 'rent', lab: ['Start', 'Year 2', 'Year 3'], text: function (a, p, q) { return 'Rent is $' + a + ' a month. It goes up ' + p + '% the next year and then ' + q + '% the year after that.'; } }
  ];
  var TW_PCT = [10, 20, 25, 30, 40, 50];
  function twice(seed) {
    var h = hash('twice|' + seed), s = TWICE[h % TWICE.length];
    var d1 = s.kind === 'dd' ? -1 : 1, d2 = s.kind === 'uu' ? 1 : -1;
    for (var k = 0; k < 150; k++) {
      var g = hash(seed + '|w' + k), p = TW_PCT[g % TW_PCT.length], q = TW_PCT[(g >> 4) % TW_PCT.length], a = s.amts[(g >> 8) % s.amts.length];
      if (s.top && (p > s.top || q > s.top)) continue;
      var prod = (100 + d1 * p) * (100 + d2 * q);
      if (prod % 100) continue;
      if (d1 < 0 && d2 < 0 && p + q >= 100) continue;
      var b = a * (100 + d1 * p) / 100, c = b * (100 + d2 * q) / 100, net = (c - a) / a * 100, add = d1 * p + d2 * q;
      if (net !== Math.round(net) || net === add || c === b || b === a) continue;
      if (a * (100 + add) / 100 === c || a * (100 + d2 * q) / 100 === c || Math.abs(net) === Math.abs(add)) continue;
      return { id: s.id, kind: s.kind, pre: s.pre, suf: s.suf, noun: s.noun, lab: s.lab, a: a, p: p, q: q, d1: d1, d2: d2, b: b, c: c, net: net, add: add,
        m1: multText((100 + d1 * p) / 100), m2: multText((100 + d2 * q) / 100), m: multText(prod / 10000),
        text: s.text(a, p, q) };
    }
    return null;
  }
  function twiceSlip(stage, raw, t) {
    var n = typedNumber(raw);
    if (stage === 'net') {
      var s = String(raw).replace(/[−–]/g, '-'), v = parseFloat(s.replace(/[^0-9.\-]/g, ''));
      if (isNaN(v) || v === t.net) return '';
      if (v === t.add) return 'add';
      if (t.net && v === -t.net) return 'sign';
      return '';
    }
    if (isNaN(n)) return '';
    if (stage === 'mid') return n === t.a * t.p / 100 ? 'amt' : '';
    if (n === t.b) return 'stop';
    if (n === t.a * (100 + t.add) / 100) return 'add';
    if (n === t.a * (100 + t.d2 * t.q) / 100) return 'orig';
    return '';
  }
  function twiceNet(t) { return (t.net > 0 ? '+' : t.net < 0 ? '−' : '') + Math.abs(t.net) + '%'; }
  function whyTwice(t) {
    var f = function (n) { return t.pre + n + t.suf; };
    return 'First change: ' + f(t.a) + ' × ' + t.m1 + ' = ' + f(t.b) + '. The second change starts from THAT amount, not from ' + f(t.a) + ': ' + f(t.b) + ' × ' + t.m2 + ' = ' + f(t.c) +
      '. Together that is × ' + t.m + ', so the overall change is ' + twiceNet(t) + (t.net === 0 ? ' (back where it started).' : ', not ' + (t.add > 0 ? '+' : t.add < 0 ? '−' : '') + Math.abs(t.add) + '%. Percents of different amounts cannot just be added.');
  }

  /* ── Steepness (Dec 17) ────────────────────────────────────────────────
     Slope from two marked points on a line graph, with what it means.
     CCSS 8.EE.B.5 (graph proportional relationships, unit rate as slope) and
     8.F.B.4 (rate of change from two points). Everyday: speed from a
     distance graph, savings per week, a tank draining. Rise, run, then the
     slope, then which sentence says what it means. Whole numbers only. */
  var SLOPES = [
    { id: 'bike', dir: 1, xName: 'Hours', yName: 'Miles', xu: 'hour', yu: 'mile', yus: 'miles', ms: [4, 5, 6, 8, 10, 12], bs: [0, 0, 0],
      text: 'The graph shows how far Maya has biked. Points A and B are marked on the line.', ask: 'How many miles does she ride in 1 hour?', mean: function (m, t) { return 'Each 1 hour adds ' + m + ' miles'; } },
    { id: 'save', dir: 1, xName: 'Weeks', yName: 'Dollars', xu: 'week', yu: 'dollar', yus: 'dollars', ms: [2, 3, 4, 5, 10], bs: [0, 5, 10],
      text: 'The graph shows the money in Leo’s savings jar. Points A and B are marked.', ask: 'How many dollars does he add each week?', mean: function (m) { return 'Each 1 week adds ' + m + ' dollars'; } },
    { id: 'plant', dir: 1, xName: 'Weeks', yName: 'Height (cm)', xu: 'week', yu: 'cm', yus: 'cm', ms: [1, 2, 3, 4], bs: [2, 4, 6],
      text: 'The graph shows a bean plant’s height. Points A and B are marked.', ask: 'How many cm does it grow each week?', mean: function (m) { return 'Each 1 week adds ' + m + ' cm'; } },
    { id: 'taxi', dir: 1, xName: 'Miles', yName: 'Cost ($)', xu: 'mile', yu: 'dollar', yus: 'dollars', ms: [2, 3, 4], bs: [3, 4, 5],
      text: 'The graph shows what a taxi ride costs, including a starting fee. Points A and B are marked.', ask: 'How many dollars does each extra mile cost?', mean: function (m) { return 'Each 1 mile adds ' + m + ' dollars'; } },
    { id: 'water', dir: -1, xName: 'Minutes', yName: 'Gallons left', xu: 'minute', yu: 'gallon', yus: 'gallons', ms: [2, 3, 4, 5, 10], bs: [0, 2, 4],
      text: 'The graph shows the water left in a tank as it drains. Points A and B are marked.', ask: 'How many gallons drain out each minute?', mean: function (m) { return 'Each 1 minute removes ' + m + ' gallons'; } },
    { id: 'phone', dir: -1, xName: 'Hours', yName: 'Battery (%)', xu: 'hour', yu: 'percent', yus: 'percent', ms: [5, 8, 10, 12], bs: [0, 4, 8],
      text: 'The graph shows a phone’s battery level while it plays video. Points A and B are marked.', ask: 'How many percent does the battery lose each hour?', mean: function (m) { return 'Each 1 hour removes ' + m + ' percent'; } }
  ];
  function niceStep(max) { var L = [1, 2, 5, 10, 20, 25, 50, 100]; for (var i = 0; i < L.length; i++) if (max / L[i] <= 6) return L[i]; return 100; }
  function slope(seed) {
    var h = hash('slope|' + seed), s = SLOPES[h % SLOPES.length];
    for (var k = 0; k < 120; k++) {
      var g = hash(seed + '|s' + k), mag = s.ms[g % s.ms.length], b = s.bs[(g >> 3) % s.bs.length];
      var x1 = 1 + (g >> 6) % 3, run = 2 + (g >> 9) % 3, x2 = x1 + run;
      if (x2 > 6) continue;
      var m = s.dir * mag, top = s.dir > 0 ? b + 6 * mag : b + 6 * mag;
      var y0 = s.dir > 0 ? b : b + 6 * mag;               /* the line's height at x = 0 */
      var y1 = y0 + m * x1, y2 = y0 + m * x2, rise = y2 - y1;
      var ymax = Math.ceil(y0 / niceStep(y0 + 1)) * niceStep(y0 + 1) + (s.dir > 0 ? 0 : 0);
      var ystep = niceStep(Math.max(y0, y2, y1));
      ymax = Math.ceil(Math.max(y0, y1, y2) / ystep) * ystep;
      if (rise === run || Math.abs(m) === run || Math.abs(m) === Math.abs(rise) || y2 === m || y1 === 0 || y2 === 0) continue;
      var lines = s.dir > 0 ? 'adds' : 'removes';
      return { id: s.id, dir: s.dir, xName: s.xName, yName: s.yName, xu: s.xu, yu: s.yu, m: m, b: y0, x1: x1, y1: y1, x2: x2, y2: y2, rise: rise, run: run, ymax: ymax, ystep: ystep, xmax: 6,
        text: s.text, ask: s.ask,
        opts: [
          { id: 'right', txt: s.mean(Math.abs(m)) },
          { id: 'flip', txt: 'Each ' + Math.abs(m) + ' ' + s.xu + 's ' + lines + ' 1 ' + s.yu },
          { id: 'total', txt: 'At B it is ' + y2 + ' ' + s.yus }
        ] };
    }
    return null;
  }
  function slopeNum(raw) {
    var v = parseFloat(String(raw).replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, ''));
    return isNaN(v) ? NaN : v;
  }
  function judgeSlope(stage, raw, t) { var v = slopeNum(raw); return !isNaN(v) && Math.abs(v - (stage === 'rise' ? t.rise : stage === 'run' ? t.run : t.m)) < 1e-9; }
  function slopeSlip(stage, raw, t) {
    var v = slopeNum(raw);
    if (isNaN(v) || judgeSlope(stage, raw, t)) return '';
    if (stage === 'rise') return v === t.run ? 'swap' : v === -t.rise ? 'sign' : '';
    if (stage === 'run') return v === t.rise ? 'swap' : '';
    if (v === -t.m) return 'sign';
    if (Math.abs(v - t.run / t.rise) < 0.01) return 'flip';
    if (v === t.rise) return 'rise';
    return '';
  }
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function whySlope(t) {
    return 'From A (' + t.x1 + ', ' + t.y1 + ') to B (' + t.x2 + ', ' + t.y2 + '): the rise is ' + t.y2 + ' − ' + t.y1 + ' = ' + sg(t.rise) + ' and the run is ' + t.x2 + ' − ' + t.x1 + ' = ' + t.run +
      '. Slope = rise ÷ run = ' + sg(t.rise) + ' ÷ ' + t.run + ' = ' + sg(t.m) + '. ' + t.opts[0].txt + '.';
  }

  /* ── Grow or shrink (Dec 18) ───────────────────────────────────────────
     The same percent change, again and again: savings with interest, a
     town, followers, a car losing value, medicine leaving the body.
     CCSS HSF.LE.A.1 and A.1.c (exponential: equal factors over equal
     intervals), 7.RP.A.3. Pick the multiplier (the "add the same amount
     each time" slip is named), type the value after n steps, then type how
     much it changed in the LAST step, which is not the first step's change.
     Start amounts are chosen so every value is a whole number. */
  var GROW = [
    { id: 'save', dir: 1, pre: '$', suf: '', per: 'year', pers: 'years', ps: [5, 10], amts: [1000, 2000, 3000, 5000, 8000], ask: 'How much is in it', lab: 'Year',
      text: function (a, p, n) { return 'Mia puts $' + a + ' in an account that grows ' + p + '% every year. She never adds or takes out money. What is in it after ' + n + ' years?'; } },
    { id: 'town', dir: 1, pre: '', suf: ' people', per: 'year', pers: 'years', ps: [10, 20], amts: [1000, 2000, 3000, 5000, 10000, 20000], ask: 'How many people live there', lab: 'Year',
      text: function (a, p, n) { return 'A town has ' + a + ' people and grows ' + p + '% every year. How many people live there after ' + n + ' years?'; } },
    { id: 'fans', dir: 1, pre: '', suf: ' followers', per: 'week', pers: 'weeks', ps: [10, 20, 50], amts: [400, 500, 800, 1000, 2000, 5000], ask: 'How many followers', lab: 'Week',
      text: function (a, p, n) { return 'A channel has ' + a + ' followers and gains ' + p + '% more every week. How many followers after ' + n + ' weeks?'; } },
    { id: 'car', dir: -1, pre: '$', suf: '', per: 'year', pers: 'years', ps: [10, 20], amts: [10000, 15000, 20000, 25000, 30000], ask: 'What is it worth', lab: 'Year',
      text: function (a, p, n) { return 'A new car is worth $' + a + ' and loses ' + p + '% of its value every year. What is it worth after ' + n + ' years?'; } },
    { id: 'drug', dir: -1, pre: '', suf: ' mg', per: 'hour', pers: 'hours', ps: [20, 25, 50], amts: [250, 320, 400, 500, 640, 800], ask: 'How much is left', lab: 'Hour',
      text: function (a, p, n) { return 'A dose leaves ' + a + ' mg of medicine in the blood. Every hour the body clears ' + p + '% of what is left. How much is left after ' + n + ' hours?'; } },
    { id: 'phone', dir: -1, pre: '$', suf: '', per: 'year', pers: 'years', ps: [20, 25, 50], amts: [500, 640, 800, 1000], ask: 'What is the resale price', lab: 'Year',
      text: function (a, p, n) { return 'A phone sells for $' + a + ' new. Its resale price drops ' + p + '% each year. What is the resale price after ' + n + ' years?'; } }
  ];
  function growVals(a, p, dir, n) {
    var u = 100 + dir * p, v = [a];
    for (var i = 1; i <= n; i++) { var x = v[i - 1] * u; if (x % 100) return null; v.push(x / 100); }
    return v;
  }
  function grow(seed) {
    var h = hash('grow|' + seed), s = GROW[h % GROW.length];
    for (var k = 0; k < 200; k++) {
      var g = hash(seed + '|g' + k), p = s.ps[g % s.ps.length], n = 3 + ((g >> 4) % 2), a = s.amts[(g >> 6) % s.amts.length];
      var v = growVals(a, p, s.dir, n);
      if (!v || v[n] === v[n - 1]) continue;
      var d1 = Math.abs(v[1] - v[0]), dn = Math.abs(v[n] - v[n - 1]);
      var lin = a + s.dir * n * (a * p / 100);          /* the "same amount each time" slip */
      if (d1 === dn || lin === v[n] || lin === v[n - 1] || lin <= 0 || v[n] <= 0) continue;
      var m = multText((100 + s.dir * p) / 100);
      var opp = multText((100 - s.dir * p) / 100), pc = multText(p / 100);
      var fourth = pc !== m ? { id: 'pct', txt: 'Multiply by ' + pc + ' each ' + s.per } : { id: 'opp', txt: 'Multiply by ' + opp + ' each ' + s.per };
      var opts = [
        { id: 'mult', txt: 'Multiply by ' + m + ' each ' + s.per },
        { id: 'add', txt: (s.dir > 0 ? 'Add ' : 'Subtract ') + p + '% of the start each ' + s.per },
        { id: 'addn', txt: (s.dir > 0 ? 'Add ' : 'Subtract ') + p + ' each ' + s.per },
        fourth
      ];
      var order = [0, 1, 2, 3].sort(function (x, y) { return hash(seed + 'o' + x) - hash(seed + 'o' + y); });
      var os = order.map(function (i) { return opts[i]; });
      return { id: s.id, dir: s.dir, pre: s.pre, suf: s.suf, per: s.per, pers: s.pers, ask: s.ask, lab: s.lab, a: a, p: p, n: n, vals: v,
        m: m, d1: d1, dn: dn, lin: lin, opts: os, text: s.text(commas(a), p, n), answer: v[n], step: (a * p / 100) };
    }
    return null;
  }
  /* What a wrong number says. stage: 'end' (the value after n) or 'last' (the last change). */
  function growSlip(stage, raw, t) {
    var n = typedNumber(raw);
    if (isNaN(n)) return '';
    if (stage === 'end') {
      if (n === t.lin) return 'add';
      if (n === t.vals[t.n - 1]) return 'early';
      if (n === t.vals[1]) return 'once';
      return '';
    }
    if (n === t.d1) return 'same';
    if (n === t.vals[t.n]) return 'total';
    return '';
  }
  function whyGrow(t) {
    var f = function (x) { return t.pre + commas(x) + t.suf; };
    return 'Every ' + t.per + ' it ' + (t.dir > 0 ? 'gains ' : 'loses ') + t.p + '% of what is there NOW, so multiply by ' + t.m + ' each time: ' +
      t.vals.map(function (v, i) { return i === t.n ? f(v) : t.pre + commas(v); }).join(', then ') + '. ' +
      'The first ' + t.per + ' changed it by ' + f(t.d1) + ' but the last by ' + f(t.dn) + ', because ' + (t.dir > 0 ? 'there was more to grow from' : 'there was less left to lose') + '. ' +
      (t.dir > 0 ? 'Adding ' : 'Taking off ') + f(t.step) + ' every ' + t.per + ' would give ' + f(t.lin) + ', a straight line.';
  }

  /* ── Cover it (Dec 18) ─────────────────────────────────────────────────
     Paint, tiles, sod, wrapping paper: find the area, divide by what one
     can or roll covers, then decide what the whole number must be. Buying
     enough means round UP (4.4 cans is 5 cans); "how many whole gifts can
     you wrap" means round DOWN. CCSS 7.G.B.6 (area of real-world figures),
     7.EE.B.3 and MP.4 (an answer that makes sense). Whole numbers; the
     division comes out with at most 2 decimals. */
  var COVER = [
    { id: 'paint', dir: 'up', one: 'can', many: 'cans', unit: 'sq ft', hole: true, coats: 2,
      text: function (a) { return 'A wall is ' + a.W + ' ft wide and ' + a.H + ' ft tall. It has a window ' + a.w + ' ft by ' + a.h + ' ft that will not be painted. You will paint 2 coats. One can covers ' + a.C + ' square feet. How many cans do you buy?'; },
      area: 'Paint area of the wall (one coat), minus the window' },
    { id: 'tile', dir: 'up', one: 'box', many: 'boxes', unit: 'sq ft', hole: false, coats: 1,
      text: function (a) { return 'A kitchen floor is ' + a.W + ' ft by ' + a.H + ' ft. One box of tiles covers ' + a.C + ' square feet. How many boxes do you buy to cover the whole floor?'; },
      area: 'Area of the floor' },
    { id: 'sod', dir: 'up', one: 'roll', many: 'rolls', unit: 'sq ft', hole: true, coats: 1,
      text: function (a) { return 'A lawn is ' + a.W + ' ft by ' + a.H + ' ft. A ' + a.w + ' ft by ' + a.h + ' ft patio is already in one corner, so no grass goes there. One roll of sod covers ' + a.C + ' square feet. How many rolls do you buy?'; },
      area: 'Area of the lawn, minus the patio' },
    { id: 'gift', dir: 'down', one: 'gift', many: 'gifts', unit: 'sq ft', hole: false, coats: 1, per: true,
      text: function (a) { return 'A roll of wrapping paper is ' + a.W + ' ft by ' + a.H + ' ft. Each gift needs ' + a.C + ' square feet of paper. How many WHOLE gifts can you wrap?'; },
      area: 'Area of the roll' },
    { id: 'bed', dir: 'down', one: 'plant', many: 'plants', unit: 'sq ft', hole: false, coats: 1, per: true,
      text: function (a) { return 'A garden bed is ' + a.W + ' ft by ' + a.H + ' ft. Each tomato plant needs ' + a.C + ' square feet of room. How many WHOLE plants fit?'; },
      area: 'Area of the garden bed' }
  ];
  function cover(seed) {
    var h = hash('cover|' + seed), s = COVER[h % COVER.length];
    for (var k = 0; k < 300; k++) {
      var g = hash(seed + '|c' + k), W = 8 + (g % 13), H = 6 + ((g >> 4) % 9), w = 2 + ((g >> 8) % 3), hh = 2 + ((g >> 10) % 3);
      var C = s.dir === 'up' ? [20, 25, 40, 50, 60][(g >> 12) % 5] : [4, 5, 6, 8][(g >> 12) % 4];
      var area = W * H - (s.hole ? w * hh : 0);
      if (s.hole && (w >= W || hh >= H)) continue;
      var need = area * s.coats, q = need / C;
      if (Math.abs(q * 100 - Math.round(q * 100)) > 1e-9 || q === Math.round(q)) continue;
      var fr = q - Math.floor(q);
      /* the nearest whole number must NOT be the right one */
      if (s.dir === 'up' ? fr >= 0.5 : fr < 0.5) continue;
      if (fr === 0.5) continue;
      if (q < 1.5) continue;
      var ans = s.dir === 'up' ? Math.ceil(q) : Math.floor(q);
      var a = { W: W, H: H, w: w, h: hh, C: C };
      return { id: s.id, dir: s.dir, one: s.one, many: s.many, unit: s.unit, coats: s.coats, hole: s.hole, per: !!s.per,
        W: W, H: H, w: w, h: hh, C: C, area: area, need: need, q: q, ans: ans, nearest: Math.round(q), answer: ans,
        text: s.text(a), areaName: s.area, qName: s.dir === 'up' ? s.many + ' of paint, tile or turf the job needs' : s.many + ' it makes' };
    }
    return null;
  }
  function coverSlip(stage, raw, t) {
    var n = typedNumber(raw);
    if (isNaN(n)) return '';
    if (stage === 'area') {
      if (t.hole && n === t.W * t.H) return 'hole';
      if (t.hole && n === t.W * t.H + t.w * t.h) return 'hole';
      return '';
    }
    if (stage === 'div') return t.coats > 1 && n === t.area / t.C ? 'coats' : '';
    if (n === t.nearest) return 'nearest';
    if (t.dir === 'up' && n === Math.floor(t.q)) return 'down';
    if (t.dir === 'down' && n === Math.ceil(t.q)) return 'up';
    return '';
  }
  function whyCover(t) {
    var big = t.hole ? t.W + ' × ' + t.H + ' = ' + (t.W * t.H) + ', minus ' + t.w + ' × ' + t.h + ' = ' + (t.w * t.h) + ', leaves ' + t.area : t.W + ' × ' + t.H + ' = ' + t.area;
    return big + ' square feet. ' + (t.coats > 1 ? 'Two coats need ' + t.area + ' × 2 = ' + t.need + '. ' : '') + t.need + ' ÷ ' + t.C + ' = ' + t.q + '. ' +
      (t.dir === 'up' ? 'You cannot buy part of a ' + t.one + ', and the part left over still has to be covered: round UP to ' + t.ans + ' ' + (t.ans === 1 ? t.one : t.many) + '. Rounding to the nearest (' + t.nearest + ') would leave you short.'
        : 'A part-' + t.one + ' does not count, so round DOWN to ' + t.ans + ' ' + t.many + '. Rounding to the nearest (' + t.nearest + ') would promise more than you have room for.');
  }

  /* ── What are the chances (Dec 18) ─────────────────────────────────────
     A bag of marbles or beads drawn as dots. Tap every one that counts as a
     win (for "NOT blue" that is everything but blue), type the chance as a
     fraction (part of the WHOLE bag, not part to part), then predict how
     many wins in a number of tries with the item put back. CCSS 7.SP.C.5,
     7.SP.C.6 (long-run frequency near the probability), 7.SP.C.7. */
  var CH_COLORS = ['blue', 'gray', 'white', 'black'];
  function chance(seed) {
    var h = hash('chance|' + seed), things = [['marble', 'marbles', 'A bag holds'], ['bead', 'beads', 'A jar holds']], th = things[h % 2];
    for (var k = 0; k < 300; k++) {
      var g = hash(seed + '|h' + k), n = [8, 10, 12, 16, 20][g % 5];
      var cols = CH_COLORS.slice().sort(function (x, y) { return hash(seed + k + x) - hash(seed + k + y); }).slice(0, 3);
      var c0 = 1 + ((g >> 4) % (n - 4)), c1 = 1 + ((g >> 8) % (n - c0 - 1)), c2 = n - c0 - c1;
      if (c2 < 1) continue;
      var counts = [c0, c1, c2], tgt = (g >> 12) % 3, not = ((g >> 14) % 3) === 0;
      var fav = not ? n - counts[tgt] : counts[tgt];
      if (fav * 2 === n || fav === n - 1 || fav < 2 || n - fav < 2) continue;
      var d = gcd(fav, n), N = 0, Ns = [20, 40, 50, 60, 100, 120, 200];
      for (var i = 0; i < Ns.length; i++) if ((Ns[i] * fav) % n === 0) { N = Ns[i]; break; }
      if (!N) continue;
      var exp = N * fav / n, part = fav / (n - fav);
      if (exp === N * fav / (n - fav) || fav === n - fav || exp === fav || exp === N) continue;
      var c;
      /* rebuild deterministically with the exact counts */
      var row = [], pool = [];
      for (c = 0; c < 3; c++) for (var jj = 0; jj < counts[c]; jj++) pool.push(cols[c]);
      var r = hash(seed + 'row' + k);
      while (pool.length) { r = (r * 1103515245 + 12345) & 0x7fffffff; row.push(pool.splice(r % pool.length, 1)[0]); }
      var win = function (col) { return not ? col !== cols[tgt] : col === cols[tgt]; };
      var wins = row.map(function (col, ix) { return win(col) ? ix : -1; }).filter(function (ix) { return ix >= 0; });
      if (wins.length !== fav) continue;
      var goal = not ? 'is NOT ' + cols[tgt] : 'is ' + cols[tgt];
      return { thing: th[0], things: th[1], n: n, cols: cols, counts: counts, tgt: cols[tgt], not: not, fav: fav, wins: wins, row: row, N: N, exp: exp,
        d: d, lo: fav / d, ln: n / d, partTop: fav, partBot: n - fav,
        text: th[2] + ' ' + n + ' ' + th[1] + ': ' + cols.map(function (cn, i) { return counts[i] + ' ' + cn; }).join(', ') + '. You pick one without looking, then put it back. You win if it ' + goal + '.',
        q2: 'You pick ' + N + ' times, putting it back each time. About how many wins should you expect?', answer: exp };
    }
    return null;
  }
  /* A fraction typed as two numbers: right if it has the same value. */
  function judgeChance(top, bot, t) {
    var a = typedNumber(top), b = typedNumber(bot);
    if (isNaN(a) || isNaN(b) || b === 0) return { ok: false, slip: '' };
    if (a * t.n === b * t.fav) return { ok: true, slip: '' };
    if (a === t.partTop && b === t.partBot) return { ok: false, slip: 'part' };
    if (a === t.n && b === t.fav) return { ok: false, slip: 'flip' };
    if (a === t.fav && b === t.fav) return { ok: false, slip: '' };
    return { ok: false, slip: '' };
  }
  function chanceSlip(raw, t) {
    var n = typedNumber(raw);
    if (isNaN(n)) return '';
    if (n === t.N * t.fav / (t.n - t.fav)) return 'part';
    if (n === t.N) return 'all';
    if (n === t.fav) return 'count';
    return '';
  }
  function whyChance(t) {
    return (t.not ? 'Every ' + t.thing + ' that is not ' + t.tgt + ' wins: ' + t.n + ' − ' + (t.n - t.fav) + ' = ' + t.fav + ' of the ' + t.n + '. ' : t.fav + ' of the ' + t.n + ' ' + t.things + ' win. ') +
      'The chance is ' + t.fav + '/' + t.n + (t.d > 1 ? ' = ' + t.lo + '/' + t.ln : '') + ': wins over ALL the ' + t.things + ', not over the losers (that would be ' + t.partTop + '/' + t.partBot + '). ' +
      'In ' + t.N + ' tries, expect about ' + t.N + ' × ' + t.fav + '/' + t.n + ' = ' + t.exp + ' wins. It is "about": real tries wobble around that number, and the more tries, the closer the share gets to ' + t.fav + '/' + t.n + '.';
  }

  /* ── Read the plan (Dec 19) ────────────────────────────────────────────
     A plan on a grid, one square = k metres (or feet). Count the squares and
     turn them into real sides, find the real AREA (both sides scale, so an
     area goes up by k x k), then draw something of a given real size on the
     plan. CCSS 7.G.A.1 (actual lengths and areas from a scale drawing, and
     drawing to scale). In De Bock et al. 1997 almost every wrong answer on
     an area item scaled the area as if it were a length; that slip is named
     here as "once". docs/question-design.md section 24. */
  var SCALED = [
    { id: 'yard', unit: 'm', word: 'metres', ks: [2, 3], place: 'a backyard', room: 'patio', item: 'pool', block: 'house', top: 12 },
    { id: 'park', unit: 'm', word: 'metres', ks: [5, 10], place: 'a park', room: 'playground', item: 'skate area', block: 'car park', top: 40 },
    { id: 'garden', unit: 'ft', word: 'feet', ks: [2, 3, 4], place: 'a garden', room: 'lawn', item: 'greenhouse', block: 'shed', top: 20 },
    { id: 'cafe', unit: 'ft', word: 'feet', ks: [3, 4, 5], place: 'a cafe', room: 'kitchen', item: 'seating area', block: 'store', top: 25 }
  ];
  function plan(seed) {
    var h = hash('plan|' + seed), s = SCALED[h % SCALED.length];
    for (var i = 0; i < 400; i++) {
      var g = hash(seed + '|p' + i), k = s.ks[g % s.ks.length], w = 3 + ((g >> 3) % 4), ht = 2 + ((g >> 6) % 2), a = 2 + ((g >> 9) % 5), b = 1 + ((g >> 13) % 3);
      if (w === ht || a === b || a * k > s.top || b * k > s.top || (a === w && b === ht)) continue;
      var W = w * k, H = ht * k, vals = [W * H, w * ht * k, w * ht, 2 * (W + H)];
      if (new Set(vals).size !== vals.length) continue;
      if (W === ht || H === w) continue;
      var t = { id: s.id, unit: s.unit, word: s.word, place: s.place, room: s.room, item: s.item, block: s.block, k: k, w: w, h: ht, W: W, H: H, a: a, b: b, X: a * k, Y: b * k, answer: W * H,
        text: 'On this plan of ' + s.place + ', the side of one square is really ' + k + ' ' + s.word + '. How much ground does the real ' + s.room + ' cover?' };
      return t;
    }
    return null;
  }
  function judgePlanSides(rw, rh, t) {
    var w = typedNumber(rw), h = typedNumber(rh);
    if (w === t.W && h === t.H) return { ok: true };
    if (w === t.H && h === t.W) return { ok: false, swap: true };
    return { ok: false, slip: w === t.w && h === t.h ? 'squares' : w === t.w + t.k && h === t.h + t.k ? 'add' : w === t.W || h === t.H ? 'half' : '' };
  }
  function planSlip(stage, raw, t) {
    var n = typedNumber(raw);
    if (isNaN(n) || n === t.answer) return '';
    return n === t.w * t.h * t.k ? 'once' : n === t.w * t.h ? 'squares' : n === 2 * (t.W + t.H) ? 'perim' : '';
  }
  function judgePlanDraw(a, b, t) { return { ok: (a === t.a && b === t.b) || (a === t.b && b === t.a) }; }
  function whyPlan(t) {
    return 'The ' + t.room + ' is ' + t.w + ' squares by ' + t.h + ' squares. Both sides grow: ' + t.w + ' × ' + t.k + ' = ' + t.W + ' ' + t.unit + ' and ' + t.h + ' × ' + t.k + ' = ' + t.H + ' ' + t.unit + '. ' +
      'The real area is ' + t.W + ' × ' + t.H + ' = ' + t.answer + ' ' + t.unit + '². ' +
      'Each square is ' + t.k + ' × ' + t.k + ' = ' + (t.k * t.k) + ' ' + t.unit + '², so ' + (t.w * t.h) + ' squares × ' + t.k + ' = ' + (t.w * t.h * t.k) + ' is too small: it stretches only one direction. ' +
      'To draw the ' + t.item + ', go back the other way: ' + t.X + ' ÷ ' + t.k + ' = ' + t.a + ' squares and ' + t.Y + ' ÷ ' + t.k + ' = ' + t.b + (t.b === 1 ? ' square.' : ' squares.');
  }

  /* ── Slide the point (Dec 19) ──────────────────────────────────────────
     A real very big or very small number. Slide the decimal point until the
     front is at least 1 and less than 10, give the power of ten, then say how
     many times as large one thing is as another: divide the fronts AND
     subtract the powers. CCSS 8.EE.A.3, 8.EE.A.4. Facts (all "about") from
     NASA, nano.gov, Cell Biology by the Numbers and the UN; sources in
     research_notes/Scale cylinders and big numbers/scientific_notation.md.
     The long number is kept as a string of digits and moved as text, so no
     float is ever shown. */
  var SCI = [
    { id: 'moon', times: 30, ask: 'How many Earths, side by side, would reach the Moon?', big: { f: '3.84', e: 5, p: '384000', say: 'The Moon is about # km away.' }, small: { f: '1.28', e: 4, p: '12800', say: 'The Earth is about # km across.' } },
    { id: 'hairgerm', times: 40, ask: 'How many of those germs, end to end, fit across the hair?', big: { f: '8', e: -5, p: '0.00008', say: 'A human hair is about # m wide.' }, small: { f: '2', e: -6, p: '0.000002', say: 'An E. coli germ is about # m long.' } },
    { id: 'sun', times: 500, ask: 'How many seconds does sunlight take to reach us?', big: { f: '1.5', e: 8, p: '150000000', say: 'The Sun is about # km away.' }, small: { f: '3', e: 5, p: '300000', say: 'Light travels about # km every second.' } },
    { id: 'bloodvirus', times: 80, ask: 'How many of those viruses, side by side, fit across the cell?', big: { f: '8', e: -6, p: '0.000008', say: 'A red blood cell is about # m across.' }, small: { f: '1', e: -7, p: '0.0000001', say: 'The virus that causes COVID-19 is about # m across.' } },
    { id: 'people', times: 200000, ask: 'How many of those stadiums would it take to seat everyone?', big: { f: '8', e: 9, p: '8000000000', say: 'About # people live on Earth.' }, small: { f: '4', e: 4, p: '40000', say: 'Picture a stadium with # seats.' } },
    { id: 'germvirus', times: 20, ask: 'How many of those viruses, side by side, are as long as the germ?', big: { f: '2', e: -6, p: '0.000002', say: 'An E. coli germ is about # m long.' }, small: { f: '1', e: -7, p: '0.0000001', say: 'The virus that causes COVID-19 is about # m across.' } },
    { id: 'lap', times: 7.5, ask: 'How many times could light go around the Earth in one second?', big: { f: '3', e: 5, p: '300000', say: 'Light travels about # km every second.' }, small: { f: '4', e: 4, p: '40000', say: 'Once around the Earth is about # km.' } },
    { id: 'hairvirus', times: 800, ask: 'How many of those viruses, side by side, fit across the hair?', big: { f: '8', e: -5, p: '0.00008', say: 'A human hair is about # m wide.' }, small: { f: '1', e: -7, p: '0.0000001', say: 'The virus that causes COVID-19 is about # m across.' } }
  ];
  function sup(n) { return String(n).replace(/-/g, '⁻').replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+d); }); }
  function tenPow(o) { return o.f + ' × 10' + sup(o.e); }
  function sci(seed) {
    /* a seed ending "|pair1" is the day's second card: the next pair along, and
       the other of its two numbers is the long one (see assign) */
    var nth = +((String(seed).match(/\|pair(\d+)$/) || [])[1] || 0);
    var h = hash('sci|' + String(seed).replace(/\|pair\d+$/, '')), s = SCI[(h + nth) % SCI.length], side = ((h >> 4) + nth) % 2 ? 'small' : 'big';
    var o = s[side], other = s[side === 'big' ? 'small' : 'big'], dot = o.p.indexOf('.'), digits = o.p.replace('.', '');
    var start = dot < 0 ? digits.length : dot, goal = digits.search(/[1-9]/) + 1;
    return { id: s.id, side: side, big: s.big, small: s.small, times: s.times, ten: Math.pow(10, s.big.e - s.small.e), answer: s.times, ask: s.ask,
      plain: o.p, front: o.f, exp: o.e, digits: digits, start: start, goal: goal, moves: Math.abs(goal - start),
      text: o.say.replace('#', commas(o.p.indexOf('.') < 0 ? o.p : '') || o.p), otherSay: other.say.replace('#', tenPow(other)) };
  }
  /* The number as it reads with the point after `pos` digits. */
  function sciFront(t, pos) {
    var l = t.digits.slice(0, pos).replace(/^0+(?=\d)/, '') || '0', d = t.digits.slice(pos).replace(/0+$/, '');
    return l + (d ? '.' + d : '');
  }
  function judgePower(raw, neg, t) {
    var x = String(raw).replace(/[−–]/g, '-').replace(/[^0-9\-]/g, '');
    if (!/^-?\d+$/.test(x)) return { ok: false, slip: '' };
    var n = Math.abs(parseInt(x, 10)), v = (x.charAt(0) === '-' || neg === true) ? -n : n;
    if (v === t.exp) return { ok: true };
    var zeros = (t.plain.match(/0/g) || []).length;
    return { ok: false, slip: v === -t.exp ? 'sign' : n === zeros || n === zeros - 1 ? 'zeros' : '' };
  }
  function sciSlip(raw, t) {
    var n = typedNumber(raw), fr = parseFloat(t.big.f) / parseFloat(t.small.f), near = function (a, b) { return Math.abs(a - b) < 1e-9; };
    if (isNaN(n) || near(n, t.times)) return '';
    return near(n, t.ten) ? 'ten' : near(n, fr) ? 'front' : near(n * t.times, 1) ? 'flip' : '';
  }
  function whySci(t) {
    var fr = Math.round(parseFloat(t.big.f) / parseFloat(t.small.f) * 100) / 100, d = t.big.e - t.small.e, eS = t.small.e < 0 ? '(−' + (-t.small.e) + ')' : t.small.e, eB = t.big.e < 0 ? '−' + (-t.big.e) : t.big.e;
    return 'The point slides ' + t.moves + ' places to the ' + (t.exp > 0 ? 'left' : 'right') + ' to give a front number of ' + t.front + '. ' +
      (t.exp > 0 ? 'The number is bigger than 10, so the power is positive: ' : 'The number is smaller than 1, so the power is negative: ') + t.front + ' × 10' + sup(t.exp) + '. ' +
      'To compare, divide the front numbers and subtract the powers: ' + t.big.f + ' ÷ ' + t.small.f + ' = ' + fr + ', and ' + eB + ' − ' + eS + ' = ' + d + '. ' +
      'So it is ' + fr + ' × 10' + sup(d) + ' = ' + commas(t.times) + '.';
  }

  /* ── Find the sides (Dec 20) ───────────────────────────────────────────
     A real rectangle: k longer than it is wide, area known. Pick the equation
     the story gives, make one side 0, turn through the pairs that multiply to
     the last number until their sum is the middle one, read a zero off each
     bracket, then keep the one a width can be. CCSS HSA.CED.A.1, A.3,
     HSA.REI.B.4b, HSA.SSE.B.3a. Setting the equation up is graded on its own:
     in Didis and Erbas 2015 x^2 - 5x + 6 = 0 was 80.6% right and an area story
     46.1%. No study of this card's shape was found; question-design.md 25. */
  var SIDES = [
    { id: 'rug', unit: 'ft', lo: 4, hi: 9, the: 'rug', text: function (k, A) { return 'A rug is ' + k + ' ft longer than it is wide. It covers ' + A + ' square feet of floor.'; } },
    { id: 'patio', unit: 'm', lo: 3, hi: 8, the: 'patio', text: function (k, A) { return 'A patio is ' + k + ' m longer than it is wide. It takes ' + A + ' square metres of paving.'; } },
    { id: 'bed', unit: 'ft', lo: 3, hi: 8, the: 'vegetable bed', text: function (k, A) { return 'A vegetable bed is ' + k + ' ft longer than it is wide. Seeds go over all ' + A + ' square feet of it.'; } },
    { id: 'mural', unit: 'm', lo: 3, hi: 6, the: 'mural', text: function (k, A) { return 'A wall painting is ' + k + ' m wider than it is tall. The paint covers ' + A + ' square metres.'; } },
    { id: 'room', unit: 'm', lo: 3, hi: 7, the: 'classroom', text: function (k, A) { return 'A classroom is ' + k + ' m longer than it is wide. New carpet for it comes to ' + A + ' square metres.'; } },
    { id: 'pen', unit: 'ft', lo: 5, hi: 12, the: 'dog run', text: function (k, A) { return 'A dog run is ' + k + ' ft longer than it is wide. It has ' + A + ' square feet of grass.'; } }
  ];
  function sides(seed) {
    var h = hash('sides|' + seed), s = SIDES[h % SIDES.length];
    for (var i = 0; i < 400; i++) {
      var g = hash(seed + '|s' + i), w = s.lo + g % (s.hi - s.lo + 1), k = 2 + (g >> 4) % 7, L = w + k, A = w * L, f = [], j;
      if (w === k) continue;
      for (j = 1; j * j < A; j++) if (A % j === 0) f.push([A / j, j]);
      if (f.length < 3) continue;
      /* the four nearest the right size, so the dial is a search and not a chore */
      var at = f.map(function (x) { return x[1]; }).indexOf(w);
      f = f.slice(Math.max(0, Math.min(at - 1, f.length - 4)), Math.max(0, Math.min(at - 1, f.length - 4)) + 4);
      var pairs = [];
      f.forEach(function (x) { pairs.push([x[0], -x[1]], [-x[0], x[1]]); });
      var right = pairs.map(function (x) { return x[0] + x[1]; }).indexOf(k), rot = (g >> 8) % 3;
      var turn = function (a, n) { return a.slice(n).concat(a.slice(0, n)); };
      var v = s.id === 'mural' ? 'h' : 'w';
      return { id: s.id, unit: s.unit, the: s.the, v: v, vName: v === 'h' ? 'height' : 'width', lName: v === 'h' ? 'width' : 'length', k: k, A: A, w: w, len: L, p: L, answer: w,
        pairs: pairs, start: right === 0 ? pairs.length - 1 : 0,
        eqs: turn([
          { id: 'ok', txt: v + '(' + v + ' + ' + k + ') = ' + A },
          { id: 'perim', txt: '2' + v + ' + 2(' + v + ' + ' + k + ') = ' + A },
          { id: 'add', txt: v + ' + (' + v + ' + ' + k + ') = ' + A }], rot),
        zeros: turn([
          { id: 'ok', txt: v + '² + ' + k + v + ' − ' + A + ' = 0' },
          { id: 'plus', txt: v + '² + ' + k + v + ' + ' + A + ' = 0' },
          { id: 'drop', txt: v + '² + ' + k + v + ' = 0' }], (rot + 1) % 3),
        text: s.text(k, A) };
    }
    return null;
  }
  /* Signs matter here, so not typedNumber (it drops the minus). */
  function signedNumber(raw) {
    var x = String(raw).replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/(?:ft|m)$/i, '');
    return /^-?\d+(\.\d+)?$/.test(x) ? parseFloat(x) : NaN;
  }
  function judgeSides(rw, rl, t) {
    var w = signedNumber(rw), l = signedNumber(rl);
    if (w === t.w && l === t.len) return { ok: true };
    if (w === t.len && l === t.w) return { ok: false, swap: true };
    return { ok: false, slip: w < 0 || l < 0 ? 'neg' : w === t.w ? 'len' : w === t.len ? 'other' : '' };
  }
  function whySides(t) {
    var v = t.v;
    return 'Area is ' + t.vName + ' times ' + t.lName + ', so ' + v + '(' + v + ' + ' + t.k + ') = ' + t.A + '. ' +
      'Multiply out and take ' + t.A + ' from both sides: ' + v + '² + ' + t.k + v + ' − ' + t.A + ' = 0. ' +
      t.p + ' and −' + t.w + ' multiply to −' + t.A + ' and add to ' + t.k + ', so (' + v + ' + ' + t.p + ')(' + v + ' − ' + t.w + ') = 0. ' +
      'A product is 0 only when one bracket is 0: ' + v + ' = −' + t.p + ' or ' + v + ' = ' + t.w + '. ' +
      'A ' + t.vName + ' cannot be negative, so it is ' + t.w + ' ' + t.unit + ' by ' + t.len + ' ' + t.unit + '. Check: ' + t.w + ' × ' + t.len + ' = ' + t.A + '.';
  }

  /* ── Two cans (Dec 20) ─────────────────────────────────────────────────
     A tall thin cylinder and a short wide one. Guess first (never marked),
     halve both diameters, work out both volumes as a number times pi, then
     say how much more the bigger one holds. CCSS 8.G.C.9. In Isiksal et al.
     2010 (271 8th graders) 60.5% said two such cylinders hold the same and
     15.1% worked out both volumes. r is at least 3, so r x r is never 2 x r. */
  var CANS = [
    { id: 'soup', unit: 'cm', cu: 'cubic centimetres', r: [3, 6], h: [5, 16], a: 'can', of: 'soup', text: 'Two cans of soup cost the same.' },
    { id: 'candle', unit: 'cm', cu: 'cubic centimetres', r: [3, 6], h: [5, 18], a: 'candle', of: 'wax', text: 'Two candles cost the same.' },
    { id: 'vase', unit: 'cm', cu: 'cubic centimetres', r: [3, 7], h: [6, 20], a: 'vase', of: 'water', text: 'Two round vases stand side by side.' },
    { id: 'tank', unit: 'ft', cu: 'cubic feet', r: [3, 7], h: [4, 14], a: 'tank', of: 'rainwater', text: 'A farm can buy one of two round rainwater tanks.' },
    { id: 'tub', unit: 'in', cu: 'cubic inches', r: [3, 6], h: [4, 14], a: 'tub', of: 'popcorn', text: 'A cinema sells popcorn in two round tubs for the same price.' }
  ];
  function cans(seed) {
    var h = hash('cans|' + seed), s = CANS[h % CANS.length], want = (h >> 5) % 10 < 7 ? 1 : 0;
    for (var i = 0; i < 4000; i++) {
      var g = hash(seed + '|k' + i), x = hash(i + '|' + seed), rs = s.r[1] - s.r[0] + 1, hs = s.h[1] - s.h[0] + 1;
      var c = [{ r: s.r[0] + g % rs, h: s.h[0] + (g >> 5) % hs }, { r: s.r[0] + x % rs, h: s.h[0] + (x >> 5) % hs }];
      if (c[0].r >= c[1].r || c[0].h < c[1].h + 3) continue;
      var V = c.map(function (o) { return o.r * o.r * o.h; }), more = V[1] > V[0] ? 1 : 0, diff = Math.abs(V[0] - V[1]);
      if (diff < 21 || more !== want || Math.max(V[0], V[1]) > 2.2 * Math.min(V[0], V[1])) continue;
      if (c.some(function (o, j) { return new Set([V[j], 4 * V[j], o.r * o.h, 2 * o.r * o.h]).size < 4; })) continue;
      if (V.concat([c[0].r * c[0].h, c[1].r * c[1].h]).indexOf(diff) > -1) continue;
      c.forEach(function (o) { o.d = 2 * o.r; });
      return { id: s.id, unit: s.unit, cu: s.cu, a: s.a, of: s.of, c: c, V: V, more: more, diff: diff, answer: Math.round(diff * 314) / 100,
        names: ['tall ' + s.a, 'wide ' + s.a],
        text: s.text + ' The tall one is ' + c[0].d + ' ' + s.unit + ' across and ' + c[0].h + ' ' + s.unit + ' high. The wide one is ' + c[1].d + ' ' + s.unit + ' across and ' + c[1].h + ' ' + s.unit + ' high. Which holds more ' + s.of + '?' };
    }
    return null;
  }
  function canSlip(j, raw, t) {
    var n = typedNumber(raw), c = t.c[j];
    if (isNaN(n) || n === t.V[j]) return '';
    return n === 4 * t.V[j] ? 'diam' : n === c.r * c.h ? 'nosq' : n === 2 * c.r * c.h ? 'double' : Math.abs(n - 3.14 * t.V[j]) < 1.5 ? 'pi' : '';
  }
  /* 3.14 and a calculator's pi both count, to the nearest whole. */
  function judgeCanDiff(raw, t) {
    var n = typedNumber(raw);
    if (n >= t.diff * 3.14 - .51 && n <= t.diff * Math.PI + .51) return { ok: true };
    return { ok: false, slip: n === t.diff ? 'nopi' : Math.abs(n - 3.14 * Math.max(t.V[0], t.V[1])) < 2 ? 'one' : Math.abs(n - 3.14 * (t.V[0] + t.V[1])) < 4 ? 'sum' : '' };
  }
  function whyCans(t) {
    var one = function (j) { var c = t.c[j]; return 'The ' + t.names[j] + ': radius ' + c.d + ' ÷ 2 = ' + c.r + ', so π × ' + c.r + ' × ' + c.r + ' × ' + c.h + ' = ' + t.V[j] + 'π. '; };
    return one(0) + one(1) + 'The ' + t.names[t.more] + ' holds ' + Math.max(t.V[0], t.V[1]) + 'π − ' + Math.min(t.V[0], t.V[1]) + 'π = ' + t.diff + 'π more, and 3.14 × ' + t.diff + ' = ' + t.answer + ' ' + t.cu + '. ' +
      (t.more ? 'The radius is multiplied in twice and the height only once, so being wider counts for more than being taller here.' : 'The extra height wins this time, even though the radius is multiplied in twice.');
  }

  /* ── Above and below zero (Dec 21) ─────────────────────────────────────
     A real reading below zero (a cold morning, a cliff, an overdrawn account,
     a game score) that changes three times. Type the reading after each
     change, then how far apart the start and the end are. The distance crosses zero, so it is the two pieces ADDED (7 + 5),
     never 7 - 5. CCSS 6.NS.C.5 (signed numbers in real contexts) and 7.NS.A.1c
     (distance is the absolute value of the difference). Numbers only: no
     method is taught, so it stays when a teacher's own method is set. The
     research note is thin: the standards were read on corestandards.org, no
     error-rate paper could be read in full (question-design.md 26). */
  var NET = [
    { id: 'temp', when: ['at noon', 'at 6 p.m.', 'at midnight'], pre: '', suf: ' °F', zero: '0 °F', names: ['6 a.m.', 'Noon', '6 p.m.', 'Midnight'], unit: 'degrees', lo: 3, hi: 12,
      text: function (f, c) { return 'On a winter day in Fairbanks it is ' + f(0) + ' at 6 a.m. By noon it rises ' + c[0] + ' degrees. By 6 p.m. it falls ' + c[1] + ' degrees. By midnight it rises ' + c[2] + ' degrees.'; },
      ask: 'How many degrees warmer is midnight than 6 a.m.?' },
    { id: 'drone', when: ['after the first climb', 'after the drop', 'after the second climb'], pre: '', suf: ' m', zero: 'cliff top', names: ['Start', 'Climb 1', 'Drop', 'Climb 2'], unit: 'metres', lo: 3, hi: 12,
      text: function (f, c) { return 'A rescue drone starts at ' + f(0) + ' (that many metres below the top of a cliff). It climbs ' + c[0] + ' m, drops ' + c[1] + ' m, then climbs ' + c[2] + ' m.'; },
      ask: 'How many metres higher is the drone at the end than at the start?' },
    { id: 'bank', when: ['after the first deposit', 'after the bill', 'after the second deposit'], pre: '$', suf: '', zero: '$0', names: ['Start', 'Deposit', 'Bill', 'Deposit 2'], unit: 'dollars', lo: 4, hi: 16,
      text: function (f, c) { return 'Maya has overspent, so her account shows ' + f(0) + '. She deposits $' + c[0] + ', pays a $' + c[1] + ' bill, then deposits $' + c[2] + ' more.'; },
      ask: 'How many dollars better off is she at the end than at the start?' },
    { id: 'quiz', when: ['after round 1', 'after round 2', 'after round 3'], pre: '', suf: ' points', zero: '0 points', names: ['Start', 'Round 1', 'Round 2', 'Round 3'], unit: 'points', lo: 3, hi: 12,
      text: function (f, c) { return 'In a quiz game Leo starts the round on ' + f(0) + '. He wins ' + c[0] + ' points, loses ' + c[1] + ', then wins ' + c[2] + '.'; },
      ask: 'How many points higher is his final score than his starting score?' }
  ];
  function netF(t, n) { return (n < 0 ? '−' : '') + t.pre + Math.abs(n) + t.suf; }
  /* Four readings: below zero, above, below, above. The start and the end are
     the pair asked about, and they are never next to each other, so the
     distance is not one of the changes in the story; no two readings are
     within 4 of each other (their labels would touch in the picture). */
  function net(seed) {
    var h = hash('net|' + seed), s = NET[h % NET.length];
    var rs = h * 2654435761 % 4294967296 || 1, g = function (k, m) { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return (rs >>> 8) % m; };
    for (var tryN = 0; tryN < 400; tryN++) {
      var r0 = -(s.lo + g(1, s.hi - s.lo + 1)), r1 = 3 + g(2, 11), r2 = -(2 + g(3, 12)), r3 = 3 + g(4, 11);
      var r = [r0, r1, r2, r3], c = [r1 - r0, r1 - r2, r3 - r2], ans = r3 - r0, ok = true, i, j;
      for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) if (Math.abs(r[i] - r[j]) < 4) ok = false;
      if (c.indexOf(ans) >= 0 || r.some(function (x) { return Math.abs(x) === ans; }) || Math.max(r1, r3) > 13 || r3 === 2 * Math.abs(r0) || r3 === Math.abs(r0)) ok = false;
      if (!ok) continue;
      var t = { id: s.id, when: s.when, pre: s.pre, suf: s.suf, zero: s.zero, names: s.names, unit: s.unit, ask: s.ask, r: r, c: c, answer: ans };
      t.text = s.text(function (k) { return netF(t, r[k]); }, c);
      return t;
    }
    return null;
  }
  function signedNum(raw) {
    var x = String(raw).replace(/[−–—]/g, '-').replace(/[\s$,°]/g, '').replace(/(?:°?[fc]|m|points?|pts|dollars?|degrees?)$/i, '');
    return /^[+-]?\d+(\.\d+)?$/.test(x) ? parseFloat(x) : NaN;
  }
  function judgeNet(raw, want) { var n = signedNum(raw); return !isNaN(n) && Math.abs(n - want) < 1e-9; }
  /* stage 0, 1, 2: the reading after change 1, 2, 3; stage 3: the distance */
  function netSlip(stage, raw, t) {
    var n = signedNum(raw), r = t.r;
    if (isNaN(n)) return '';
    if (stage === 1) return n === Math.abs(r[2]) ? 'sign' : n === r[0] - t.c[1] ? 'startagain' : n === r[1] + t.c[1] ? 'way' : '';
    if (stage < 3) return n === r[stage] - t.c[stage] ? 'way' : n === Math.abs(r[stage]) + t.c[stage] ? 'add' : n === -r[stage + 1] ? 'sign' : n === t.c[stage] ? 'start' : '';
    return n === r[3] - Math.abs(r[0]) ? 'abs' : n === Math.abs(r[0]) ? 'lowonly' : n === -t.answer ? 'neg' : n === t.c[2] ? 'last' : '';
  }
  function whyNet(t) {
    var f = function (n) { return (n < 0 ? '−' : '') + Math.abs(n); }, r = t.r, c = t.c;
    return 'Up ' + c[0] + ' from ' + f(r[0]) + ' goes through zero: ' + f(r[0]) + ' + ' + c[0] + ' = ' + f(r[1]) + '. Down ' + c[1] + ': ' + f(r[1]) + ' − ' + c[1] + ' = ' + f(r[2]) + '. Up ' + c[2] + ': ' + f(r[2]) + ' + ' + c[2] + ' = ' + f(r[3]) + '. ' +
      'From ' + f(r[0]) + ' up to zero is ' + Math.abs(r[0]) + ', and from zero up to ' + f(r[3]) + ' is ' + r[3] + ', so ' + Math.abs(r[0]) + ' + ' + r[3] + ' = ' + t.answer + ' ' + t.unit + '. ' +
      'It is not ' + r[3] + ' − ' + Math.abs(r[0]) + ': that drops the signs, and the two pieces are on opposite sides of zero.';
  }

  /* ── Does it scale? (Dec 21) ───────────────────────────────────────────
     A price list or log as a table. Divide each row (cost for ONE), say
     whether that number stays the same, and predict. If it does the thing is
     proportional (y = kx); if not, a fee is paid once and the table is
     y = kx + b, so scaling up one row is wrong. CCSS 7.RP.A.2a ("testing for
     equivalent ratios in a table") and 8.F.A.3 (functions that are not
     proportional). The "illusion of linearity" (De Bock, Van Dooren,
     Verschaffel) is the reason: study figures could not be read in full
     (question-design.md 26). The ratio check is the learner's job, so the
     card teaches one method and is switched off by a teacher's own. */
  var PROP_YES = [
    { id: 'apples', intro: 'A farm stand posts its prices.', xn: 'Pounds of apples', yn: 'Price', pre: '$', ks: [2, 3, 4, 5], Ns: [10, 12], ask: function (N) { return 'How much for ' + N + ' pounds of apples?'; } },
    { id: 'prints', intro: 'A print shop lists what photo prints cost.', xn: 'Prints', yn: 'Cost', pre: '$', ks: [2, 3, 4], Ns: [10, 20], ask: function (N) { return 'How much for ' + N + ' prints?'; } },
    { id: 'gas', intro: 'A gas station shows what a fill-up costs.', xn: 'Gallons', yn: 'Cost', pre: '$', ks: [3, 4, 5], Ns: [10, 12], ask: function (N) { return 'How much for ' + N + ' gallons?'; } },
    { id: 'runner', intro: 'A runner writes down her distance.', xn: 'Minutes', yn: 'Metres', pre: '', ks: [150, 200, 240], Ns: [10, 20], ask: function (N) { return 'How many metres in ' + N + ' minutes?'; } },
    { id: 'tiles', intro: 'A shop sells tiles by the box.', xn: 'Boxes', yn: 'Tiles', pre: '', ks: [6, 8, 12], Ns: [10, 12], ask: function (N) { return 'How many tiles in ' + N + ' boxes?'; } }
  ];
  var PROP_NO = [
    { id: 'bowling', intro: 'A bowling alley posts its prices, shoes included.', xn: 'Games', yn: 'Cost', pre: '$', ks: [3, 4, 5], bs: [4, 5, 6], Ns: [10, 12], ask: function (N) { return 'How much for ' + N + ' games?'; } },
    { id: 'taxi', intro: 'A taxi company shows sample fares.', xn: 'Miles', yn: 'Fare', pre: '$', ks: [2, 3], bs: [3, 4, 5], Ns: [10, 20], ask: function (N) { return 'What is the fare for ' + N + ' miles?'; } },
    { id: 'gym', intro: 'A climbing gym lists what a visit costs.', xn: 'Classes', yn: 'Total', pre: '$', ks: [5, 6, 8], bs: [10, 12, 20], Ns: [10, 12], ask: function (N) { return 'What is the total for ' + N + ' classes?'; } },
    { id: 'rink', intro: 'A skating rink lists its prices.', xn: 'Hours', yn: 'Cost', pre: '$', ks: [4, 5], bs: [5, 6, 10], Ns: [10, 12], ask: function (N) { return 'How much for ' + N + ' hours?'; } },
    { id: 'phone', intro: 'A phone plan shows sample bills.', xn: 'GB used', yn: 'Bill', pre: '$', ks: [4, 5], bs: [10, 15, 20], Ns: [10, 20], ask: function (N) { return 'What is the bill for ' + N + ' GB?'; } }
  ];
  var PROP_X = [[1, 2, 4], [2, 4, 5], [1, 2, 5], [1, 4, 5]];
  function prop(seed) {
    var h = hash('prop|' + seed), yes = h % 2 === 0, list = yes ? PROP_YES : PROP_NO, s = list[(h >> 1) % list.length], g = function (k, m) { return Math.floor(h / k) % m; };
    var k = s.ks[g(5, s.ks.length)], b = yes ? 0 : s.bs[g(31, s.bs.length)], xs = PROP_X[g(211, PROP_X.length)], N = s.Ns[g(1013, s.Ns.length)];
    var ys = xs.map(function (x) { return b + k * x; }), ratios = ys.map(function (y, i) { return y / xs[i]; });
    return { prop: yes, id: s.id, intro: s.intro, xn: s.xn, yn: s.yn, pre: s.pre, xs: xs, ys: ys, ratios: ratios, N: N, k: k, b: b, answer: b + k * N,
      text: s.intro + ' Look at the table. ' + s.ask(N) };
  }
  function propSlip(stage, raw, t) {
    var n = typedNumber(raw), last = t.xs.length - 1, eq = function (a, b) { return Math.abs(a - b) < 1e-6; };
    if (isNaN(n)) return '';
    if (stage === 'predict') return eq(n, t.N * t.ratios[0]) ? 'scale1' : eq(n, t.N * t.ratios[last]) ? 'scale' : eq(n, t.k * t.N) ? 'nofee' : '';
    if (stage === 'rate') return t.ratios.some(function (r) { return eq(n, r); }) ? 'row' : '';
    if (stage === 'fee') return eq(n, t.ys[0]) ? 'first' : '';
    return '';
  }
  function propMoney(t, n) { return t.pre === '$' && n % 1 ? '$' + n.toFixed(2) : t.pre + n; }
  function whyProp(t) {
    var f = function (n) { return propMoney(t, n); }, rows = t.xs.map(function (x, i) { return f(t.ys[i]) + ' ÷ ' + x + ' = ' + f(t.ratios[i]); }).join('; ');
    if (t.prop) return 'For ONE: ' + rows + '. It is the same every row, so it is proportional: ' + f(t.k) + ' for each one. For ' + t.N + ': ' + f(t.k) + ' × ' + t.N + ' = ' + f(t.answer) + '.';
    return 'For ONE: ' + rows + '. It changes, so it is not proportional: a fixed ' + f(t.b) + ' is paid once. Each extra one adds ' + f(t.k) + ', so the rule is ' + f(t.k) + ' × (how many) + ' + f(t.b) + '. For ' + t.N + ': ' + f(t.k) + ' × ' + t.N + ' + ' + f(t.b) + ' = ' + f(t.answer) + '. Scaling up one row would pay the fixed ' + f(t.b) + ' again for every one.';
  }

  function model(q) {
    if (!q || !q.realSeed) return null;
    if (q.realKind === 'limit') return passFail(q.realSeed);
    if (q.realKind === 'cuts') return cuts(q.realSeed);
    if (q.realKind === 'bill') return bill(q.realSeed);
    if (q.realKind === 'unfold') return unfold(q.realSeed);
    if (q.realKind === 'area') return area(q.realSeed);
    if (q.realKind === 'round') return round(q.realSeed);
    if (q.realKind === 'bar') return bar(q.realSeed);
    if (q.realKind === 'trig') return trig(q.realSeed);
    if (q.realKind === 'root') return root(q.realSeed);
    if (q.realKind === 'packs') return packs(q.realSeed);
    if (q.realKind === 'leap') return leap(q.realSeed);
    if (q.realKind === 'cut') return cut(q.realSeed);
    if (q.realKind === 'swap') return swap(q.realSeed);
    if (q.realKind === 'part') return part(q.realSeed);
    if (q.realKind === 'order') return order(q.realSeed);
    if (q.realKind === 'wrap') return wrap(q.realSeed);
    if (q.realKind === 'receipts') return receipts(q.realSeed);
    if (q.realKind === 'fits') return fits(q.realSeed);
    if (q.realKind === 'net') return net(q.realSeed);
    if (q.realKind === 'prop') return prop(q.realSeed);
    if (q.realKind === 'sides') return sides(q.realSeed);
    if (q.realKind === 'cans') return cans(q.realSeed);
    if (q.realKind === 'shadow') return shadow(q.realSeed);
    if (q.realKind === 'draw') return draw(q.realSeed);
    if (q.realKind === 'plan') return plan(q.realSeed);
    if (q.realKind === 'sci') return sci(q.realSeed);
    if (q.realKind === 'grow') return grow(q.realSeed);
    if (q.realKind === 'cover') return cover(q.realSeed);
    if (q.realKind === 'chance') return chance(q.realSeed);
    if (q.realKind === 'circle') return circle(q.realSeed);
    if (q.realKind === 'change') return change(q.realSeed);
    if (q.realKind === 'twice') return twice(q.realSeed);
    if (q.realKind === 'slope') return slope(q.realSeed);
    if (q.realKind === 'price') return priceTag(q.realSeed);
    if (q.realKind === 'alone') return getItAlone(q.realSeed);
    if (q.realKind === 'ratio') return proportion(q.realSeed);
    if (q.realKind === 'rule') return rule(q.realSeed);
    if (q.realKind === 'shade') return shade(q.realSeed);
    if (q.realKind === 'units') return convert(q.realSeed);
    if (q.realKind === 'split') return split(q.realSeed);
    if (q.realKind === 'pythag') return pythag(q.realSeed);
    if (q.realKind === 'interest') return interest(q.realSeed);
    if (q.realKind === 'avg') return average(q.realSeed);
    if (q.realKind === 'angles') return angles(q.realSeed);
    if (q.realKind === 'even') return sameCost(q.realSeed);
    if (q.realKind === 'best') return best(q.realSeed);
    if (q.realKind === 'box') return box(q.realSeed);
    return null;
  }

  /* ── Shadow height (Dec 23) ──────────────────────────────────────────
     Indirect measurement: at one time of day every upright thing and its
     shadow make triangles of the same shape. The learner taps the part of
     the small triangle that matches the unknown, then types it any way they
     like, so no method is taught and the card stays when a teacher's own
     method is set. CCSS 7.G.A.1, 8.G.A.4/5 (angle-angle), HSG.SRT.B.5.
     Named slips: adding the difference (the classic additive mistake) and
     turning the ratio upside down. */
  var SHADOW = [
    { id: 'tree', big: 'tree', small: 'post', hs: [1, 1.5, 2], k: [3, 6] },
    { id: 'flag', big: 'flagpole', small: 'meter stick', hs: [1], k: [5, 9] },
    { id: 'lamp', big: 'street lamp', small: 'student', hs: [1.5], k: [3, 5] },
    { id: 'house', big: 'house', small: 'fence post', hs: [1, 1.5, 2], k: [3, 5] },
    { id: 'school', big: 'school building', small: 'signpost', hs: [2], k: [4, 7] },
    { id: 'giraffe', big: 'giraffe', small: 'zookeeper', hs: [1.5, 2], k: [3, 3] },
    { id: 'tower', big: 'radio tower', small: 'post', hs: [2], k: [8, 15] }
  ];
  var SHADOW_LEN = { '1': [0.5, 1.5, 2, 2.5], '1.5': [1, 2, 2.5, 3], '2': [1, 1.5, 2.5, 3, 4] };
  function shadow(seed) {
    var h0 = hash('shadow|' + seed), c = SHADOW[h0 % SHADOW.length], askShadow = ((h0 >> 3) % 3) === 0;
    var rs = h0 * 2654435761 % 4294967296 || 1, g = function (k) { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return (rs >>> 8) % k; };
    for (var n = 0; n < 200; n++) {
      var h = c.hs[g(c.hs.length)], L = SHADOW_LEN[String(h)], s = L[g(L.length)], k = c.k[0] + g(c.k[1] - c.k[0] + 1);
      var H = h * k, S = s * k, want = askShadow ? S : H, given = askShadow ? H : S;
      if (want === h || want === s || want === given) continue;
      var t = { id: c.id, big: c.big, small: c.small, unit: 'm', h: h, s: s, H: H, S: S, k: k, ask: askShadow ? 'shadow' : 'height', pick: askShadow ? 's' : 'h', answer: want };
      var sm = 'At the same time of day, a ' + h + ' m ' + c.small + ' casts a ' + s + ' m shadow';
      t.text = askShadow ? sm + '. A ' + c.big + ' nearby is ' + H + ' m tall.' : sm + ' and a ' + c.big + ' nearby casts a ' + S + ' m shadow.';
      t.q2 = askShadow ? 'How long is the ' + c.big + '’s shadow?' : 'How tall is the ' + c.big + '?';
      t.text += ' ' + t.q2;
      return t;
    }
    return null;
  }
  function near(raw, v) { var n = parseFloat(String(raw).replace(/[,\s]|m$|meters?$|metres?$/g, '')); return !isNaN(n) && Math.abs(n - v) < 0.051; }
  function shadowSlip(raw, t) {
    if (near(raw, t.answer)) return '';
    var add = t.ask === 'height' ? t.h + (t.S - t.s) : t.s + (t.H - t.h);
    var flip = t.ask === 'height' ? t.S * t.s / t.h : t.H * t.h / t.s;
    if (near(raw, add)) return 'add';
    return near(raw, flip) ? 'flip' : '';
  }
  /* Says what is true of the finished answer, not how to get it: this card
     stays on beside a teacher's own method, so it must teach none. The same
     goes for its hint and its retry notes. */
  function whyShadow(t) {
    return 'The sun hits both at the same angle, so the two triangles are the same shape and the missing ' + t.ask + ' is ' + t.answer + ' m. Check: the ' + t.small + ' is ' + t.h + ' m tall with ' + t.s + ' m of shadow, and the ' + t.big + ' is ' + t.H + ' m tall with ' + t.S + ' m of shadow. Those two pairs are in the same ratio.';
  }

  /* ── Draw the line (Dec 23) ───────────────────────────────────────────
     The learner PLOTS a story: two points on a grid, any two that fit, then
     reads or works out when it reaches a target. No method is taught, so it
     stays with a teacher's own. CCSS 8.F.B.4 (model a linear relationship:
     initial value and rate), HSA.CED.A.2 (graph it). Every key is b + m x. */
  var DRAW = [
    { id: 'gym', xn: 'Visits', yn: 'Total ($)', per: 'visit', u: 5, pre: '$', suf: '', say: function (b, m) { return 'A climbing gym charges $' + b + ' to join and then $' + m + ' for each visit.'; }, ask: function (T) { return 'After how many visits has it cost $' + T + ' altogether?'; } },
    { id: 'save', xn: 'Weeks', yn: 'Saved ($)', per: 'week', u: 10, pre: '$', suf: '', say: function (b, m) { return 'Ana already has $' + b + ' saved. She adds $' + m + ' every week.'; }, ask: function (T) { return 'After how many weeks will she have $' + T + '?'; } },
    { id: 'taxi', xn: 'Miles', yn: 'Fare ($)', per: 'mile', u: 2, pre: '$', suf: '', say: function (b, m) { return 'A taxi charges $' + b + ' to start and then $' + m + ' for each mile.'; }, ask: function (T) { return 'How many miles can you ride for $' + T + '?'; } },
    { id: 'pool', xn: 'Minutes', yn: 'Water (L)', per: 'minute', u: 50, pre: '', suf: ' L', say: function (b, m) { return 'A paddling pool already holds ' + b + ' L of water. A hose adds ' + m + ' L every minute.'; }, ask: function (T) { return 'After how many minutes does it hold ' + T + ' L?'; } },
    { id: 'plant', xn: 'Weeks', yn: 'Height (cm)', per: 'week', u: 2, pre: '', suf: ' cm', say: function (b, m) { return 'A tomato plant is ' + b + ' cm tall and grows ' + m + ' cm each week.'; }, ask: function (T) { return 'After how many weeks is it ' + T + ' cm tall?'; } },
    { id: 'candle', falls: true, xn: 'Hours', yn: 'Height (cm)', per: 'hour', u: 2, pre: '', suf: ' cm', say: function (b, m) { return 'A candle is ' + b + ' cm tall. It burns down ' + m + ' cm every hour.'; }, ask: function (T) { return 'After how many hours is it ' + T + ' cm tall?'; } },
    { id: 'battery', falls: true, xn: 'Hours', yn: 'Battery (%)', per: 'hour', u: 10, pre: '', suf: '%', say: function (b, m) { return 'A tablet is charged to ' + b + '%. Watching video uses ' + m + '% every hour.'; }, ask: function (T) { return 'After how many hours is it down to ' + T + '%?'; } },
    { id: 'barrel', falls: true, xn: 'Days', yn: 'Water (L)', per: 'day', u: 5, pre: '', suf: ' L', say: function (b, m) { return 'A rain barrel holds ' + b + ' L. A garden uses ' + m + ' L of it every day.'; }, ask: function (T) { return 'After how many days are ' + T + ' L left?'; } }
  ];
  function draw(seed) {
    var h = hash('draw|' + seed), c = DRAW[h % DRAW.length];
    var rs = h * 2654435761 % 4294967296 || 1, g = function (k) { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return (rs >>> 8) % k; };
    for (var n = 0; n < 200; n++) {
      var ib = c.falls ? 6 + g(5) : 1 + g(4), im = 1 + g(2), X = 3 + g(6);
      var iy = c.falls ? ib - im * X : ib + im * X;
      if (ib === im || iy < 0 || iy > 10) continue;
      var b = ib * c.u, m = (c.falls ? -1 : 1) * im * c.u, T = iy * c.u;
      return { id: c.id, xn: c.xn, yn: c.yn, per: c.per, u: c.u, pre: c.pre, suf: c.suf, b: b, m: m, T: T, answer: X,
        text: c.say(b, Math.abs(m)), ask: c.ask(T) };
    }
    return null;
  }
  function judgePoint(x, y, t) { return y === t.b + t.m * x; }
  function pointSlip(x, y, t) {
    if (judgePoint(x, y, t)) return '';
    if (t.m > 0 && y === t.m * x) return 'nostart';
    if (y === t.b - t.m * x) return 'way';
    if (x > 0 && y === t.b) return 'stuck';
    return y === t.m + t.b * x ? 'swap' : '';
  }
  function lineSlip(raw, t) {
    var n = typedNumber(raw);
    n = parseFloat(n);
    if (isNaN(n) || Math.abs(n - t.answer) < 1e-9) return '';
    if (t.m > 0 && Math.abs(n - t.T / t.m) < 1e-9) return 'nostart';
    if (Math.abs(n - Math.abs(t.T - t.b)) < 1e-9) return 'change';
    return n === t.T ? 'amount' : '';
  }
  function whyDraw(t) {
    return 'It starts at ' + t.pre + t.b + t.suf + ' and ' + (t.m > 0 ? 'goes up ' : 'goes down ') + t.pre + Math.abs(t.m) + t.suf + ' each ' + t.per + '. So after ' + t.answer + ' ' + t.xn.toLowerCase() + ': ' + t.b + (t.m > 0 ? ' + ' : ' − ') + Math.abs(t.m) + ' × ' + t.answer + ' = ' + t.T + '.';
  }

  /* Which days get them: the lesson's TITLE must name the skill. A percent
     day gets price tags; a formulas, area, perimeter, speed or temperature
     day gets rearranging. Any other maths day (systems, quadratics,
     fractions...) gets neither, so it never loses an equation of its own
     kind to an off-topic one. */
  /* ── What goes first? (Dec 25) ─────────────────────────────────────────
     A story whose brackets matter. Pick the expression that says it, then
     tap the operation to do next and type its value, line by line, until one
     number is left. ANY step that is right to do now is taken (3 × 4 + 10 ÷ 2
     has two), so no one route is taught and the card stays when a teacher's
     own method is set. CCSS 5.OA.A.1-2, 6.EE.A.2c, 7.EE.B.3. The tree is the
     key: a node may be worked out once both its sides are plain numbers. */
  var ORDER = [
    { id: 'pizza', pre: '$', make: function (g) {
      var a = g(2, 5), b = g(9, 15), c = g(4, 12), n = g(3, 8);
      return (a * b + c) % n || a * b % n === 0 && c % n === 0 ? null : { n: n, text: a + ' pizzas cost $' + b + ' each, and delivery for the whole order is $' + c + '. ' + n + ' friends split the bill equally. What does each one pay?',
        opts: ['(' + a + ' × ' + b + ' + ' + c + ') ÷ ' + n, [a + ' × ' + b + ' + ' + c + ' ÷ ' + n, 'Without brackets only the delivery is split.'], [a + ' × (' + b + ' + ' + c + ') ÷ ' + n, 'That pays for delivery with every pizza.']] }; } },
    { id: 'show', pre: '$', make: function (g) {
      var n = g(3, 7), a = g(7, 14), b = g(3, 6), c = g(5, 12);
      return { text: n + ' people each buy a $' + a + ' ticket and a $' + b + ' snack. One coupon takes $' + c + ' off the whole bill. What do they pay altogether?',
        opts: [n + ' × (' + a + ' + ' + b + ') − ' + c, [n + ' × ' + a + ' + ' + b + ' − ' + c, 'Without brackets there is only one snack.'], [n + ' × (' + a + ' + ' + b + ' − ' + c + ')', 'That takes the coupon off for every person.']] }; } },
    { id: 'bake', pre: '$', make: function (g) {
      var b = g(3, 8), k = g(4, 9), c = g(3, 7), d = g(5, 12);
      return b === c ? null : { text: 'A bake sale packs ' + b * k + ' cookies, ' + b + ' to a bag. Each bag sells for $' + c + '. The table costs $' + d + ' to rent. How much is left after the rent?',
        opts: [b * k + ' ÷ ' + b + ' × ' + c + ' − ' + d, [b * k + ' ÷ ' + b + ' + ' + c + ' − ' + d, 'That counts the money for only one bag.'], [b * k + ' ÷ (' + b + ' × ' + c + ') − ' + d, 'Those brackets multiply cookies in a bag by dollars before finding how many bags there are.']] }; } },
    { id: 'shop', pre: '$', make: function (g) {
      var b = g(3, 6), c = g(4, 9), d = g(3, 9), a = [40, 50, 60][g(0, 2)];
      return a - b * c - d < 1 ? null : { text: 'You have $' + a + '. You buy ' + b + ' notebooks at $' + c + ' each, then a friend pays you back $' + d + '. How much do you have now?',
        opts: [a + ' − ' + b + ' × ' + c + ' + ' + d, ['(' + a + ' − ' + b + ') × ' + c + ' + ' + d, 'That takes away ' + b + ' dollars, not the price of ' + b + ' notebooks.'], [a + ' − (' + b + ' × ' + c + ' + ' + d + ')', 'Those brackets take the $' + d + ' away. You get it back.']] }; } },
    { id: 'garden', suf: ' m²', make: function (g) {
      var n = g(2, 5), s = g(3, 7), c = g(5, 20);
      return { text: 'A school digs ' + n + ' square garden beds, each ' + s + ' m on every side, and one extra strip of ' + c + ' m². How many square metres is that altogether?',
        opts: [n + ' × ' + s + '² + ' + c, ['(' + n + ' × ' + s + ')² + ' + c, 'That is one giant square, ' + n * s + ' m on every side.'], [n + ' × ' + s + ' + ' + c, 'That uses the length of one side, not the area of a square.']] }; } },
    { id: 'job', pre: '$', make: function (g) {
      var a = g(20, 40), d = g(5, 18), b = g(8, 14), c = g(3, 6);
      return { text: 'Kai has $' + a + ', spends $' + d + ' on lunch, then earns $' + b + ' an hour for ' + c + ' hours. How much does Kai have now?',
        opts: [a + ' − ' + d + ' + ' + b + ' × ' + c, ['(' + a + ' − ' + d + ' + ' + b + ') × ' + c, 'That multiplies the money Kai already had, too.'], [a + ' − ' + d + ' + ' + b + ' + ' + c, 'That pays Kai for one hour and adds the hours as dollars.']] }; } },
    { id: 'rolls', pre: '$', make: function (g) {
      var c = g(4, 8), k = g(4, 9), b = g(3, 11), d = g(3, 7);
      return b % c === 0 || c === d ? null : { text: 'A baker makes ' + (c * k + b) + ' rolls and keeps ' + b + '. The rest go in boxes of ' + c + ', and each box sells for $' + d + '. How much money is that?',
        opts: ['(' + (c * k + b) + ' − ' + b + ') ÷ ' + c + ' × ' + d, [(c * k + b) + ' − ' + b + ' ÷ ' + c + ' × ' + d, 'Without brackets only the ' + b + ' rolls that stay home are boxed.'], ['(' + (c * k + b) + ' − ' + b + ') ÷ (' + c + ' × ' + d + ')', 'Those brackets multiply rolls in a box by dollars before finding how many boxes there are.']] }; } }
  ];
  var RANK = { '+': 1, '−': 1, '×': 2, '÷': 2, '²': 3 };
  function orderTree(src) {
    var tk = String(src).match(/\d+|[+−×÷()²]/g) || [], i = 0, id = 0;
    function atom() {
      var n;
      if (tk[i] === '(') { i++; n = level(1); i++; n.par = true; } else n = { v: +tk[i++] };
      if (tk[i] === '²') { i++; n = { op: '²', a: n, id: ++id }; }
      return n;
    }
    function level(r) {
      var n = r > 2 ? atom() : level(r + 1);
      while (r < 3 && RANK[tk[i]] === r) { var op = tk[i++]; n = { op: op, a: n, b: level(r + 1), id: ++id }; }
      return n;
    }
    return level(1);
  }
  function orderIsReady(n) { return !!n.op && !n.a.op && (!n.b || !n.b.op); }
  function orderFind(n, id) { return !n || !n.op ? null : n.id === id ? n : orderFind(n.a, id) || orderFind(n.b, id); }
  function orderWorth(n) {
    if (!n.op) return n.v;
    var a = orderWorth(n.a), b = n.b ? orderWorth(n.b) : 0;
    return n.op === '+' ? a + b : n.op === '−' ? a - b : n.op === '×' ? a * b : n.op === '÷' ? a / b : a * a;
  }
  /* The line as it is written: numbers, brackets, and operations with an id.
     A power is one piece with its number ("5²"), so its target is not tiny. */
  function orderShow(n) {
    if (!n.op) return [{ t: String(n.v), fresh: !!n.fresh }];
    var out = n.op === '²' && !n.a.op ? [{ t: n.a.v + '²', op: n.op, id: n.id, ready: true }]
      : n.op === '²' ? orderShow(n.a).concat({ t: '²', op: n.op, id: n.id, ready: false })
      : orderShow(n.a).concat({ t: n.op, op: n.op, id: n.id, ready: orderIsReady(n) }, orderShow(n.b));
    return n.par ? [{ t: '(' }].concat(out, { t: ')' }) : out;
  }
  function orderPart(tree, id) {
    var n = orderFind(tree, id); if (!n) return null;
    return { op: n.op, txt: n.op === '²' ? n.a.v + '²' : n.a.v + ' ' + n.op + ' ' + n.b.v, value: orderWorth(n) };
  }
  function orderDo(n, id) {
    if (!n || !n.op) return n ? { v: n.v } : n;
    if (n.id === id) return { v: orderWorth(n), fresh: true };
    return { op: n.op, id: n.id, par: n.par, a: orderDo(n.a, id), b: n.b ? orderDo(n.b, id) : undefined };
  }
  /* Why it is not time for this one yet: what is still inside its two sides. */
  function orderSlip(tree, id) {
    var n = orderFind(tree, id); if (!n || orderIsReady(n)) return '';
    var par = false, top = 0;
    var look = function (c) { if (!c || !c.op) return; if (c.par) par = true; else top = Math.max(top, RANK[c.op]); look(c.a); look(c.b); };
    look(n.a); look(n.b);
    return par ? 'bracket' : top === 3 ? 'power' : top > RANK[n.op] ? 'times' : 'left';
  }
  function order(seed) {
    var h = hash('order|' + seed), s = ORDER[h % ORDER.length];
    for (var i = 0; i < 400; i++) {
      var k = 0, m = s.make(function (lo, hi) { return lo + hash(seed + '|' + i + '|' + (k++) + '|r') % (hi - lo + 1); });
      if (!m) continue;
      var expr = m.opts[0], ans = orderWorth(orderTree(expr));
      if (ans < 2 || ans % 1 || new RegExp('(^|\\D)' + ans + '(\\D|$)').test(m.text)) continue;
      if (m.opts.slice(1).some(function (o) { return Math.abs(orderWorth(orderTree(o[0])) - ans) < 1e-9; })) continue;
      if (!orderTrapsBite(orderTree(expr), ans)) continue;
      var opts = [{ txt: expr, ok: true, why: '' }].concat(m.opts.slice(1).map(function (o) { return { txt: o[0], ok: false, why: o[1] }; }));
      var r = h % 3; opts = opts.slice(r).concat(opts.slice(0, r));
      return { id: s.id, text: m.text, expr: expr, opts: opts, answer: ans, pre: s.pre || '', suf: s.suf || '' };
    }
    return null;
  }
  /* Every line on every route: working a not-yet operation with the numbers on
     either side of it has to change the answer, or a wrong tap would be right. */
  function orderTrapsBite(tree, ans) {
    var tk = orderShow(tree);
    if (!tree.op) return true;
    return tk.every(function (o, j) {
      if (!o.op) return true;
      if (o.ready) return orderTrapsBite(orderDo(tree, o.id), ans);
      var a = tk[j - 1], b = tk[j + 1];
      if (!a || !b || !/^\d+²?$/.test(a.t) || !/^\d+²?$/.test(b.t)) return true;
      var forced = tk.map(function (x, q) { return q === j - 1 ? '(' + x.t : q === j + 1 ? x.t.replace('²', '') + ')' + (/²/.test(x.t) ? '²' : '') : x.t; }).join(' ');
      return Math.abs(orderWorth(orderTree(forced)) - ans) > 1e-9;
    });
  }
  function whyOrder(t) {
    var n = orderTree(t.expr), out = [];
    while (n.op) { var o = orderShow(n).filter(function (x) { return x.op && x.ready; })[0], p = orderPart(n, o.id); out.push(p.txt + ' = ' + p.value); n = orderDo(n, o.id); }
    return t.expr + ' says the story. One step at a time: ' + out.join(', then ') + '. So the answer is ' + t.pre + t.answer + t.suf + '.';
  }

  /* ── Wrap the box (Dec 25) ─────────────────────────────────────────────
     Surface area of a real box. The box unfolds into its net; tap every face
     the job covers (a present 6, a tank with no lid 5, four walls 4), type
     the area of one face of each size, then the total. The faces of one size
     come in twos and nothing says so: leaving out the twins is the slip.
     CCSS 6.G.A.4, 7.G.B.6. A net is one way of working, so a teacher's own
     method switches it off. */
  var FACES = ['front', 'back', 'left', 'right', 'top', 'bottom'];
  var WRAP = [
    { id: 'gift', no: [], unit: 'in', l: [8, 16], w: [5, 12], h: [3, 9], of: 'paper', text: 'You wrap a present in a box L in long, W in wide and H in high. The paper covers all of it, with no overlap.' },
    { id: 'parcel', no: [], unit: 'in', l: [9, 18], w: [6, 14], h: [4, 12], of: 'cardboard', text: 'A closed shipping box is L in long, W in wide and H in high. Leave out the flaps and glue.' },
    { id: 'tank', no: ['top'], unit: 'in', l: [16, 30], w: [10, 18], h: [10, 20], of: 'glass', text: 'A glass fish tank is L in long, W in wide and H in high. It has a glass bottom and no lid.' },
    { id: 'planter', no: ['top'], unit: 'ft', l: [4, 8], w: [2, 5], h: [2, 4], of: 'wood', text: 'You build a wooden planter L ft long, W ft wide and H ft high. It has a bottom and is open at the top.' },
    { id: 'walls', no: ['top', 'bottom'], unit: 'ft', l: [10, 16], w: [8, 13], h: [7, 10], of: 'wall', text: 'You paint the four walls of a room L ft long, W ft wide and H ft high. You leave the floor and the ceiling. (Count the walls as solid.)' },
    { id: 'shed', no: ['bottom'], unit: 'ft', l: [8, 14], w: [5, 10], h: [6, 9], of: 'shed', text: 'You paint the outside of a flat-roofed shed L ft long, W ft wide and H ft high: the walls and the roof, not the floor it stands on.' }
  ];
  function wrap(seed) {
    var h = hash('wrap|' + seed), s = WRAP[h % WRAP.length];
    for (var i = 0; i < 600; i++) {
      var r = function (k, a) { return a[0] + hash(seed + '|' + k + i + '|s') % (a[1] - a[0] + 1); }, l = r('l', s.l), w = r('w', s.w), d = r('h', s.h);
      if (l <= w || w === d || l === d || Math.min(l, w, d) < .3 * (l + w) || 2 * w + d > 1.7 * (l + w)) continue;
      var lh = l * d, wh = w * d, lw = l * w, area = { front: lh, back: lh, left: wh, right: wh, top: lw, bottom: lw };
      var cover = FACES.filter(function (f) { return s.no.indexOf(f) < 0; }), ask = ['front', 'right'];
      if (s.no.length < 2) ask.push(s.no[0] === 'top' ? 'bottom' : 'top');
      if (lh === wh || lh === lw || wh === lw) continue;
      var sum = function (a) { return a.reduce(function (n, f) { return n + area[f]; }, 0); };
      var ans = sum(cover), once = sum(ask), all = sum(FACES), vol = l * w * d;
      if (ans === once || ans === vol || (cover.length < 6 && ans === all) || once === vol || [l, w, d].indexOf(ans) > -1 || [lh, wh, lw].some(function (a) { return a === ans || a === once || a === vol; })) continue;
      return { id: s.id, l: l, w: w, h: d, unit: s.unit, of: s.of, cover: cover, ask: ask, area: area, answer: ans, once: once, all: all, vol: vol,
        text: s.text.replace('L', l).replace('W ' + s.unit, w + ' ' + s.unit).replace('H ' + s.unit, d + ' ' + s.unit).replace(/(\d) (in|ft) /g, function (m, n, u) { return n + '\u00a0' + (u === 'in' ? 'inches ' : 'feet '); }),
        q: { paper: 'How much paper is that?', cardboard: 'How much cardboard is that?', glass: 'How much glass is that?', wood: 'How much wood is that?', wall: 'How much wall is that?', shed: 'How much is there to paint?' }[s.of] };
    }
    return null;
  }
  function wrapSides(f, t) { return f === 'front' || f === 'back' ? [t.l, t.h] : f === 'left' || f === 'right' ? [t.w, t.h] : [t.l, t.w]; }
  function wrapSlip(raw, t) {
    var n = typedNumber(raw);
    if (isNaN(n) || n === t.answer) return '';
    return n === t.once ? 'once' : n === t.vol ? 'vol' : t.cover.length < 6 && n === t.all ? 'all' : n === t.l + t.w + t.h ? 'edges' :
      FACES.some(function (f) { return t.area[f] === n; }) ? 'one' : '';
  }
  function whyWrap(t) {
    var each = t.ask.map(function (f) { var s = wrapSides(f, t), twin = { front: 'back', right: 'left', top: 'bottom', bottom: 'top' }[f], two = t.cover.indexOf(twin) > -1;
      return (two ? 'the ' + f + ' and ' + twin + ' are ' : 'the ' + f + ' is ') + s[0] + ' × ' + s[1] + ' = ' + t.area[f] + (two ? ' each' : ''); });
    return 'It covers ' + t.cover.length + ' faces: ' + each.join(', ') + '. Added up: ' + t.cover.map(function (f) { return t.area[f]; }).join(' + ') + ' = ' + t.answer + ' square ' + (t.unit === 'in' ? 'inches' : 'feet') + '.';
  }

  /* ── Fill the bar (Dec 26) ─────────────────────────────────────────────
     Part, percent and whole on a thing that already IS a percent bar: a
     download, a book, a fund. The learner puts the two numbers of the story
     and the "?" where they belong, types the missing one any way they like,
     then the bar moves on and asks a different one of the three. No way of
     working is taught (hint, notes and explanation say only what the numbers
     mean), so it stays beside a teacher's own method. CCSS 6.RP.A.3c. */
  var BARS = [
    { id: 'game', u: 'GB', W: [40, 60, 80, 120], part: function (p, W) { return 'A game is ' + W + ' GB. The download bar says ' + p + '%. How many GB have arrived?'; },
      percent: function (A, W) { return A + ' GB of a ' + W + ' GB game have arrived. What percent is that?'; },
      whole: function (A, p) { return 'The download bar for a game says ' + p + '%, and ' + A + ' GB have arrived. How many GB is the whole game?'; },
      later: function (x, pct) { return pct ? 'The download goes on. At ' + x + '%, how many GB have arrived?' : 'The download goes on, and now ' + x + ' GB have arrived. What percent is that?'; } },
    { id: 'book', u: 'pages', W: [120, 140, 160, 180, 220, 240, 260, 320], part: function (p, W) { return 'Mia’s e-reader says she is ' + p + '% of the way through a ' + W + '-page book. How many pages has she read?'; },
      percent: function (A, W) { return 'Mia has read ' + A + ' pages of a ' + W + '-page book. What percent does her e-reader show?'; },
      whole: function (A, p) { return 'Mia has read ' + A + ' pages, and her e-reader says ' + p + '%. How many pages are in the whole book?'; },
      later: function (x, pct) { return pct ? 'The next day it says ' + x + '%. How many pages has she read by then?' : 'The next day she has read ' + x + ' pages. What percent does it show?'; } },
    { id: 'fund', u: 'dollars', pre: '$', W: [240, 300, 360, 400, 600, 800, 900], part: function (p, W) { return 'A class wants to raise $' + W + ' for a trip and is ' + p + '% of the way there. How much money does it have?'; },
      percent: function (A, W) { return 'A class wants to raise $' + W + ' for a trip and has $' + A + ' so far. What percent of the goal is that?'; },
      whole: function (A, p) { return 'A class has raised $' + A + ' for a trip. That is ' + p + '% of the goal. How much is the goal?'; },
      later: function (x, pct) { return pct ? 'A bake sale takes it to ' + x + '%. How much money does it have now?' : 'After a bake sale it has $' + x + '. What percent of the goal is that?'; } },
    { id: 'seats', u: 'seats', W: [80, 120, 140, 180, 240, 260, 300, 360], part: function (p, W) { return 'A theater has ' + W + ' seats, and ' + p + '% of them are sold. How many seats are sold?'; },
      percent: function (A, W) { return 'A theater has ' + W + ' seats, and ' + A + ' of them are sold. What percent are sold?'; },
      whole: function (A, p) { return 'A theater has sold ' + A + ' seats. That is ' + p + '% of them all. How many seats does it have?'; },
      later: function (x, pct) { return pct ? 'By Friday ' + x + '% are sold. How many seats is that?' : 'By Friday ' + x + ' seats are sold. What percent is that?'; } },
    { id: 'tank', u: 'liters', W: [40, 60, 80, 120, 160, 240], part: function (p, W) { return 'A fish tank holds ' + W + ' liters. It is ' + p + '% full. How many liters are in it?'; },
      percent: function (A, W) { return 'A fish tank holds ' + W + ' liters, and there are ' + A + ' liters in it. What percent full is it?'; },
      whole: function (A, p) { return 'There are ' + A + ' liters in a fish tank, and it is ' + p + '% full. How many liters does it hold?'; },
      later: function (x, pct) { return pct ? 'You pour in more, up to ' + x + '%. How many liters are in it now?' : 'You pour in more, up to ' + x + ' liters. What percent full is it now?'; } },
    { id: 'steps', u: 'steps', W: [4000, 5000, 6000, 8000, 9000], part: function (p, W) { return 'Your goal is ' + commas4(W) + ' steps today, and your watch says ' + p + '%. How many steps have you taken?'; },
      percent: function (A, W) { return 'Your goal is ' + commas4(W) + ' steps today, and you have taken ' + commas4(A) + '. What percent does your watch show?'; },
      whole: function (A, p) { return 'You have taken ' + commas4(A) + ' steps, and your watch says that is ' + p + '% of your goal. How many steps is the goal?'; },
      later: function (x, pct) { return pct ? 'After a walk it says ' + x + '%. How many steps is that?' : 'After a walk you have taken ' + commas4(x) + ' steps. What percent does it show?'; } },
    { id: 'ride', u: 'km', W: [20, 40, 60, 80], part: function (p, W) { return 'A bike ride is ' + W + ' km long. You have done ' + p + '% of it. How many km is that?'; },
      percent: function (A, W) { return 'You have done ' + A + ' km of a ' + W + ' km bike ride. What percent of it is that?'; },
      whole: function (A, p) { return 'You have ridden ' + A + ' km, and that is ' + p + '% of the whole ride. How many km is the whole ride?'; },
      later: function (x, pct) { return pct ? 'After a rest you reach ' + x + '%. How many km have you done?' : 'After a rest you reach ' + x + ' km. What percent have you done?'; } }
  ];
  function commas4(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  /* ── Pass or fail? (Jan 1) ─────────────────────────────────────────────
     A label and how far off it may be. Work out the allowed amount, the two
     weights at the edges, then the percent error of one real item and whether
     it passes. CCSS 7.RP.A.3, which names percent error; everyday: packing,
     building and shop checks. Percent error is always of the TRUE amount. */
  var LIMITS = [
    { id: 'rice', item: 'bag of rice', unit: 'g', what: 'labelled', got: 'This bag really weighs', T: [200, 250, 400, 500, 800] },
    { id: 'juice', item: 'bottle of juice', unit: 'mL', what: 'labelled', got: 'This bottle really holds', T: [250, 300, 500, 600] },
    { id: 'rope', item: 'length of rope', unit: 'cm', what: 'sold as', got: 'This piece really measures', T: [200, 300, 500, 600, 800] },
    { id: 'bolt', item: 'metal bolt', unit: 'mm', what: 'meant to be', got: 'This bolt really measures', T: [50, 80, 100, 120] },
    { id: 'flour', item: 'bag of flour', unit: 'g', what: 'labelled', got: 'This bag really weighs', T: [500, 600, 800, 1000] },
    { id: 'chips', item: 'bag of chips', unit: 'g', what: 'labelled', got: 'This bag really weighs', T: [50, 100, 150, 200] }
  ];
  function passFail(seed) {
    var at = nthCard(seed), g0 = rng(hash(at.base + '|limit'));
    var c = LIMITS[(g0(LIMITS.length) + at.n * 3) % LIMITS.length], pass = (hash(at.base + '|verdict') % 7 > 3) !== (at.n % 2 === 1);
    /* every fair case for this item and verdict, then one of them: a random
       draw could miss all of them */
    var all = [];
    c.T.forEach(function (T) {
      [2, 4, 5, 8, 10].forEach(function (p) {
        for (var h = 1; h <= 28; h++) {
          var e = h / 2, allow = T * p / 100, d = T * e / 100;
          if (allow !== Math.round(allow) || d !== Math.round(d) || allow < 3 || allow === p || d === e || e === p) continue;
          if ((e < p) !== pass || e > p * 2 + 2) continue;
          [true, false].forEach(function (over) {
            var got = over ? T + d : T - d;
            if (Math.abs(d * 100 / got - e) >= 0.15) all.push([T, p, e, allow, d, got]);
          });
        }
      });
    });
    if (!all.length) return null;
    var x = all[rng(hash(seed + '|lim'))(all.length)], T = x[0], P = x[1], E = x[2], allow = x[3], d = x[4], got = x[5];
    return { id: c.id, item: c.item, unit: c.unit, T: T, p: P, allow: allow, lo: T - allow, hi: T + allow, got: got, d: d, pct: E, pass: pass,
      text: 'A ' + c.item + ' is ' + c.what + ' ' + T + ' ' + c.unit + '. It passes the check if its percent error is ' + P + '% or less.',
      bag: c.got + ' ' + got + ' ' + c.unit + '.' };
  }
  function limitNum(raw) {
    var x = String(raw).replace(/[−–]/g, '-').replace(/\s*(?:g|ml|cm|mm|grams?|%|percent)\s*$/i, '').replace(/[,\s]/g, '');
    return /^-?\d+(\.\d+)?$/.test(x) ? parseFloat(x) : NaN;
  }
  function limitWant(stage, t) { return stage === 'allow' ? t.allow : stage === 'lo' ? t.lo : stage === 'hi' ? t.hi : t.pct; }
  function judgeLimit(stage, raw, t) { return Math.abs(limitNum(raw) - limitWant(stage, t)) < 1e-9; }
  /* One short line about the likely slip. With a teacher's method (plain) it
     never says how to work anything out. */
  function limitSlip(stage, raw, t, plain) {
    var n = limitNum(raw); if (isNaN(n)) return 'Type a number.';
    if (judgeLimit(stage, raw, t)) return '';
    var u = ' ' + t.unit;
    if (stage === 'allow') {
      if (n === t.p) return t.p + ' is the percent. How many' + u + ' is ' + t.p + '% of ' + t.T + u + '?';
      if (n === t.lo || n === t.hi) return 'That is a whole ' + t.item + '. First just how far off it may be.';
      return 'Not yet. You want ' + t.p + '% of the ' + t.T + u + ' on the label.';
    }
    if (stage === 'lo' || stage === 'hi') {
      if (n === (stage === 'lo' ? t.hi : t.lo)) return stage === 'lo' ? 'That is the top. This box is for the smallest that still passes.' : 'That is the bottom. This box is for the biggest that still passes.';
      if (n === t.T - t.p || n === t.T + t.p) return 'That moves by ' + t.p + u + '. The limit is ' + t.p + ' PERCENT of ' + t.T + u + '.';
      return plain ? 'Not yet. Check it against the label and the limit.' : 'Not yet. Start at ' + t.T + u + ' and go ' + t.allow + u + (stage === 'lo' ? ' down.' : ' up.');
    }
    if (n === -t.pct) return 'A percent error says how far off, not which way, so it has no minus sign.';
    if (n === t.d) return t.d + ' is how many' + u + ' off it is. As a percent of the label, what is that?';
    if (Math.abs(n - t.d * 100 / t.got) < 0.55) return plain ? 'Compare with the amount on the label, not with this one.' : 'You divided by what it really is. Percent error compares with the label, ' + t.T + u + '.';
    if (n === 100 + t.pct || n === 100 - t.pct) return 'That is the whole thing as a percent of the label. Only the part that is OFF counts.';
    return plain ? 'Not yet. How far off is it, as a percent of the label?' : 'Not yet. How many' + u + ' off is it? Then what percent of ' + t.T + ' is that?';
  }
  function whyLimit(t, plain) {
    var end = ' Its percent error is ' + t.pct + '%, which is ' + (t.pass ? 'within' : 'more than') + ' ' + t.p + '%, so it ' + (t.pass ? 'passes.' : 'fails.');
    if (plain) return 'Anything from ' + t.lo + ' to ' + t.hi + ' ' + t.unit + ' passes. This one is ' + t.got + ' ' + t.unit + ', ' + t.d + ' ' + t.unit + ' off the label.' + end;
    return t.p + '% of ' + t.T + ' ' + t.unit + ' is ' + t.allow + ' ' + t.unit + ', so ' + t.lo + ' to ' + t.hi + ' ' + t.unit + ' passes. This one is ' + t.d + ' ' + t.unit + ' off: ' + t.d + ' ÷ ' + t.T + ' = ' + (Math.round(t.d / t.T * 1000) / 1000) + '.' + end;
  }

  /* ── Cut into triangles (Jan 1) ────────────────────────────────────────
     Tap the far corners to cut a real polygon from one corner, count what the
     triangles add to, then find the one angle that is missing. The drawing has
     the angles it says. Solving an equation from angle facts (7.G.B.5); the
     polygon sum itself is usually taught in grade 8 or geometry. */
  var POLY = { 5: ['pentagon', 80, 145], 6: ['hexagon', 90, 155], 7: ['heptagon', 100, 158], 8: ['octagon', 108, 162] };
  function cuts(seed) {
    var pin = /\|([5-8])$/.exec(seed), at = nthCard(pin ? String(seed).slice(0, -2) : seed), g0 = rng(hash('cuts|' + at.base));
    var n = pin ? +pin[1] : 5 + (g0(4) + at.n) % 4, P = POLY[n], sum = (n - 2) * 180, g = rng(hash('cuts|' + seed));
    for (var i = 0; i < 3000; i++) {
      var A = [], left = sum, k;
      for (k = 0; k < n - 1; k++) { var a = P[1] + g(P[2] - P[1] + 1); A.push(a); left -= a; }
      if (left < P[1] || left > P[2]) continue;
      A.push(left);
      /* walk the sides, then close the shape with the last two lengths */
      var dir = [0], x = 0, y = 0, pts = [[0, 0]], len = [];
      for (k = 1; k < n; k++) dir.push(dir[k - 1] + (180 - A[k]) * Math.PI / 180);
      for (k = 0; k < n - 2; k++) { len.push(80 + g(45)); x += len[k] * Math.cos(dir[k]); y += len[k] * Math.sin(dir[k]); pts.push([x, y]); }
      var u = [Math.cos(dir[n - 2]), Math.sin(dir[n - 2])], v = [Math.cos(dir[n - 1]), Math.sin(dir[n - 1])];
      var det = u[0] * v[1] - u[1] * v[0]; if (Math.abs(det) < 0.05) continue;
      var l1 = (-x * v[1] + y * v[0]) / det, l2 = (-y * u[0] + x * u[1]) / det;
      if (l1 < 60 || l2 < 60 || l1 > 150 || l2 > 150) continue;
      pts.push([x + l1 * u[0], y + l1 * u[1]]);
      var xs = pts.map(function (q) { return q[0]; }), ys = pts.map(function (q) { return q[1]; });
      var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), span = Math.max(Math.max.apply(null, xs) - x0, Math.max.apply(null, ys) - y0);
      var w = (Math.max.apply(null, xs) - x0) / span * 100, h = (Math.max.apply(null, ys) - y0) / span * 100;
      /* upright on the page: screen y grows downward */
      var out = pts.map(function (q) { return [(q[0] - x0) / span * 100, h - (q[1] - y0) / span * 100]; });
      var miss = 1 + g(n - 1);
      return { n: n, name: P[0], angles: A, sum: sum, miss: miss, x: A[miss], pts: out, w: w, h: h,
        text: (n === 8 ? 'An ' : 'A ') + P[0] + '-shaped ' + ['tabletop', 'garden bed', 'window', 'floor tile', 'patio'][g(5)] + ' has ' + n + ' corners. One angle is missing.' };
    }
    return null;
  }
  function judgeCuts(stage, raw, t) { return Math.abs(limitNum(String(raw).replace(/°|degrees?/gi, '')) - (stage === 'sum' ? t.sum : t.x)) < 1e-9; }
  function cutsSlip(stage, raw, t, plain) {
    var n = limitNum(String(raw).replace(/°|degrees?/gi, '')); if (isNaN(n)) return 'Type a number.';
    if (judgeCuts(stage, raw, t)) return '';
    var known = t.sum - t.x;
    if (stage === 'sum') {
      if (n === t.n * 180) return 'That gives every corner its own triangle. Count the triangles you cut.';
      if (n === 360) return '360° is what the turns OUTSIDE add up to. Count the triangles inside.';
      if (n === (t.n - 1) * 180) return 'One triangle too many. Count the pieces you can see.';
      return 'Not yet. Each triangle you cut has angles that add to 180°.';
    }
    if (n === known) return 'That is what the other angles add to. The question asks for the one that is left.';
    if (n === t.n * 180 - known) return plain ? 'Check what all the angles of this shape add to.' : 'Check the total first: it is ' + t.sum + '°, not ' + t.n * 180 + '°.';
    return plain ? 'Not yet. All the angles of this shape have to fit together.' : 'Not yet. All ' + t.n + ' angles add to ' + t.sum + '°. Take away the ones you know.';
  }
  function whyCuts(t, plain) {
    var known = t.angles.filter(function (a, i) { return i !== t.miss; });
    if (plain) return 'The angles of this ' + t.name + ' add to ' + t.sum + '°. The ones shown add to ' + (t.sum - t.x) + '°, so x = ' + t.x + '°.';
    return 'Cuts from one corner make ' + (t.n - 2) + ' triangles, so the ' + t.name + ' has ' + (t.n - 2) + ' × 180 = ' + t.sum + '°. The others add to ' + known.join(' + ') + ' = ' + (t.sum - t.x) + '°, so x = ' + t.sum + ' − ' + (t.sum - t.x) + ' = ' + t.x + '°.';
  }

  /* The Nth special card of a day carries "|bN": two on one day must not ask
     for the same thing. */
  function nthCard(seed) { var m = /\|b(\d)$/.exec(seed); return m ? { base: String(seed).replace(/\|b\d$/, ''), n: Number(m[1]) } : { base: String(seed), n: 0 }; }
  function rng(h) { var rs = h * 2654435761 % 4294967296 || 1; return function (k) { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return (rs >>> 8) % k; }; }
  function bar(seed) {
    var at = nthCard(seed), g0 = rng(hash('bar|' + at.base)), ask = ['part', 'whole', 'percent'][(g0(3) + at.n) % 3], c = BARS[(g0(BARS.length) + at.n * 3) % BARS.length];
    var g = rng(hash('bar|' + seed));
    for (var i = 0; i < 400; i++) {
      var W = c.W[g(c.W.length)], p = 5 * (1 + g(17)), p2 = 5 * (2 + g(18)), A = W * p / 100, A2 = W * p2 / 100;
      if (p2 < p + 10 || p === 50 || A !== Math.round(A) || A2 !== Math.round(A2)) continue;
      var given = ask === 'part' ? [p, W] : ask === 'percent' ? [A, W] : [A, p];
      var ans = ask === 'part' ? A : ask === 'percent' ? p : W, pct2 = ask !== 'part', ans2 = pct2 ? A2 : p2, given2 = pct2 ? p2 : A2;
      /* every number on the card is a different number, and no named slip is
         the answer to either question */
      var all = [p, A, W, p2, A2]; if (new Set(all).size !== 5) continue;
      if (all.indexOf(W - A) > -1 || all.indexOf(100 - p) > -1 || all.indexOf(W - A2) > -1 || all.indexOf(100 - p2) > -1) continue;
      if (given.indexOf(ans) > -1 || given2 === ans2) continue;
      return { id: c.id, unit: c.u, pre: c.pre || '', ask: ask, p: p, A: A, W: W, p2: p2, A2: A2, answer: ans, answer2: ans2, pct2: pct2,
        text: ask === 'part' ? c.part(p, W) : ask === 'percent' ? c.percent(A, W) : c.whole(A, p), later: c.later(given2, pct2) };
    }
    return null;
  }
  function barAmt(t, n) { return t.pre ? t.pre + commas4(n) : commas4(n) + ' ' + t.unit; }
  function barSlots(t) { return { p: t.ask === 'percent' ? '?' : 'P', a: t.ask === 'part' ? '?' : 'A', w: t.ask === 'whole' ? '?' : 'W' }; }
  function judgeBar(stage, raw, t) { return Math.abs(typedNumber(raw) - (stage === 2 ? t.answer2 : t.answer)) < 1e-9; }
  /* What the number they typed IS, never how to get the right one. */
  function barSlip(stage, raw, t) {
    var n = typedNumber(raw), same = function (v) { return Math.abs(n - v) < 1e-6; };
    if (isNaN(n) || judgeBar(stage, raw, t)) return '';
    var kind = stage === 2 ? (t.pct2 ? 'part' : 'percent') : t.ask, p = stage === 2 ? t.p2 : t.p, A = stage === 2 ? t.A2 : t.A;
    if (kind === 'part') return same(p) ? 'pct' : same(t.W - A) ? 'rest' : n > t.W ? 'over' : stage === 2 && same(t.A) ? 'old' : '';
    if (kind === 'percent') return same(A) ? 'amount' : same(A / t.W) ? 'dec' : same(100 - p) ? 'rest' : same(t.W - A) ? 'left' : n > 100 ? 'over' : stage === 2 && same(t.p) ? 'old' : '';
    return n <= t.A ? 'small' : '';
  }
  function whyBar(t) {
    return barAmt(t, t.W) + ' is the whole, the 100% end of the bar. ' + barAmt(t, t.A) + ' is the part, and it is ' + t.p + '% of the whole. Later, ' + barAmt(t, t.A2) + ' is ' + t.p2 + '% of the same whole.';
  }

  /* ── Stand at the angle (Dec 26) ───────────────────────────────────────
     Right-triangle trigonometry on real things. V is the upright side, G the
     ground, S the slope; the marked angle is at the ground or at the top, so
     the same side changes its name. Name two sides, pick the equation that is
     true, type the length. The three values are printed, so no calculator is
     needed, and all three so that they give nothing away. The ratio equation is
     one way of working, so a teacher's own method switches it off.
     CCSS HSG.SRT.C.6, C.8. */
  var TRIG = [
    { id: 'ladder', at: 'ground', known: 'S', ask: 'V', d: [58, 74], n: [3, 9], text: 'A ladder N m long leans on a wall. It makes a D° angle with the ground. How far up the wall does it reach?', x: 'height up the wall' },
    { id: 'ladder', at: 'ground', known: 'S', ask: 'G', d: [58, 74], n: [4, 9], text: 'A ladder N m long leans on a wall. It makes a D° angle with the ground. How far is its foot from the wall?', x: 'distance from the wall' },
    { id: 'ladder', at: 'top', known: 'S', ask: 'G', d: [16, 32], n: [4, 9], text: 'A ladder N m long leans on a wall. The angle between the ladder and the wall is D°. How far is its foot from the wall?', x: 'distance from the wall' },
    { id: 'tree', at: 'ground', known: 'G', ask: 'V', d: [26, 58], n: [8, 30], text: 'You lie on flat ground N m from a tree. You look up at D° to see its top. How tall is the tree?', x: 'height of the tree' },
    { id: 'kite', at: 'ground', known: 'S', ask: 'V', d: [30, 62], n: [20, 60], text: 'A kite is on a straight string N m long, pegged to the ground. The string makes a D° angle with the ground. How high is the kite?', x: 'height of the kite' },
    { id: 'kite', at: 'ground', known: 'V', ask: 'S', d: [30, 62], n: [12, 40], text: 'A kite is N m above the ground. Its straight string is pegged down and makes a D° angle with the ground. How long is the string?', x: 'length of the string' },
    { id: 'mast', at: 'ground', known: 'V', ask: 'S', d: [38, 64], n: [6, 20], text: 'A wire runs straight from the top of a mast N m tall to the ground. It makes a D° angle with the ground. How long is the wire?', x: 'length of the wire' },
    { id: 'mast', at: 'top', known: 'V', ask: 'G', d: [26, 52], n: [6, 20], text: 'A wire runs straight from the top of a mast N m tall to the ground. The angle between the wire and the mast is D°. How far from the mast does it meet the ground?', x: 'distance from the mast' },
    { id: 'zip', at: 'top', known: 'V', ask: 'S', d: [50, 66], n: [8, 20], text: 'A straight zip line starts at the top of a tower N m tall. The angle between the line and the tower is D°. How long is the zip line?', x: 'length of the zip line' },
    { id: 'zip', at: 'top', known: 'S', ask: 'V', d: [50, 66], n: [20, 50], text: 'A straight zip line N m long starts at the top of a tower. The angle between the line and the tower is D°. How tall is the tower?', x: 'height of the tower' },
    { id: 'ramp', at: 'ground', known: 'S', ask: 'V', d: [20, 34], n: [3, 9], text: 'A skate ramp has a slope N m long that makes a D° angle with the ground. How high is the top of the ramp?', x: 'height of the ramp' },
    { id: 'ramp', at: 'ground', known: 'V', ask: 'G', d: [22, 36], n: [2, 5], text: 'A skate ramp is N m high. Its slope makes a D° angle with the ground. How far does the ramp stretch along the ground?', x: 'length along the ground' },
    { id: 'cliff', at: 'ground', known: 'G', ask: 'V', d: [24, 56], n: [30, 90], text: 'A boat is N m from the foot of a cliff. From the boat, the angle up to the top of the cliff is D°. How high is the cliff?', x: 'height of the cliff' }
  ];
  var FNS = { sin: ['opp', 'hyp'], cos: ['adj', 'hyp'], tan: ['opp', 'adj'] }, ROLE = { opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse' };
  function trigRole(side, at) { return side === 'S' ? 'hyp' : (side === 'V') === (at === 'ground') ? 'opp' : 'adj'; }
  function trigVal(fn, deg) { return Math.round(Math[fn](deg * Math.PI / 180) * 1000) / 1000; }
  function trig(seed) {
    var at = nthCard(seed), g0 = rng(hash('trig|' + at.base)), c = TRIG[(g0(TRIG.length) + at.n * 5) % TRIG.length], g = rng(hash('trig|' + seed));
    for (var i = 0; i < 400; i++) {
      var deg = c.d[0] + g(c.d[1] - c.d[0] + 1), n = c.n[0] + g(c.n[1] - c.n[0] + 1), role = { V: trigRole('V', c.at), G: trigRole('G', c.at), S: 'hyp' };
      var a = role[c.known], b = role[c.ask], fn = Object.keys(FNS).filter(function (f) { return FNS[f].indexOf(a) > -1 && FNS[f].indexOf(b) > -1; })[0];
      var den = FNS[fn][1] === b, v = Math[fn](deg * Math.PI / 180), exact = den ? n / v : n * v;
      if (Math.abs(deg - 45) < 5) continue;
      var ways = [];
      Object.keys(FNS).forEach(function (f) { [0, 1].forEach(function (up) { if (f !== fn || !!up !== den) ways.push(up ? n / trigVal(f, deg) : n * trigVal(f, deg)); }); });
      if (ways.some(function (w) { return Math.abs(w - exact) < .35 + exact * .01; })) continue;
      if (Math.abs(Math.round(exact) - exact) < .12) continue;  /* rounding to a whole number must be a visible slip */
      if (Math.abs(exact - deg) < 1 || Math.abs(exact - n) < .35) continue;
      return { id: c.id, at: c.at, known: c.known, ask: c.ask, deg: deg, n: n, unit: 'm', x: c.x, role: role, fn: fn, den: den, exact: exact, answer: Math.round(exact * 10) / 10,
        vals: { sin: trigVal('sin', deg), cos: trigVal('cos', deg), tan: trigVal('tan', deg) }, mirror: hash('m|' + seed) % 2 === 1, ord: g(1000),
        text: c.text.replace('N', n).replace('D', deg) };
    }
    return null;
  }
  /* The printed values and a calculator both count, to the nearest tenth. */
  function judgeTrig(raw, t) {
    var n = typedNumber(raw), byTable = t.den ? t.n / t.vals[t.fn] : t.n * t.vals[t.fn];
    return Math.abs(n - t.exact) < .0601 || Math.abs(n - byTable) < .0601;
  }
  function trigOpts(t) {
    var top = t.den ? t.n : 'x', bot = t.den ? 'x' : t.n, o = [{ id: 'ok', fn: t.fn, top: top, bot: bot }, { id: 'flip', fn: t.fn, top: bot, bot: top }];
    Object.keys(FNS).forEach(function (f) { if (f !== t.fn) o.push({ id: 'fn', fn: f, top: top, bot: bot }); });
    return o.map(function (x, i) { return { x: x, k: hash(t.ord + '#' + i * 7919 + x.fn + x.top) }; }).sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.x; });
  }
  function trigSlip(raw, t) {
    var n = typedNumber(raw), v = t.vals;
    if (isNaN(n) || judgeTrig(raw, t)) return '';
    if (n === Math.round(t.exact)) return 'round';
    if (Math.abs(n - (t.den ? t.n * v[t.fn] : t.n / v[t.fn])) < .0601) return 'op';
    for (var f in v) if (f !== t.fn && (Math.abs(n - t.n * v[f]) < .0601 || Math.abs(n - t.n / v[f]) < .0601)) return 'fn';
    return Math.abs(n - t.exact) < .3 ? 'near' : '';
  }
  function whyTrig(t) {
    var T = FNS[t.fn], say = function (r) { return t.role[t.ask] === r ? 'x' : String(t.n); };
    return 'From the ' + t.deg + '° angle, the ' + t.n + ' m side is the ' + ROLE[t.role[t.known]] + ' and x is the ' + ROLE[t.role[t.ask]] + '. ' + { sin: 'Sine', cos: 'Cosine', tan: 'Tangent' }[t.fn] + ' is ' + ROLE[T[0]] + ' over ' + ROLE[T[1]] + ', so ' +
      t.fn + ' ' + t.deg + '° = ' + say(T[0]) + '/' + say(T[1]) + '. That gives x = ' + t.n + (t.den ? ' ÷ ' : ' × ') + t.vals[t.fn] + ' = ' + t.answer + ' m, to the nearest tenth.';
  }

  /* ── Square it up (Dec 27) ─────────────────────────────────────────────
     A square's side or a cube's edge from its area or volume: pick the true
     equation (4 × the side is the usual slip), then find the number on a
     line. A square that is not perfect is squeezed: the whole numbers it
     lies between, then the tenths, then the nearer end. The learner does the
     choosing; the card only multiplies what was tapped. CCSS 8.EE.A.2,
     8.NS.A.2. */
  var ROOTS = {
    sq: [
      { id: 'patio', u: 'm', say: function (A) { return 'A square patio covers ' + A + ' m². How long is one side?'; } },
      { id: 'screen', u: 'cm', say: function (A) { return 'A square screen has an area of ' + A + ' cm². How wide is it?'; } },
      { id: 'garden', u: 'm', say: function (A) { return 'A square garden has ' + A + ' m² of soil. How long is each side?'; } },
      { id: 'rug', u: 'ft', say: function (A) { return 'A square rug covers ' + A + ' square feet. How long is one edge of it?'; } }
    ],
    est: [
      { id: 'pen', u: 'm', say: function (A) { return 'A square dog pen must cover ' + A + ' m². How long is one side, to the nearest tenth?'; } },
      { id: 'table', u: 'ft', say: function (A) { return 'A square tabletop has an area of ' + A + ' square feet. How long is one side, to the nearest tenth?'; } },
      { id: 'mural', u: 'm', say: function (A) { return 'There is paint for ' + A + ' m² and the mural must be square. How long can one side be, to the nearest tenth?'; } }
    ],
    cube: [
      { id: 'box', u: 'cm', say: function (V) { return 'A cube-shaped box holds ' + V + ' cm³. How long is one edge?'; } },
      { id: 'tank', u: 'ft', say: function (V) { return 'A cube-shaped water tank holds ' + V + ' cubic feet. How long is one edge?'; } },
      { id: 'block', u: 'cm', say: function (V) { return 'A cube of ice has a volume of ' + V + ' cm³. How long is one edge?'; } }
    ]
  };
  function root(seed) {
    var fixed = /\|(sq|est|cube)$/.exec(seed), at = nthCard(seed), g0 = rng(hash('root|' + at.base)), g = rng(hash('root|' + seed));
    var v = fixed ? fixed[1] : ['sq', 'est', 'cube'][(g0(3) + at.n) % 3], c = ROOTS[v][g(ROOTS[v].length)], A, x, i;
    /* never 4 (4 × 4 = 16 = 4²) and never an edge of 6 (6 × 6² = 6³): there a wrong
       equation leads to the right length */
    if (v === 'sq') { x = 5 + g(11); A = x * x; }
    else if (v === 'cube') { x = [2, 3, 4, 5, 7, 8, 9, 10][g(8)]; A = x * x * x; }
    else {
      /* never a whole tenth, and the nearer end must also give the nearer square */
      for (i = 0; i < 400; i++) {
        A = 11 + ((g(120) + i) % 120);
        var r = Math.sqrt(A), lo = Math.floor(r * 10) / 10, hi = (Math.floor(r * 10) + 1) / 10;
        if (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9) continue;
        if ((A - lo * lo < hi * hi - A) === (r - lo < hi - r)) break;
      }
      x = Math.sqrt(A);
    }
    var answer = v === 'est' ? Math.round(x * 10) / 10 : x, whole = Math.floor(x);
    var start = Math.max(1, whole - g(v === 'est' ? 6 : 7)), ticks = [];
    for (i = 0; i < 8; i++) ticks.push(start + i);
    var letter = v === 'cube' ? 'e' : 's';
    var list = v === 'cube' ? [['ok', 'e³ = ' + A], ['per', '3 × e = ' + A], ['face', '6 × e² = ' + A]]
      : [['ok', 's² = ' + A], ['per', '4 × s = ' + A], ['two', '2 × s = ' + A]];
    var opts = list.map(function (o, j) { return { id: o[0], txt: o[1], k: hash(seed + '#' + j) }; }).sort(function (a, b) { return a.k - b.k; });
    return { v: v, id: c.id, A: A, unit: c.u, letter: letter, answer: answer, text: c.say(A), opts: opts, ticks: ticks,
      gap: whole, tenth: Math.floor(x * 10 - whole * 10) };
  }
  function rootPow(n, v) { return Math.round(Math.pow(n, v === 'cube' ? 3 : 2) * 100) / 100; }
  function rootShow(n, v) { return (v === 'cube' ? n + ' × ' + n + ' × ' + n : n + ' × ' + n) + ' = ' + rootPow(n, v); }
  function whyRoot(t) {
    if (t.v === 'cube') return 'A cube\'s volume is edge × edge × edge, so e³ = ' + t.A + '. ' + rootShow(t.answer, t.v) + ', so e = ' + t.answer + ' ' + t.unit + '.';
    if (t.v === 'sq') return 'A square\'s area is side × side, so s² = ' + t.A + '. ' + rootShow(t.answer, t.v) + ', so s = ' + t.answer + ' ' + t.unit + '.';
    var a = (t.gap * 10 + t.tenth) / 10, b = (t.gap * 10 + t.tenth + 1) / 10;
    return 's² = ' + t.A + ', and no whole number fits: ' + t.gap + '² = ' + rootPow(t.gap, 'sq') + ' and ' + (t.gap + 1) + '² = ' + rootPow(t.gap + 1, 'sq') + '. In tenths, ' + a + '² = ' + rootPow(a, 'sq') + ' and ' + b + '² = ' + rootPow(b, 'sq') + '. ' + t.answer + '² is nearer, so s is about ' + t.answer + ' ' + t.unit + '.';
  }

  /* ── Make them match (Dec 27) ──────────────────────────────────────────
     Least common multiple: buy packs, row by row, until the two counts are
     level for the first time. Greatest common factor: try a number of equal
     bags, keep the biggest that leaves nothing over, then write what went in
     each as a(b + c). The story decides which; no card says "LCM" first.
     CCSS 6.NS.B.4. */
  var PACKS = [
    { id: 'dogs', A: 'hot dogs', B: 'buns', one: 'pack', price: true, say: function (a, b) { return 'Hot dogs come in packs of ' + a + ' and buns in packs of ' + b + '. You want one bun for every hot dog, none left over, buying as few as you can.'; } },
    { id: 'juice', A: 'juice boxes', B: 'snack bars', one: 'pack', price: true, say: function (a, b) { return 'Juice boxes come ' + a + ' to a pack and snack bars ' + b + ' to a pack. Each child gets one of each, none left over, with as few packs as you can.'; } },
    { id: 'plates', A: 'plates', B: 'cups', one: 'pack', price: true, say: function (a, b) { return 'Plates are sold in packs of ' + a + ' and cups in packs of ' + b + '. You need the same number of each, buying as few as you can.'; } },
    { id: 'pencils', A: 'pencils', B: 'erasers', one: 'pack', price: true, say: function (a, b) { return 'Pencils come in packs of ' + a + ' and erasers in packs of ' + b + '. Every pencil needs one eraser, none left over, with as few packs as you can.'; } },
    { id: 'bus', A: 'Bus A', B: 'Bus B', one: 'trip', price: false, say: function (a, b) { return 'Bus A comes back every ' + a + ' minutes and Bus B every ' + b + ' minutes. Both leave the station now.'; } },
    { id: 'lights', A: 'the red light', B: 'the blue light', one: 'flash', price: false, say: function (a, b) { return 'A red light flashes every ' + a + ' seconds and a blue light every ' + b + ' seconds. They just flashed together.'; } }
  ];
  var BAGS = [
    { id: 'lunch', A: 'apples', B: 'granola bars', what: 'bags', say: function (a, b) { return 'A coach packs ' + a + ' apples and ' + b + ' granola bars into bags that are all the same, with nothing left over. What is the most bags?'; } },
    { id: 'flowers', A: 'roses', B: 'daisies', what: 'bunches', say: function (a, b) { return 'A florist has ' + a + ' roses and ' + b + ' daisies. Every bunch is the same and every flower is used. What is the most bunches?'; } },
    { id: 'kits', A: 'markers', B: 'glue sticks', what: 'kits', say: function (a, b) { return 'A teacher splits ' + a + ' markers and ' + b + ' glue sticks into matching art kits with none left over. What is the most kits?'; } },
    { id: 'teams', A: 'sixth graders', B: 'seventh graders', what: 'teams', say: function (a, b) { return 'A field day has ' + a + ' sixth graders and ' + b + ' seventh graders. Every team has the same mix and everyone plays. What is the most teams?'; } }
  ];
  var LCM_PAIRS = [[4, 6], [6, 8], [8, 10], [6, 10], [8, 12], [9, 12], [10, 12], [6, 9], [4, 10], [5, 8], [6, 7]];
  function packs(seed) {
    var fixed = /\|(lcm|gcf)$/.exec(seed), at = nthCard(seed), g0 = rng(hash('packs|' + at.base)), g = rng(hash('packs|' + seed));
    var v = fixed ? fixed[1] : ['lcm', 'gcf'][(g0(2) + at.n) % 2];
    if (v === 'lcm') {
      var c = PACKS[g(PACKS.length)], p = LCM_PAIRS[g(LCM_PAIRS.length)].slice();
      if (g(2)) p.reverse();
      var a = p[0], b = p[1], l = a * b / gcd(a, b), pa = 0, pb = 0, answer, ask;
      if (c.price) {
        pa = 2 + g(4); pb = 2 + g(4);
        answer = l / a * pa + l / b * pb;
        ask = 'A pack of ' + c.A + ' costs $' + pa + ' and a pack of ' + c.B + ' costs $' + pb + '. What do you pay in all, in dollars?';
      } else {
        answer = l / a + l / b;
        ask = c.id === 'bus' ? 'How many trips does each bus make before they are next back together? Add the two.' : 'How many times does each light flash after now, up to the next time they flash together? Add the two.';
      }
      return { v: v, id: c.id, A: c.A, B: c.B, one: c.one, a: a, b: b, match: l, pa: pa, pb: pb, text: c.say(a, b), ask: ask, answer: answer };
    }
    var k = BAGS[g(BAGS.length)], M = [[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6], [3, 7], [4, 7]][g(8)].slice(), h = [4, 6, 8, 9, 12][g(5)];
    if (g(2)) M.reverse();
    return { v: v, id: k.id, A: k.A, B: k.B, what: k.what, a: h * M[0], b: h * M[1], match: h, each: M, text: k.say(h * M[0], h * M[1]), ask: 'Fill in the brackets: how many of each go in one of the ' + h + ' ' + k.what + '?', answer: h };
  }
  function bagTry(n, t) { return { per: [Math.floor(t.a / n), Math.floor(t.b / n)], left: [t.a % n, t.b % n] }; }
  function judgeBags(x, y, t) { return Number(String(x).trim()) === t.each[0] && Number(String(y).trim()) === t.each[1]; }
  function whyPacks(t) {
    if (t.v === 'gcf') return t.match + ' is the biggest number that divides both ' + t.a + ' and ' + t.b + ': ' + t.a + ' + ' + t.b + ' = ' + t.match + ' × (' + t.each[0] + ' + ' + t.each[1] + '). So there are ' + t.match + ' ' + t.what + ', each with ' + t.each[0] + ' ' + t.A + ' and ' + t.each[1] + ' ' + t.B + '.';
    var m = 'The counts first meet at ' + t.match + ': that is ' + (t.match / t.a) + ' × ' + t.a + ' and ' + (t.match / t.b) + ' × ' + t.b + '. ';
    return m + (t.pa ? 'The cost is ' + (t.match / t.a) + ' × ' + t.pa + ' + ' + (t.match / t.b) + ' × ' + t.pb + ' = ' + t.answer + ' dollars.'
      : 'That is ' + (t.match / t.a) + (t.id === 'bus' ? ' trips by ' : ' flashes by ') + t.A + ' and ' + (t.match / t.b) + ' by ' + t.B + ', ' + t.answer + ' in all.');
  }

  /* ── Leap ahead (Dec 28) ───────────────────────────────────────────────
     A pattern with its first three terms shown. The learner leaps along the
     line to a far term, in one jump or several, and says what is there; then
     picks the rule for term n; then goes backwards: which term has this many?
     CCSS HSF.BF.A.2, HSF.LE.A.2, 8.F.B.4. With a teacher's method (q.realPlain)
     the rule step is skipped and no line names a way of working: a teacher may
     teach a + d(n - 1), dn + c, or a table.
     The start is never the change or twice it: then "term 20 is twice term 10"
     and "one change for every term" would come out right. */
  var LEAPS = {
    up: [
      { id: 'seats', item: 'Row', unit: 'seats', a: [11, 14], d: [2, 5], N: [16, 14], say: function (a, d) { return 'Row 1 of a theatre has ' + a + ' seats. Every row has ' + d + ' more than the row in front of it.'; } },
      { id: 'saving', item: 'Week', pre: '$', unit: '', a: [15, 40], d: [3, 10], N: [12, 14], say: function (a, d) { return 'Kai has $' + a + ' at the end of week 1 and saves $' + d + ' more every week.'; } },
      { id: 'tiles', item: 'Figure', unit: 'tiles', a: [4, 9], d: [2, 6], N: [15, 16], say: function (a, d) { return 'Figure 1 of a tile pattern uses ' + a + ' tiles. Each new figure uses ' + d + ' more than the last.'; } },
      { id: 'steps', item: 'Step', unit: 'cm', a: [20, 12], d: [14, 5], N: [12, 9], say: function (a, d) { return 'The top of step 1 is ' + a + ' cm off the ground. Every step after it is ' + d + ' cm higher.'; } }
    ],
    down: [
      { id: 'wall', item: 'Row', unit: 'bricks', a: [70, 40], d: [2, 2], N: [14, 8], say: function (a, d) { return 'The bottom row of a wall, row 1, has ' + a + ' bricks. Every row above has ' + d + ' fewer than the one under it.'; } },
      { id: 'card', item: 'Trip', pre: '$', unit: '', a: [70, 50], d: [2, 2], N: [12, 10], say: function (a, d) { return 'A bus card has $' + a + ' left after trip 1. Every trip after that costs $' + d + '.'; } },
      { id: 'book', item: 'Day', unit: 'pages', a: [250, 150], d: [8, 7], N: [11, 7], say: function (a, d) { return 'After day 1, Lena has ' + a + ' pages left to read. She reads ' + d + ' pages every day after that.'; } }
    ],
    geo: [
      { id: 'video', item: 'Round', unit: 'people', a: [2, 7], say: function (a, r) { return 'In round 1, ' + a + ' people share a video. Every round after that, ' + (r === 2 ? 'twice' : 'three times') + ' as many share it as the round before.'; } },
      { id: 'cells', item: 'Hour', unit: 'cells', a: [3, 7], say: function (a, r) { return 'A dish has ' + a + ' cells at hour 1. The number ' + (r === 2 ? 'doubles' : 'triples') + ' every hour.'; } },
      { id: 'quiz', item: 'Question', pre: '$', unit: '', a: [5, 8], say: function (a, r) { return 'Question 1 of a quiz show is worth $' + a + '. Each question is worth ' + (r === 2 ? 'double' : 'triple') + ' the one before.'; } }
    ]
  };
  function leapAt(t, k) { return t.v === 'geo' ? t.a * Math.pow(t.d, k - 1) : t.a + (t.v === 'down' ? -1 : 1) * t.d * (k - 1); }
  function leap(seed) {
    var fixed = /\|(up|down|geo)$/.exec(seed), at = nthCard(seed), g0 = rng(hash('leap|' + at.base)), g = rng(hash('leap|' + seed));
    var v = fixed ? fixed[1] : ['up', 'down', 'geo'][(g0(3) + at.n) % 3], c = LEAPS[v][g(LEAPS[v].length)];
    for (var i = 0; i < 400; i++) {
      var t = { v: v, id: c.id, item: c.item, pre: c.pre || '', unit: c.unit, a: c.a[0] + g(c.a[1]) };
      if (v === 'geo') { t.d = 2 + g(2); t.N = t.d === 2 ? 6 + g(2) : 5; t.R = t.N + 1 + g(t.d === 2 ? 2 : 1); }
      else {
        t.d = c.d[0] + g(c.d[1]); t.N = c.N[0] + g(c.N[1]);
        t.R = v === 'up' ? t.N + 3 + g(12) : 5 + g(t.N + 3);
        if (t.a === 2 * t.d) continue;
      }
      if (t.a === t.d || t.R === t.N) continue;
      t.far = leapAt(t, t.N); t.back = leapAt(t, t.R);
      if (t.far < 1 || t.back < 1 || t.far === t.d * t.N) continue;
      var shown = [t.a, t.d, 1, 2, 3];
      if ([t.far, t.back, t.N, t.R].some(function (x) { return shown.indexOf(x) >= 0; }) || t.far === t.R || t.back === t.N) continue;
      t.text = c.say(t.a, t.d);
      t.ask = c.item + ' ' + t.N;
      t.known = [1, 2, 3].map(function (k) { return leapAt(t, k); });
      t.opts = ['ok', 'late', v === 'up' ? 'swap' : v === 'down' ? 'grow' : 'add'].map(function (id, j) { return { id: id, txt: leapRuleText(t, id), k: hash(seed + '#' + j) }; }).sort(function (x, y) { return x.k - y.k; });
      return t;
    }
    return null;
  }
  function leapRuleText(t, id) {
    var s = t.v === 'down' ? ' − ' : ' + ';
    if (t.v === 'geo') return id === 'ok' ? t.a + ' × ' + t.d + '^(n − 1)' : id === 'late' ? t.a + ' × ' + t.d + '^(n)' : t.a + ' × ' + t.d + ' × (n − 1)';
    if (id === 'ok') return t.a + s + t.d + ' × (n − 1)';
    if (id === 'late') return t.a + s + t.d + ' × n';
    return id === 'swap' ? t.d + ' + ' + t.a + ' × (n − 1)' : t.a + ' + ' + t.d + ' × (n − 1)';
  }
  function leapRule(t, id, n) {
    var s = t.v === 'down' ? -1 : 1;
    if (t.v === 'geo') return id === 'ok' ? leapAt(t, n) : id === 'late' ? t.a * Math.pow(t.d, n) : t.a * t.d * (n - 1);
    if (id === 'ok') return leapAt(t, n);
    if (id === 'late') return t.a + s * t.d * n;
    return id === 'swap' ? t.d + t.a * (n - 1) : t.a + t.d * (n - 1);
  }
  /* The first shown term a wrong rule gets wrong. */
  function leapRuleMiss(t, id) { for (var k = 1; k <= 3; k++) if (leapRule(t, id, k) !== leapAt(t, k)) return { k: k, gives: leapRule(t, id, k), has: leapAt(t, k) }; return null; }
  function leapNum(raw) { var s = String(raw == null ? '' : raw).replace(/[$,\s]/g, '').replace(/[a-z]+$/i, ''); return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN; }
  function judgeLeap(raw, t, m) { return leapNum(raw) === leapAt(t, m); }
  function leapAmt(t, x) { return t.pre + String(x).replace(/\B(?=(\d{3})+$)/g, ',') + (t.unit ? ' ' + t.unit : ''); }
  /* What a wrong landing means, said about the pattern, never as a way to work. */
  function leapSlip(x, t, k, m) {
    var s = t.v === 'down' ? -1 : 1, from = leapAt(t, k), it = t.item.toLowerCase(), right = leapAt(t, m), gap = m - k;
    if (x === right) return '';
    var span = 'From ' + it + ' ' + k + ' to ' + it + ' ' + m + ' is ' + gap + (gap === 1 ? ' step' : ' steps');
    if (t.v === 'geo') {
      if (x === from * t.d * gap || x === from + t.d * gap) return 'Each ' + it + ' grows from the one just before it, so the steps get bigger and bigger.';
      if (x === right * t.d || x * t.d === right) return span + '. Count them again.';
      return '';
    }
    if (x === from + s * t.d * m || x === from + s * t.d * (gap + 1) || x === from + s * t.d * (gap - 1)) return span + ', not ' + (x === from + s * t.d * m ? m : x === from + s * t.d * (gap + 1) ? gap + 1 : gap - 1) + '.';
    if (x === t.d * m || x === t.d * gap) return t.item + ' ' + (x === t.d * m ? 1 : k) + ' did not start from nothing: it already has ' + leapAmt(t, x === t.d * m ? t.a : from) + '.';
    if (x === from - s * t.d * gap) return 'Look at which way it goes: ' + (s < 0 ? 'every ' + it + ' has less.' : 'every ' + it + ' has more.');
    if (x * k === from * m) return t.item + ' ' + m + ' is not ' + t.pre + from + ' again and again: only ' + t.pre + t.d + ' is ' + (s < 0 ? 'lost' : 'added') + ' each time.';
    return '';
  }
  function whyLeap(t, plain) {
    var it = t.item.toLowerCase(), end = t.item + ' ' + t.N + ' has ' + leapAmt(t, t.far) + ', and ' + it + ' ' + t.R + ' is the one with ' + leapAmt(t, t.back) + '.';
    if (t.pre) end = t.item + ' ' + t.N + ' is at ' + leapAmt(t, t.far) + ', and ' + it + ' ' + t.R + ' is the one at ' + leapAmt(t, t.back) + '.';
    var how = t.v === 'geo' ? 'every ' + it + ' after it is ' + (t.d === 2 ? 'double' : 'triple') + ' the one before' : 'every ' + it + ' after it has ' + t.pre + t.d + (t.v === 'down' ? ' less' : ' more');
    var start = t.item + ' 1 has ' + leapAmt(t, t.a) + ' and ' + how + '. ';
    if (plain) return start + end;
    var pow = t.v === 'geo' ? t.a + ' × ' + t.d + String(t.N - 1).replace(/\d/g, function (x) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(x); }) : t.a + (t.v === 'down' ? ' − ' : ' + ') + t.d + ' × ' + (t.N - 1);
    return start + 'From ' + it + ' 1 to ' + it + ' ' + t.N + ' is ' + (t.N - 1) + ' steps, so ' + pow + ' = ' + t.far + '. ' + t.item + ' ' + t.R + ' is ' + (t.R - 1) + ' steps along: that is where you reach ' + leapAmt(t, t.back) + '.';
  }

  /* ── Same-size pieces (Dec 28) ─────────────────────────────────────────
     Two fractions with different bottoms, as two bars of one whole each. Cut
     the pieces of each bar smaller until the pieces of both are the same size:
     the shaded amount never changes, only how many pieces it is. Then count
     them. Any size that matches will do, not only the biggest. The three-way
     guess comes first because the usual mistake (add the tops, add the
     bottoms) gives an answer that is obviously too small.
     CCSS 5.NF.A.1-2, 7.NS.A.1d. Off with a teacher's method: cutting is one
     way of working. */
  var CUTS = {
    add: [
      { id: 'smoothie', unit: 'cup', say: function (x, y) { return 'A smoothie takes ' + x + ' cup of milk and ' + y + ' cup of yogurt. How much is that in all?'; } },
      { id: 'walk', unit: 'mile', say: function (x, y) { return 'Mia walks ' + x + ' mile to the park, then ' + y + ' mile to the library. How far does she walk?'; } },
      { id: 'homework', unit: 'hour', say: function (x, y) { return 'Maths takes ' + x + ' hour and reading takes ' + y + ' hour. How long is that in all?'; } },
      { id: 'paint', unit: 'can', say: function (x, y) { return 'One wall uses ' + x + ' can of paint and another uses ' + y + ' can. How much paint is that?'; } }
    ],
    sub: [
      { id: 'ribbon', unit: 'yard', say: function (x, y) { return 'A ribbon is ' + x + ' yard long. You cut off ' + y + ' yard. How much is left?'; } },
      { id: 'tank', unit: 'tank', say: function (x, y) { return 'A fuel tank is ' + x + ' full. A trip uses ' + y + ' of a tank. How much is left?'; } },
      { id: 'pizza', unit: 'pizza', say: function (x, y) { return 'There is ' + x + ' of a pizza in the box. You eat ' + y + ' of a pizza. How much is left?'; } },
      { id: 'flour', unit: 'cup', say: function (x, y) { return 'You have ' + x + ' cup of flour and use ' + y + ' cup. How much is left?'; } }
    ]
  };
  var CUT_PAIRS = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [2, 7], [3, 8], [6, 8], [2, 8], [3, 6], [4, 8], [5, 10], [3, 7]];
  var CUT_MAX = 24;
  function cut(seed) {
    var fixed = /\|(add|sub)$/.exec(seed), at = nthCard(seed), g0 = rng(hash('cut|' + at.base)), g = rng(hash('cut|' + seed));
    var v = fixed ? fixed[1] : ['add', 'sub'][(g0(2) + at.n) % 2], c = CUTS[v][g(CUTS[v].length)];
    for (var i = 0; i < 600; i++) {
      var p = CUT_PAIRS[g(CUT_PAIRS.length)].slice(); if (g(2)) p.reverse();
      var b = p[0], d = p[1], a = 1 + g(b - 1), e = 1 + g(d - 1), L = b * d / gcd(b, d);
      if (gcd(a, b) !== 1 || gcd(e, d) !== 1 || L > CUT_MAX || L / b > 8 || L / d > 8) continue;
      var top = (a * L / b) + (v === 'add' ? 1 : -1) * (e * L / d);
      if (top <= 0 || top * 2 === L || top === L) continue;
      if (v === 'sub' && (a - e) * L === top * (b - d)) continue;
      return { v: v, id: c.id, unit: c.unit, A: [a, b], B: [e, d], L: L, top: top, ans: frac(top, L),
        guess: top * 2 < L ? 'low' : top < L ? 'mid' : 'high',
        guesses: [{ id: 'low', txt: 'Less than ½' }, { id: 'mid', txt: '½ to 1' }].concat(v === 'add' ? [{ id: 'high', txt: 'More than 1' }] : []),
        text: c.say(a + '/' + b, e + '/' + d) };
    }
    return null;
  }
  function cutSame(t, k, m) { return t.A[1] * k === t.B[1] * m; }
  /* raw = [top 1, top 2, answer top, answer bottom], D = the size both were cut to */
  function judgeCut(raw, t, D) {
    var n = raw.map(function (s) { s = String(s == null ? '' : s).trim(); return /^\d+$/.test(s) ? Number(s) : NaN; });
    var okAns = n[3] > 0 && n[2] * t.ans[1] === t.ans[0] * n[3];
    return [n[0] === t.A[0] * D / t.A[1], n[1] === t.B[0] * D / t.B[1], okAns, okAns];
  }
  function cutSlip(raw, t, D) {
    var n = raw.map(Number), j = judgeCut(raw, t, D);
    if ((!j[0] && n[0] === t.A[0]) || (!j[1] && n[1] === t.B[0])) return 'Every piece was cut, so the shaded part is more pieces now. Count the shaded ones on the bar.';
    if (!j[0] || !j[1]) return 'Count the shaded pieces on each bar again.';
    if (n[3] === 2 * D || (n[3] === t.A[1] + t.B[1] && n[3] !== D)) return 'Putting pieces together does not make them smaller. They are still ' + D + ' to a whole.';
    return t.v === 'add' ? 'The pieces are the same size now: how many are shaded in all?' : 'The pieces are the same size now: how many are left after you take the second lot away?';
  }
  function whyCut(t) {
    var x = t.A[0] * t.L / t.A[1], y = t.B[0] * t.L / t.B[1], same = t.ans[1] === t.L;
    return 'Pieces have to be the same size before you can count them together. ' + t.A.join('/') + ' = ' + x + '/' + t.L + ' and ' + t.B.join('/') + ' = ' + y + '/' + t.L + ', so ' + x + '/' + t.L + (t.v === 'add' ? ' + ' : ' − ') + y + '/' + t.L + ' = ' + t.top + '/' + t.L + (same ? '' : ' = ' + t.ans.join('/')) + ' ' + t.unit + (t.ans[0] > t.ans[1] ? ', which is 1 whole and ' + (t.ans[0] - t.ans[1]) + '/' + t.ans[1] + ' more' : '') + '.';
  }

  /* ── Swap it in (Dec 29) ───────────────────────────────────────────────
     Two unknown prices. One sentence says how they compare, the other is a
     total. The learner writes the comparison, taps each dearer thing to swap it
     for what it is worth, says which line that is (the brackets are the point),
     then finds one price and then the other. CCSS 8.EE.C.8b-c, HSA.REI.C.6;
     question-design 33. With a teacher's method (q.realPlain) the learner only
     finds the two numbers, and they are tried in both sentences.
     No wrong comparison or wrong line may be true for the right prices. */
  var SWAPS = [
    { id: 'lunch', hi: { a: 'A sandwich', one: 'sandwich', many: 'sandwiches', v: 's' }, lo: { a: 'a drink', one: 'drink', many: 'drinks', v: 'd' } },
    { id: 'tickets', hi: { a: 'An adult ticket', one: 'adult ticket', many: 'adult tickets', v: 'a' }, lo: { a: 'a child ticket', one: 'child ticket', many: 'child tickets', v: 'c' } },
    { id: 'desk', hi: { a: 'A notebook', one: 'notebook', many: 'notebooks', v: 'n' }, lo: { a: 'a pen', one: 'pen', many: 'pens', v: 'p' } },
    { id: 'fair', hi: { a: 'A ride', one: 'ride', many: 'rides', v: 'r' }, lo: { a: 'a game', one: 'game', many: 'games', v: 'g' } },
    { id: 'boxes', hold: true, hi: { a: 'A big box', one: 'big box', many: 'big boxes', v: 'b' }, lo: { a: 'a small box', one: 'small box', many: 'small boxes', v: 's' } }
  ];
  function swap(seed) {
    var fixed = /\|(more|less|times)$/.exec(seed), at = nthCard(seed), g0 = rng(hash('swap|' + at.base)), g = rng(hash('swap|' + seed));
    var v = fixed ? fixed[1] : ['more', 'times', 'less'][(g0(3) + at.n) % 3], c = SWAPS[/\|b\d$/.test(seed) ? (g0(SWAPS.length) + at.n) % SWAPS.length : g(SWAPS.length)];
    for (var i = 0; i < 600; i++) {
      /* P is the one the first sentence is about; it gets swapped for Q. */
      var up = function (w) { return { a: w.a.charAt(0).toUpperCase() + w.a.slice(1), one: w.one, many: w.many, v: w.v }; }, low = function (w) { return { a: w.a.charAt(0).toLowerCase() + w.a.slice(1), one: w.one, many: w.many, v: w.v }; };
      var P = up(v === 'less' ? c.lo : c.hi), Q = low(v === 'less' ? c.hi : c.lo);
      var q = 2 + g(8), k = v === 'times' ? 2 + g(2) : 2 + g(5), p = v === 'more' ? q + k : v === 'less' ? q - k : q * k;
      var m = 2 + g(2), n = 2 + g(3), T = m * p + n * q, tiles = v === 'times' ? m * k + n : m + n;
      if (p < 1 || p === q || tiles > 10 || [k, m, n, T].indexOf(p) >= 0 || [k, m, n, T].indexOf(q) >= 0 || p === 1) continue;
      var a = P.v, b = Q.v, s = v === 'less' ? ' − ' : ' + ';
      var rels = v === 'times' ? [['ok', a + ' = ' + k + b], ['rev', b + ' = ' + k + a], ['add', a + ' = ' + b + ' + ' + k]]
        : [['ok', a + ' = ' + b + s + k], ['rev', b + ' = ' + a + s + k], v === 'less' ? ['back', a + ' = ' + k + ' − ' + b] : ['mul', a + ' = ' + k + b]];
      var tail = ' + ' + n + b + ' = ' + T, ins = v === 'times' ? k + b : b + s + k;
      var lines = v === 'times' ? [['ok', m + '(' + ins + ')' + tail], ['nob', m + b + ' + ' + k + tail], ['once', ins + tail]]
        : [['ok', m + '(' + ins + ')' + tail], ['nob', m + b + s + k + tail], ['once', ins + tail]];
      /* what a wrong line would make q */
      var per = v === 'times' ? { nob: (T - k) / (m + n), once: T / (k + n) } : { nob: (T - (v === 'less' ? -k : k)) / (m + n), once: (T - (v === 'less' ? -k : k)) / (1 + n) };
      if (per.nob === q || per.once === q || (v === 'more' && k * q === p) || (v === 'times' && q + k === p) || (v === 'less' && k - q === p)) continue;
      var shuf = function (l, tag) { return l.map(function (o, j) { return { id: o[0], txt: o[1], k: hash(seed + tag + j) }; }).sort(function (x, y) { return x.k - y.k; }); };
      var pre = c.hold ? '' : '$', verb = c.hold ? 'holds' : 'costs';
      var first = v === 'times' ? P.a + ' ' + verb + ' ' + (k === 2 ? 'twice as ' : k + ' times as ') + (c.hold ? 'many books' : 'much') + ' as ' + Q.a + '.'
        : P.a + ' ' + verb + ' ' + pre + k + (c.hold ? (v === 'less' ? ' fewer books' : ' more books') : v === 'less' ? ' less' : ' more') + ' than ' + Q.a + '.';
      var second = m + ' ' + P.many + ' and ' + n + ' ' + Q.many + (c.hold ? ' hold ' : ' cost ') + pre + T + (c.hold ? ' books' : '') + '.';
      return { v: v, id: c.id, P: P, Q: Q, k: k, m: m, n: n, T: T, p: p, q: q, tiles: tiles, pre: pre, unit: c.hold ? ' books' : '', verb: verb,
        first: first, second: second, text: first + ' ' + second + (c.hold ? ' How many does each box hold?' : ' What does each one cost?'),
        eq: m + a + tail, ins: ins, rels: shuf(rels, '#r'), lines: shuf(lines, '#l'),
        each: v === 'times' ? { q: k, d: 0 } : { q: 1, d: v === 'less' ? -k : k },
        sum: { q: v === 'times' ? m * k + n : m + n, d: v === 'times' ? 0 : (v === 'less' ? -1 : 1) * m * k } };
    }
    return null;
  }
  function judgeSwap(raw, want) { var s = String(raw == null ? '' : raw).replace(/[$,\s]/g, '').replace(/books?$/i, ''); return /^\d+(\.0+)?$/.test(s) && Number(s) === want; }
  function swapAmt(t, x) { return t.pre + x + t.unit; }
  /* The tidy line: every swapped thing counted with the others. */
  function swapTidy(t) { return t.sum.q + t.Q.v + (t.sum.d ? (t.sum.d < 0 ? ' − ' : ' + ') + Math.abs(t.sum.d) : '') + ' = ' + t.T; }
  /* A wrong comparison, tried on a price nobody asked about. */
  function swapRelMiss(t, id) {
    var q0 = 12, right = t.v === 'times' ? q0 * t.k : q0 + t.each.d;
    var got = t.v === 'times' ? (id === 'rev' ? q0 / t.k : q0 + t.k) : id === 'rev' ? q0 - t.each.d : id === 'mul' ? q0 * t.k : t.k - q0;
    return 'Say ' + t.Q.a + (t.pre ? ' is ' : ' holds ') + t.pre + q0 + '. Then ' + t.P.a.charAt(0).toLowerCase() + t.P.a.slice(1) + (t.pre ? ' is ' : ' holds ') + t.pre + right + ', but yours makes it ' + (got < 0 ? '−' : '') + t.pre + Math.abs(got) + '.';
  }
  function swapSlip(stage, raw, t) {
    var x = leapNum(raw), Qs = t.sum.q + ' ' + t.Q.many;
    if (stage === 'q') {
      if (x === t.q) return '';
      if (x === t.p) return 'That is the ' + t.P.one + '. Which one is ' + t.Q.v + '?';
      if (t.sum.d && x === t.T - t.sum.d) return 'That is all ' + Qs + ' together. You want one.';
      if (x === t.T / (t.m + t.n)) return 'That shares ' + swapAmt(t, t.T) + ' out as if both kinds were the same.';
      return 'Look at the tiles: ' + Qs + (t.sum.d ? (t.sum.d < 0 ? ', with ' + swapAmt(t, -t.sum.d) + ' off,' : ' and ' + swapAmt(t, t.sum.d)) : '') + ' come to ' + swapAmt(t, t.T) + '.';
    }
    if (x === t.p) return '';
    return x === t.q ? 'That is the ' + t.Q.one + ' again. Now the ' + t.P.one + ': read the first sentence.' : 'Read the first sentence again: ' + t.first;
  }
  /* The plain card: two numbers tried in both sentences, in the learner's own words. */
  function swapTry(p, q, t) {
    var a = p === (t.v === 'times' ? q * t.k : q + t.each.d), tot = t.m * p + t.n * q;
    if (a && tot === t.T) return '';
    if (p === t.q && q === t.p) return 'Right numbers, wrong way round. Which one ' + (t.pre ? 'costs' : 'holds') + ' more?';
    if (a) return 'The first sentence is true. But ' + t.m + ' ' + t.P.many + ' and ' + t.n + ' ' + t.Q.many + ' would come to ' + swapAmt(t, Math.round(tot * 100) / 100) + ', not ' + swapAmt(t, t.T) + '.';
    return tot === t.T ? 'The total is right. But read the first sentence again: ' + t.first : 'Neither sentence is true with those. Start with the first one: ' + t.first;
  }
  function whySwap(t, plain) {
    var check = t.m + ' × ' + t.p + ' + ' + t.n + ' × ' + t.q + ' = ' + t.T;
    if (plain) return t.P.a + ' ' + t.verb + ' ' + swapAmt(t, t.p) + ' and ' + t.Q.a + ' ' + t.verb + ' ' + swapAmt(t, t.q) + '. Both sentences are true: ' + t.first + ' And ' + check + '.';
    return 'The first sentence says ' + t.P.v + ' = ' + t.ins + ', so ' + t.ins + ' can stand in for every ' + t.P.v + ': ' + t.lines.filter(function (o) { return o.id === 'ok'; })[0].txt + '. That is ' + swapTidy(t) + ', so ' + t.Q.v + ' = ' + t.q + ' and ' + t.P.v + ' = ' + t.p + '. Check: ' + check + '.';
  }

  /* ── Part of a part (Dec 29) ───────────────────────────────────────────
     A fraction of what is already only a fraction. The shaded part is cut into
     rows and some are taken; then the cuts run on across the whole, so the
     bottom number counts pieces of the WHOLE. CCSS 5.NF.B.4-6 (4b's picture),
     behind 7.NS.A.2. About a third share a bottom number, because keeping it
     (3/5 × 2/5 = 6/5) is the usual mistake; question-design 33. Plain with a
     teacher's method: the guess and the answer, no cutting. */
  var PARTS = [
    { id: 'pan', whole: 'pan', had: 'left', say: function (x, y) { return 'There is ' + y + ' of a pan of brownies left. You eat ' + x + ' of what is left. How much of the whole pan do you eat?'; }, act: 'you eat' },
    { id: 'bed', whole: 'garden bed', had: 'vegetables', say: function (x, y) { return 'Vegetables fill ' + y + ' of a garden bed. Beans take up ' + x + ' of the vegetable part. How much of the whole bed is beans?'; }, act: 'that are beans' },
    { id: 'wall', whole: 'wall', had: 'painted', say: function (x, y) { return 'A class has painted ' + y + ' of a wall. ' + x + ' of the painted part is blue. How much of the whole wall is blue?'; }, act: 'that are blue' },
    { id: 'park', whole: 'park', had: 'grass', say: function (x, y) { return 'Grass covers ' + y + ' of a park. A football pitch takes up ' + x + ' of the grass. How much of the whole park is the pitch?'; }, act: 'the pitch takes' },
    { id: 'poster', whole: 'poster', had: 'photos', say: function (x, y) { return 'Photos cover ' + y + ' of a poster. ' + x + ' of the photo part is black and white. How much of the whole poster is that?'; }, act: 'in black and white' }
  ];
  var PART_ROWS = 6;
  function part(seed) {
    var at = nthCard(seed), g0 = rng(hash('part|' + at.base)), g = rng(hash('part|' + seed)), same = /\|b\d$/.test(seed) ? (g0(2) + at.n) % 2 === 0 : g(3) === 0, c = PARTS[/\|b\d$/.test(seed) ? (g0(PARTS.length) + at.n) % PARTS.length : g(PARTS.length)];
    for (var i = 0; i < 600; i++) {
      var b = same ? 3 + g(3) : 2 + g(4), d = same ? b : 2 + g(5), a = 1 + g(b - 1), e = 1 + g(d - 1);
      if ((b === d) !== same || gcd(a, b) !== 1 || gcd(e, d) !== 1 || (a === e && b === d) || e * b === b * d) continue;
      var ans = frac(a * e, b * d);
      /* no usual slip may come out right, and the answer is not in the story */
      if ((a + e) * b * d === a * e * (b + d) || (ans[0] === a && ans[1] === b) || (ans[0] === e && ans[1] === d)) continue;
      return { id: c.id, whole: c.whole, had: c.had, act: c.act, A: [a, b], B: [e, d], ans: ans, text: c.say(a + '/' + b, e + '/' + d) };
    }
    return null;
  }
  function judgePart(n, d, t) { n = String(n).trim(); d = String(d).trim(); return /^\d+$/.test(n) && /^\d+$/.test(d) && Number(d) > 0 && Number(n) * t.ans[1] === t.ans[0] * Number(d); }
  /* rows = [taken, cut into]: the learner may have cut thirds into sixths. */
  function partSlip(n, d, t, plain, rows) {
    if (judgePart(n, d, t)) return '';
    n = Number(n); d = Number(d); rows = rows || t.A;
    var a = t.A[0], b = t.A[1], c = t.B[0], e = t.B[1], B = c + '/' + e, over = n * e >= c * d;
    if ((n === a * c && d === b * c) || (n === rows[0] * c && d === rows[1] * c)) return plain ? 'That is ' + t.A.join('/') + ' again, a share of the ' + t.had + ' part only. How much of the WHOLE ' + t.whole + ' is it?' : 'That counts only the pieces in the ' + t.had + ' part. How many are there in the whole ' + t.whole + '?';
    if (n === a + c && d === b + e) return 'That adds the two. This is a part OF ' + B + ', so it is less than ' + B + '.';
    if (over) return 'It has to be less than the ' + B + ' there was. ' + (plain ? 'Try again.' : 'The pieces are smaller now: how many of them make the whole ' + t.whole + '?');
    return plain ? 'Not that one. Picture the whole ' + t.whole + ' and the ' + B + ' of it first.' : 'Count again: the pieces you took on top, and every piece in the whole ' + t.whole + ' underneath.';
  }
  function whyPart(t, plain) {
    var a = t.A[0], b = t.A[1], c = t.B[0], d = t.B[1], ans = t.ans.join('/');
    if (plain) return t.A.join('/') + ' of ' + t.B.join('/') + ' is ' + ans + ' of the whole ' + t.whole + '. It is less than ' + t.B.join('/') + ', because it is only a part of it.';
    return 'Cut the ' + t.whole + ' ' + d + ' ways one way and ' + b + ' ways the other: ' + b + ' × ' + d + ' = ' + b * d + ' equal pieces. The part you want is ' + a + ' × ' + c + ' = ' + a * c + ' of them. So ' + t.A.join('/') + ' × ' + t.B.join('/') + ' = ' + a * c + '/' + b * d + (t.ans[1] === b * d ? '' : ' = ' + ans) + '.';
  }

  /* ── Find the height (Dec 30) ──────────────────────────────────────────
     A triangle, a parallelogram or a trapezoid with more lengths marked than
     the area needs. Tap the ones it needs (the slanted side is the trap), type
     the area, then work backwards from a new area to the height. CCSS 6.G.A.1;
     question-design 34. The height is sometimes outside the shape. No route is
     shown, so it stays with a teacher's method (q.realPlain only changes the
     words). No usual slip may give the right number. */
  var LEAN = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
  var AREAS = {
    tri: [
      { id: 'sail', unit: 'm', what: 'cloth', say: 'A sail is a triangle. How much cloth is it, in square metres?', next: 'sail', last: 'How tall is it, straight up from its base?' },
      { id: 'gable', unit: 'ft', what: 'siding', say: 'The end of a roof is a triangle that needs new siding. How many square feet is it?', next: 'roof end', last: 'How high is it, straight up from its base?' },
      { id: 'flag', unit: 'in', what: 'felt', say: 'A team flag is a triangle cut from felt. How many square inches of felt is it?', next: 'flag', last: 'How far is its tip from the base, straight across?' }],
    para: [
      { id: 'bed', unit: 'ft', what: 'soil', say: 'A slanted flower bed is a parallelogram. How many square feet does it cover?', next: 'flower bed', last: 'How far is that base from the side across from it, measured straight?' },
      { id: 'bay', unit: 'm', what: 'paint', say: 'A slanted parking bay is a parallelogram. How many square metres is it?', next: 'parking bay', last: 'How far is that base from the side across from it, measured straight?' },
      { id: 'tile', unit: 'cm', what: 'glaze', say: 'A wall tile is a parallelogram. How many square centimetres of glaze cover its face?', next: 'tile', last: 'How tall is it, straight up from its base?' }],
    trap: [
      { id: 'lawn', unit: 'm', what: 'grass', say: 'A lawn is a trapezoid. How many square metres of grass is it?', next: 'lawn', last: 'How far apart are those two sides, measured straight across?' },
      { id: 'deck', unit: 'ft', what: 'boards', say: 'A deck is a trapezoid. How many square feet of boards cover it?', next: 'deck', last: 'How far apart are those two sides, measured straight across?' },
      { id: 'sign', unit: 'cm', what: 'card', say: 'A sign is a trapezoid cut from card. How many square centimetres of card is it?', next: 'sign', last: 'How tall is it, straight up between those two sides?' }]
  };
  function sq(unit) { return unit + '²'; }
  function area(seed) {
    var fixed = /\|(tri|para|trap)$/.exec(seed), at = nthCard(String(seed).replace(/\|(tri|para|trap)$/, '')), g0 = rng(hash('area|' + at.base)), g = rng(hash('area|' + seed));
    var shape = fixed ? fixed[1] : ['tri', 'trap', 'para'][(g0(3) + at.n) % 3], c = AREAS[shape][(g0(3) + at.n) % 3];
    for (var i = 0; i < 600; i++) {
      var L = LEAN[g(LEAN.length)], off = L[0], h = L[1], s = L[2], b = off + (shape === 'tri' ? 5 : 2) + g(9), top = 0, out = shape !== 'trap' && c.id !== 'gable' && g(10) < 3;
      if (shape === 'trap') { b = off + 6 + g(9); top = 3 + g(Math.max(1, b - off - 4)); if (off + top >= b) continue; }
      /* room for the slanted edge's label when the height is outside */
      if (out && shape === 'tri' && off < 6) continue;
      var sum = shape === 'trap' ? b + top : b, A = shape === 'para' ? b * h : sum * h / 2;
      if (A !== Math.round(A) || A > 300 || b === h || [b, top, h].indexOf(s) >= 0 || b === top || top === h) continue;
      var slips = shape === 'para' ? [b * s, A / 2, b * s / 2] : [sum * s / 2, sum * h, b * s / 2];
      if (shape === 'trap') slips.push(b * h / 2, b * h, top * h / 2);
      if (slips.indexOf(A) >= 0 || A === 2 * sum + 2 * s) continue;
      var k = null;
      for (var j = 0; j < 200 && !k; j++) {
        var kh = 3 + g(10), kb = 4 + g(11), kt = shape === 'trap' ? 2 + g(kb - 3) : 0, ks = shape === 'trap' ? kb + kt : kb, kA = shape === 'para' ? kb * kh : ks * kh / 2;
        if (kA !== Math.round(kA) || kA > 220 || kh === h || kh === kb || kh === kt || kh === kA || kb === kt) continue;
        if (shape !== 'para' && (kA / ks === kh || 2 * kA === kh)) continue;
        var u = ' ' + c.unit;
        k = { b: kb, top: kt, h: kh, A: kA, text: 'Another ' + c.next + ' has an area of ' + kA + ' ' + sq(c.unit) +
          (shape === 'trap' ? ', and its two parallel sides are ' + kb + u + ' and ' + kt + u + '. ' : ' and a base of ' + kb + u + '. ') + c.last };
      }
      if (!k) continue;
      var t = { shape: shape, id: c.id, unit: c.unit, b: b, h: h, s: s, off: out ? -off : off, answer: A, text: c.say, later: k };
      if (shape === 'trap') t.top = top;
      return t;
    }
    return null;
  }
  /* The marked lengths, in the order they are offered, and which ones the area needs. */
  function areaMarks(t, seed) {
    var u = ' ' + t.unit, m = [{ k: 'b', txt: t.b + u, say: 'bottom', need: true }, { k: 's', txt: t.s + u, say: 'slanted edge', need: false }, { k: 'h', txt: t.h + u, say: 'dashed line', need: true }];
    if (t.shape === 'trap') m.push({ k: 'top', txt: t.top + u, say: 'top', need: true });
    return m.map(function (o, i) { o.r = hash(String(seed) + '#' + i + o.k); return o; }).sort(function (x, y) { return x.r - y.r; });
  }
  function areaPickSlip(picked, t) {
    var has = function (k) { return picked.indexOf(k) >= 0; };
    if (has('s')) return 'The slanted edge leans. The height goes straight across from the base, at a right angle to it.';
    if (!has('h')) return 'You also need how tall the shape is.';
    if (t.shape === 'trap' && !(has('b') && has('top'))) return 'This shape has two parallel sides, and they are different lengths. Both matter.';
    return has('b') ? '' : 'You also need the side the dashed line meets at a right angle.';
  }
  function judgeArea(raw, want) { return typedNumber(raw) === want; }
  function areaSlip(stage, raw, t, plain) {
    var n = typedNumber(raw), k = t.later;
    if (isNaN(n)) return 'Type a number.';
    if (stage === 'area') {
      var sum = t.shape === 'trap' ? t.b + t.top : t.b;
      if (n === t.answer) return '';
      if (plain && n !== t.b * t.s && n !== sum * t.s / 2) return n === t.answer / 2 || n === sum * t.h ? 'Not yet. Check which kind of shape this is, then work it out again.' : 'Not yet. Check the lengths you used.';
      if (n === t.b * t.s || n === sum * t.s / 2) return 'That uses the slanted edge. Use the dashed line.';
      if (t.shape === 'para') return n === t.answer / 2 ? (plain ? 'That is half of it. Is this a triangle or a parallelogram?' : 'That is half. A parallelogram is not halved: it is a whole rectangle pushed sideways.') : 'Not yet. Check which two lengths you multiplied.';
      if (n === sum * t.h) return plain ? 'That is twice as big as this shape.' : 'That is the whole box. Halve it.';
      if (t.shape === 'trap' && (n === t.b * t.h / 2 || n === t.b * t.h || n === t.top * t.h / 2 || n === t.top * t.h)) return 'Only one of the parallel sides got counted.';
      return 'Not yet. Check your numbers again.';
    }
    var ksum = t.shape === 'trap' ? k.b + k.top : k.b;
    if (n === k.h) return '';
    if (plain) return 'Try your height in the shape: does it give an area of ' + k.A + '?';
    if (t.shape === 'para') return n === 2 * k.h ? 'That doubles it. A parallelogram is not half of anything here.' : n === k.A - k.b ? 'Area is not the base plus the height. What times ' + k.b + ' makes ' + k.A + '?' : 'Try your height: does it give ' + k.A + '?';
    if (Math.abs(n - k.A / ksum) < 0.051) return 'That forgets the half: with that height the area is only ' + k.A / 2 + '.';
    if (n === k.A - ksum) return 'Area is not found by adding. Try your height: does it give ' + k.A + '?';
    return 'Try your height: does it give ' + k.A + '?';
  }
  function whyArea(t, plain) {
    var k = t.later, u = t.unit, A = sq(u);
    var one = t.shape === 'para' ? t.b + ' × ' + t.h + ' = ' + t.answer : t.shape === 'tri' ? '½ × ' + t.b + ' × ' + t.h + ' = ' + t.answer : '½ × (' + t.b + ' + ' + t.top + ') × ' + t.h + ' = ' + t.answer;
    var two = t.shape === 'para' ? k.A + ' ÷ ' + k.b + ' = ' + k.h : '2 × ' + k.A + ' ÷ ' + (t.shape === 'trap' ? '(' + k.b + ' + ' + k.top + ')' : k.b) + ' = ' + k.h;
    var h = 'The height is the dashed ' + t.h + ' ' + u + ', not the slanted ' + t.s + ' ' + u + '.';
    if (plain) return h + ' The area is ' + t.answer + ' ' + A + ', and the second height is ' + k.h + ' ' + u + ' because it gives ' + k.A + ' ' + A + '.';
    return h + ' Area: ' + one + ' ' + A + '. Backwards: ' + two + ' ' + u + '.';
  }

  /* ── Pour it in (Dec 30) ───────────────────────────────────────────────
     A cone or a ball and the can it just fits in. Guess how much of the can it
     fills, watch it pour, write the volume in π, then work backwards: how many
     does a bigger amount fill? CCSS 8.G.C.9; question-design 34. The pour is
     the relationship itself (a third, two thirds), so a teacher's method
     switches it off (q.realPlain) and leaves the two numbers. */
  var SOLIDS = {
    cone: [
      { id: 'cup', unit: 'cm', a: 'A paper cup is a cone', many: 'cups', more: function (T) { return 'A jug holds ' + T + ' of water. How many cups can it fill to the top?'; } },
      { id: 'icecream', unit: 'cm', a: 'An ice cream cone', many: 'cones', more: function (T) { return 'A tub holds ' + T + ' of ice cream. How many cones can it fill level with the top?'; } },
      { id: 'sand', unit: 'm', a: 'A pile of sand is a cone', many: 'piles', more: function (T) { return 'A builder has ' + T + ' of sand. How many piles this size is that?'; } },
      { id: 'mould', unit: 'cm', a: 'A candle mould is a cone', many: 'candles', more: function (T) { return 'A pot holds ' + T + ' of melted wax. How many of these candles can it make?'; } }],
    sphere: [
      { id: 'scoop', unit: 'cm', a: 'A scoop of ice cream is a ball', many: 'scoops', more: function (T) { return 'A tub holds ' + T + ' of ice cream. How many scoops like this come out of it?'; } },
      { id: 'clay', unit: 'cm', a: 'A clay ball', many: 'balls', more: function (T) { return 'A block of clay is ' + T + '. How many balls this size can you roll from it?'; } },
      { id: 'soap', unit: 'cm', a: 'A bath bomb is a ball', many: 'bath bombs', more: function (T) { return 'A batch of mix is ' + T + '. How many bath bombs this size does it make?'; } }]
  };
  var CONES = [[2, 6], [2, 9], [3, 5], [3, 7], [3, 8], [3, 10], [3, 4], [4, 6], [4, 9], [4, 12], [5, 12], [5, 15], [5, 6], [5, 9], [6, 4], [6, 8], [6, 10], [6, 14], [6, 16]];
  function round(seed) {
    var fixed = /\|(cone|sphere)$/.exec(seed), at = nthCard(String(seed).replace(/\|(cone|sphere)$/, '')), g0 = rng(hash('round|' + at.base)), g = rng(hash('round|' + seed));
    var v = fixed ? fixed[1] : (g0(3) + at.n) % 3 === 2 ? 'sphere' : 'cone', c = SOLIDS[v][(g0(SOLIDS[v].length) + at.n) % SOLIDS[v].length];
    /* a cup, an ice cream cone or a mould is deeper than it is wide */
    var fit = c.id === 'sand' ? CONES : CONES.filter(function (z) { return z[1] > 2 * z[0]; });
    var P = v === 'cone' ? fit[g(fit.length)] : null, r = P ? P[0] : 3 * (1 + g(3)), h = P ? P[1] : 2 * r;
    var V = P ? r * r * h / 3 : 4 * r * r * r / 3, givenD = g(2) === 0, sl = 0;
    if (P && g(2) === 0) { var x = Math.sqrt(r * r + h * h); if (x === Math.round(x)) sl = x; }
    var n = 4 + g(9), u = ' ' + c.unit;
    var across = givenD ? (2 * r) + u + ' across' : 'a radius of ' + r + u;
    var t = { v: v, id: c.id, unit: c.unit, cu: c.unit + '³', r: r, h: h, sl: sl, givenD: givenD, many: c.many, answer: V,
      text: c.a + (givenD ? ', ' + across : ' with ' + across) + (P ? ' and ' + h + u + ' deep' : '') + '. What is its volume?',
      later: { n: n, total: n * V, text: c.more(n * V + 'π ' + c.unit + '³') } };
    if (c.id === 'sand') t.text = c.a + (givenD ? ', ' + across : ' with ' + across) + ' and ' + h + u + ' high. What is its volume?';
    return t;
  }
  function piNum(raw) {
    var s = String(raw == null ? '' : raw).replace(/(?:cubic )?(?:cm|in|ft|m)\s*(?:³|\^?3)\s*$/i, '').replace(/[,\s]/g, ''), pi = /π|pi$/i.test(s);
    s = s.replace(/(?:\*|×)?(?:π|pi)$/i, '');
    var f = /^(\d+)\/(\d+)$/.exec(s);
    return { n: f ? (+f[2] ? f[1] / f[2] : NaN) : /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN, pi: pi };
  }
  /* "36", "36π" and 3.14 x 36 all count. */
  function judgeRound(raw, t) {
    var x = piNum(raw), V = t.answer;
    return { ok: Math.abs(x.n - V) < 1e-9 || (!x.pi && x.n >= 3.14 * V - 0.51 && x.n <= Math.PI * V + 0.51) };
  }
  function roundSlip(stage, raw, t, plain) {
    var x = piNum(raw), n = x.n, V = t.answer, near = function (w) { return w && (Math.abs(n - w) < 0.051 || (!x.pi && Math.abs(n - 3.14 * w) < 0.6)); };
    if (isNaN(n)) return 'Type a number.';
    if (stage === 'count') {
      if (n === t.later.n) return '';
      if (Math.abs(n - t.later.n / 3) < 0.34) return 'That is the number of whole cans, not ' + t.many + '. One holds ' + V + 'π.';
      return plain ? 'Not yet. One holds ' + V + 'π and there is ' + t.later.total + 'π.' : 'How many lots of ' + V + 'π make ' + t.later.total + 'π?';
    }
    if (judgeRound(raw, t).ok) return '';
    if (plain) return near(t.v === 'cone' ? 4 * V : 8 * V) ? 'Check whether you were given the radius or the width.' : 'Not yet. Check the numbers you used and try again.';
    if (t.v === 'cone') {
      if (near(3 * V)) return plain ? 'That is as big as a whole can of the same width and height.' : 'That is the whole can. The cone fills a third of it.';
      if (near(4 * V)) return 'That uses the width. The radius is half of it.';
      if (t.sl && near(t.r * t.r * t.sl / 3)) return 'The slanted side is longer than the cone is deep. Use the depth, ' + t.h + '.';
      if (near(t.r * t.h / 3)) return 'The radius is multiplied by itself: ' + t.r + ' × ' + t.r + '.';
    } else {
      if (near(8 * V)) return 'That uses the width. The radius is half of it.';
      if (near(4 * t.r * t.r / 3) || near(4 * t.r * t.r)) return 'For a volume the radius goes in three times, not two.';
      if (near(t.r * t.r * t.r)) return plain ? 'Not yet. Check the numbers in front of the radius.' : 'Still to do: times 4, divided by 3.';
    }
    return 'Not yet. Check the radius and what goes with it.';
  }
  function whyRound(t, plain) {
    var u = t.unit + '³', back = ' Backwards: ' + t.later.total + 'π ÷ ' + t.answer + 'π = ' + t.later.n + ' ' + t.many + '.';
    var rad = t.givenD ? 'The radius is half of ' + 2 * t.r + ', so ' + t.r + '. ' : '';
    if (plain) return rad + 'The volume is ' + t.answer + 'π ' + u + ', and ' + t.later.total + 'π holds ' + t.later.n + ' of those.';
    if (t.v === 'cone') return rad + '⅓ × π × ' + t.r + ' × ' + t.r + ' × ' + t.h + ' = ' + t.answer + 'π ' + u + ', a third of the can.' + back;
    return rad + '4/3 × π × ' + t.r + ' × ' + t.r + ' × ' + t.r + ' = ' + t.answer + 'π ' + u + ', two thirds of the can it just fits in.' + back;
  }

  /* ── Same bill? (Dec 31) ───────────────────────────────────────────────
     A real order written as an expression, 4(p + 3) + 2p, and a friend's shorter
     line. Try prices for p until you can say whether the two always agree: the
     usual wrong line, 18p, agrees at exactly p = 1, where the dial starts. Then
     type the short line, then find p from a total. CCSS 6.EE.A.3-4, 7.EE.A.1,
     7.EE.B.4a; question-design 35. The letter is always a NUMBER (a price, a
     width). Every note is numbers put in for the letter, so it stays with a
     teacher's method. */
  var BILLS = [
    { id: 'lunch', v: 'p', say: function (N, c, M) { return 'A sandwich costs p dollars and a drink $' + c + '. ' + N + ' friends each buy both, then share ' + M + ' more sandwiches.'; }, last: 'What does one sandwich cost?' },
    { id: 'coupon', v: 'p', neg: true, say: function (N, c, M) { return 'A movie ticket costs p dollars. Coupons take $' + c + ' off each of ' + N + ' tickets. You buy ' + M + ' more without one.'; }, last: 'What does one ticket cost with no coupon?' },
    { id: 'shirts', v: 'p', say: function (N, c, M) { return 'A shirt costs p dollars and a printed name $' + c + '. ' + N + ' players get both. ' + M + ' helpers get a plain shirt.'; }, last: 'What does a plain shirt cost?' },
    { id: 'fence', v: 'w', unit: 'ft', say: function (N, c) { return 'A dog run is w feet wide, and it is ' + c + ' feet longer than it is wide. A fence goes all the way round.'; }, last: 'How wide is the dog run?' },
    { id: 'bowling', v: 'p', say: function (N, c, M) { return 'Bowling costs p dollars a game and $' + c + ' for shoes. ' + N + ' friends each pay for both, then buy ' + M + ' more games.'; }, last: 'What does one game cost?' }
  ];
  function billLine(a, v, b) { return (a === 1 ? '' : a) + v + (b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) : ''); }
  function bill(seed) {
    var pin = /\|(join|first|once|same)$/.exec(seed), bare = String(seed).replace(/\|(join|first|once|same)$/, ''), nc = nthCard(bare), g0 = rng(hash('bill|' + nc.base)), g = rng(hash('bill|' + bare));
    var s = BILLS[(g0(BILLS.length) + nc.n * 2) % BILLS.length], ver = pin ? pin[1] : ['join', 'same', 'first', 'once', 'same'][g(5)];
    if (s.neg && ver === 'join') s = BILLS[0].id === s.id ? BILLS[2] : nc.n ? BILLS[4] : BILLS[2];
    for (var i = 0; i < 300; i++) {
      var ft = s.id === 'fence', N = ft ? 2 : 3 + g(3), M = ft ? 2 : 2 + g(3), c = (ft ? 3 + g(7) : 2 + g(4)) * (s.neg ? -1 : 1), A = N + M, B = N * c, p = 6 + g(9), T = A * p + B, v = s.v;
      if (N === M && !ft || p === Math.abs(c) || p === N || p === M || p === 10 || p === A) continue;
      var u = s.unit ? function (x) { return x + ' ft'; } : function (x) { return '$' + x; };
      return { id: s.id, v: v, unit: s.unit || '', N: N, M: M, c: c, A: A, B: B, ver: ver, same: ver === 'same', text: s.say(N, Math.abs(c), M), order: N + '(' + billLine(1, v, c) + ') + ' + M + v, key: billLine(A, v, B),
        short: ver === 'join' ? (A + B) + v : ver === 'first' ? billLine(A, v, c) : ver === 'once' ? billLine(M + 1, v, B) : N + v + (B < 0 ? ' − ' : ' + ') + Math.abs(B) + ' + ' + M + v,
        low: s.neg ? Math.abs(c) : 1, answer: p, total: T, later: (ft ? 'The fence took ' : 'The bill came to ') + u(T) + '. ' + s.last };
    }
    return null;
  }
  function billAt(e, t, x) {
    var P = window.SFMathGen.parse(e), k; if (!P) return NaN;
    var sum = 0; for (k in P) { if (k && k !== t.v + '1') return NaN; sum += P[k] * (k ? x : 1); }
    return sum;
  }
  function billAmt(t, n) { n = Math.round(n * 100) / 100; return t.unit ? n + ' ft' : (n < 0 ? '−' : '') + '$' + Math.abs(n); }
  function judgeBill(raw, t) { var r = window.SFMathGen.exprGrade(raw, t.key, t.order, 'Simplify'); return !!(r && r.ok); }
  function billSlip(raw, t) {
    var r = window.SFMathGen.exprGrade(raw, t.key, t.order, 'Simplify');
    if (r && r.ok) return '';
    if (r && r.equal) return 'That is the same total, but it can be shorter.';
    var x = 10, y = billAt(raw, t, x), z = t.A * x + t.B;
    if (isNaN(y)) return 'Type it with the letter ' + t.v + ' and numbers.';
    if (y === z) { x = 7; y = billAt(raw, t, x); z = t.A * x + t.B; }
    return 'Try ' + t.v + ' = ' + x + ': the ' + (t.unit ? 'fence' : 'order') + ' is ' + billAmt(t, z) + ', and yours says ' + billAmt(t, y) + '.';
  }
  function whyBill(t, plain) {
    t = Object.assign({}, t, { key: t.key.replace(/ /g, '\u00a0') });
    var B = Math.abs(t.B), end = ' At ' + billAmt(t, t.answer) + ' that is ' + billAmt(t, t.total) + '.';
    if (plain) return 'The short line is ' + t.key + '. It gives the same total as the long line for every ' + (t.unit ? 'width' : 'price') + '.' + end;
    return 'The ' + t.N + ' goes with both things in the brackets: ' + t.N + t.v + (t.B < 0 ? ' − ' : ' + ') + B + '. With ' + t.M + t.v + ' more that is ' + t.key + '.' + (t.ver === 'join' ? ' It is not ' + t.short + ': the ' + B + ' does not change with the ' + (t.unit ? 'width' : 'price') + '.' : '') + end;
  }

  /* ── Unfold the powers (Dec 31) ────────────────────────────────────────
     Two small powers are written out as factors with a tap (and crossed out in
     pairs when one divides the other), counted, and then the same thing is done
     to powers too big to write out. Last: a zero or negative power that means
     something (one fits; an eighth of a second), or the missing power. CCSS
     8.EE.A.1; question-design 35. With a teacher's method (q.realPlain) nothing
     is unfolded: only the two answers. */
  function many(b) { return b === 2 ? 'twos' : 'tens'; }
  function pw(b, e) { return b + sup(e); }
  var POWERS = {
    div: [
      { id: 'card', b: 2, x: [33, 5], y: [21, 3], say: function (X, Y) { return 'A memory card holds ' + X + ' bytes. One photo takes ' + Y + ' bytes. How many photos fit?'; },
        zero: function (X) { return 'One file is exactly as big as the card: ' + X + ' ÷ ' + X + ' = 2⁰. How many of it fit?'; }, neg: function (x, n) { return 'A video is bigger than the card: ' + pw(2, x) + ' ÷ ' + pw(2, x + n) + ' = ' + pw(2, -n) + '. What part of the video fits?'; } },
      { id: 'download', b: 2, x: [31, 4], y: [22, 3], say: function (X, Y) { return 'A movie is ' + X + ' bytes. Your phone downloads ' + Y + ' bytes every second. How many seconds does it take?'; }, second: true,
        zero: function (X, Y) { return 'Next is a file of ' + Y + ' bytes: ' + Y + ' ÷ ' + Y + ' = 2⁰. How many seconds does it take?'; }, neg: function (x, n, y) { return 'Next is a photo: ' + pw(2, y - n) + ' ÷ ' + pw(2, y) + ' = ' + pw(2, -n) + '. What part of a second does it take?'; } },
      { id: 'screws', b: 10, x: [8, 3], y: [3, 1], say: function (X, Y) { return 'A factory makes ' + X + ' screws and packs ' + Y + ' in every box. How many boxes is that?'; }, box: true,
        zero: function (X, Y) { return 'A small order is ' + Y + ' screws: ' + Y + ' ÷ ' + Y + ' = 10⁰. How many boxes is that?'; }, neg: function (x, n, y) { return 'A small order is ' + pw(10, y - n) + ' screws: ' + pw(10, y - n) + ' ÷ ' + pw(10, y) + ' = ' + pw(10, -n) + '. What part of a box is that?'; } }],
    mul: [
      { id: 'songs', b: 2, x: [5, 4], y: [21, 3], say: function (X, Y) { return 'A folder has ' + X + ' songs. Each song is ' + Y + ' bytes. How many bytes is the folder?'; }, back: function (X, Z) { return 'Another folder is ' + Z + ' bytes, and it has ' + X + ' songs of the same size. How big is each song?'; } },
      { id: 'bacteria', b: 2, x: [7, 4], y: [12, 5], say: function (X, Y) { return 'A dish has ' + X + ' bacteria. Later there are ' + Y + ' times as many. How many is that?'; }, back: function (X, Z) { return 'Another dish goes from ' + X + ' bacteria to ' + Z + '. How many times as many is that?'; } },
      { id: 'boxes', b: 10, x: [3, 1], y: [5, 3], say: function (X, Y) { return 'A box holds ' + X + ' screws. A ship carries ' + Y + ' boxes. How many screws is that?'; }, back: function (X, Z) { return 'Another ship has ' + Z + ' screws, ' + X + ' in every box. How many boxes is that?'; } }],
    pow: [
      { id: 'sqkm', b: 10, x: [5, 1], y: 2, say: function () { return 'A kilometre is 10⁵ centimetres. A square park is one kilometre on each side. How many square centimetres is it?'; } },
      { id: 'cukm', b: 10, x: [6, 1], y: 3, say: function () { return 'A kilometre is 10⁶ millimetres. Picture a cube one kilometre each way. How many cubic millimetres is it?'; } },
      { id: 'bytes', b: 2, x: [10, 1], y: 3, say: function () { return 'A computer counts memory in steps of 2¹⁰. A gibibyte is 2¹⁰ × 2¹⁰ × 2¹⁰ bytes. How many bytes is that?'; } }]
  };
  function unfold(seed) {
    var pin = /\|(div|mul|pow)(0|n)?$/.exec(seed), bare = String(seed).replace(/\|(div|mul|pow)(0|n)?$/, ''), nc = nthCard(bare), g0 = rng(hash('unfold|' + nc.base)), g = rng(hash('unfold|' + bare));
    var v = pin ? pin[1] : ['div', 'mul', 'pow', 'div'][g(4)], s = POWERS[v][(g0(3) + nc.n) % 3], b = s.b, i, x, y, n, small, big;
    var calc = function (x, y) { return v === 'mul' ? x + y : v === 'div' ? x - y : x * y; };
    var one = function (x, y) { var r = calc(x, y); return [x + y, x - y, x * y, x / y].filter(function (o) { return o === r; }).length === 1 && r > 1; };
    var show = function (x, y) { return v === 'pow' ? '(' + pw(b, x) + ')' + sup(y) : pw(b, x) + (v === 'mul' ? ' × ' : ' ÷ ') + pw(b, y); };
    for (i = 0; i < 300 && !small; i++) { x = v === 'div' ? 5 + g(2) : 2 + g(v === 'mul' ? 3 : 2); y = 2 + g(v === 'mul' ? 3 : 2); if (one(x, y) && x !== y) small = { x: x, y: y, n: calc(x, y), show: show(x, y) }; }
    for (i = 0; i < 300 && !big; i++) { x = s.x[0] + g(s.x[1]); y = v === 'pow' ? s.y : s.y[0] + g(s.y[1]); if (one(x, y)) big = { x: x, y: y, n: calc(x, y), show: show(x, y) }; }
    if (!small || !big) return null;
    var tw, X = pw(b, big.x), Y = pw(b, big.y);
    if (v === 'div') {
      n = b === 10 ? 1 + g(2) : 2 + g(3);
      tw = (pin && pin[2] ? pin[2] === '0' : g(2) === 0) ? { kind: 'zero', answer: '1', text: s.zero(X, Y), unit: s.second ? 'second' : s.box ? 'box' : 'file' } : { kind: 'neg', n: n, answer: '1/' + Math.pow(b, n), text: s.neg(big.x, n, big.y), unit: s.second ? 'of a second' : s.box ? 'of a box' : 'of it' };
    } else if (v === 'mul') { n = big.y + (g(2) ? 2 : -2); tw = { kind: 'back', from: big.x, to: big.x + n, answer: String(n), text: s.back(X, pw(b, big.x + n)), show: X + ' × ' + b + '^? = ' + pw(b, big.x + n) };
    } else { x = 3 + g(3); n = 4 + g(3); tw = { kind: 'back', from: x, to: x * n, answer: String(n), text: 'Which power of ' + pw(b, x) + ' makes ' + pw(b, x * n) + '?', show: '(' + pw(b, x) + ')^? = ' + pw(b, x * n) }; }
    tw.text = tw.text.replace(/ ([÷=]) /g, '\u00a0$1\u00a0');
    return { v: v, id: s.id, b: b, small: small, big: big, tw: tw, text: s.say(X, Y), answer: pw(b, big.n) };
  }
  /* "13", "2^13" and 2¹³ are one answer here; 4^13 is not. */
  function powNum(raw, b) {
    var s = String(raw == null ? '' : raw).replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^' + m.replace(/⁻/g, '-').replace(/./g, function (c) { var k = '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); return k < 0 ? c : k; }); }).replace(/[−–]/g, '-').replace(/[\s,()]/g, '');
    var m = /^(\d+)\^(-?\d+)$/.exec(s); if (m) return +m[1] === b ? +m[2] : NaN;
    return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN;
  }
  function partNum(raw) {
    var s = String(raw == null ? '' : raw).replace(/[−–]/g, '-').replace(/\s/g, ''), m = /^(-?\d+)\/(\d+)(?:\^(\d+))?$/.exec(s);
    if (m) return +m[2] ? +m[1] / Math.pow(+m[2], m[3] ? +m[3] : 1) : NaN;
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  function judgeUnfold(stage, raw, t) {
    if (stage !== 'twist') return powNum(raw, t.b) === t[stage].n;
    if (t.tw.kind === 'neg') return Math.abs(partNum(raw) - Math.pow(t.b, -t.tw.n)) < 1e-9;
    return (t.tw.kind === 'back' ? powNum(raw, t.b) : partNum(raw)) === +t.tw.answer;
  }
  function unfoldSlip(stage, raw, t, plain) {
    if (judgeUnfold(stage, raw, t)) return '';
    var n = stage === 'twist' && t.tw.kind !== 'back' ? partNum(raw) : powNum(raw, t.b);
    if (stage === 'twist' && t.tw.kind !== 'back') {
      if (/\^|[⁰-⁹⁻¹²³]/.test(String(raw))) return 'That is still a power. Write it as a ' + (t.tw.kind === 'neg' ? 'fraction.' : 'plain number.');
      if (isNaN(n)) return t.tw.kind === 'neg' ? 'Type a fraction, like 1/3.' : 'Type a number.';
      if (t.tw.kind === 'zero') return n === 0 ? 'Not zero: it is exactly the right size, so it does go in.' : 'They are the same size. How many times does one go into the other?';
      return n < 0 ? 'A part of something is never below zero. A negative power is not a negative number.' : n >= 1 ? 'That is ' + n + ' whole ones. It has to be less than one.' : 'It is less than one, but not that part.';
    }
    if (isNaN(n)) return 'Type only the little number on top of the ' + t.b + '.';
    if (stage === 'twist') return 'Try it: does ' + (t.v === 'mul' ? pw(t.b, t.tw.from) + ' × ' + pw(t.b, Math.round(n)) : '(' + pw(t.b, t.tw.from) + ')' + sup(Math.round(n))) + ' make ' + pw(t.b, t.tw.to) + '?';
    if (stage === 'small') return 'Not ' + n + '. Count the ' + many(t.b) + ' that are ' + (t.v === 'div' ? 'left.' : 'in the row.');
    if (plain) return 'Not yet. Test your way on small powers you can work out in full.';
    var S = t.small, B = t.big, ops = [[B.x * B.y, S.x * S.y], [B.x + B.y, S.x + S.y], [B.x - B.y, S.x - S.y], [B.x / B.y, S.x / S.y]].filter(function (o) { return o[0] === n && o[1] === Math.round(o[1]); })[0];
    return ops ? 'Do that to the small one and you get ' + pw(t.b, ops[1]) + '. You counted ' + pw(t.b, S.n) + '.' : 'Not yet. How did ' + S.x + ' and ' + S.y + ' turn into ' + S.n + ' on the small one?';
  }
  function whyUnfold(t, plain) {
    var w = t.tw, B = t.big, end = w.kind === 'zero' ? ' ' + t.b + '⁰ is 1: something goes into itself once.' : w.kind === 'neg' ? ' ' + pw(t.b, -w.n) + ' is ' + w.answer + ', a part, not a number below zero.' : ' And ' + w.show.replace(/\^\?/, sup(w.answer)) + '.';
    if (plain) return B.show + ' = ' + pw(t.b, B.n) + '.' + end;
    var m = many(t.b), how = t.v === 'mul' ? B.x + ' ' + m + ' and ' + B.y + ' more: ' + B.x + ' + ' + B.y + ' = ' + B.n + ' ' + m : t.v === 'div' ? B.x + ' ' + m + ' on top and ' + B.y + ' cancel: ' + B.x + ' − ' + B.y + ' = ' + B.n + ' ' + m + ' left' : B.y + ' groups of ' + B.x + ' ' + m + ': ' + B.x + ' × ' + B.y + ' = ' + B.n + ' ' + m;
    return how + ', so ' + pw(t.b, B.n) + '.' + end;
  }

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
        (topic === 'lines' || /rate of change|linear (?:function|relationship|model)|\bslope|intercept|y\s*=\s*mx|function table|input.output|initial value/.test(title))) out.push('rule');
    /* Dec 11. An inequalities day shades the answer, but not a systems,
       quadratic, compound or absolute-value day (one simple inequality would
       stand in for a harder kind). A day about converting units or
       measurement converts units; "unit rates" stays with the proportion. */
    if (topic !== 'systems' && topic !== 'quadratics' && /inequalit/.test(title) &&
        !/compound|absolute|system|quadratic|graphing linear inequalities in two|two variables/.test(title)) out.push('shade');
    if (/convert|conversion|dimensional analysis|units? of measure|measurement units|\bmetric\b|customary|\bunits\b(?! rates?)/.test(title) &&
        !/unit rates?/.test(title)) out.push('units');
    /* Dec 12. A day about composite figures (an L-shaped room) splits the
       shape; plain "area" stays with Get it alone. A Pythagoras or right-
       triangle day gets the triangle stories, but not a day on the
       distance formula or trigonometry (a different method). */
    if (/composite|compound (?:shape|figure)|irregular (?:shape|figure|polygon)|decompos|l-shaped|floor plan|area of (?:rooms|shapes|figures|polygons)/.test(title)) {
      out = out.filter(function (k) { return k !== 'alone'; });
      out.push('split');
    }
    if (/pythagor|hypotenuse|right triangles?|right-angled triangles?/.test(title) && !/trigonometr|\bsine\b|cosine|tangent|sohcahtoa|distance formula/.test(title)) out.push('pythag');
    /* Dec 13. A simple-interest, loans or savings day; an average or mean
       day. Compound interest is a different formula, so not here. */
    if (/\binterest\b|\bloans?\b|\bsavings\b|\binvest|banking|financial literacy/.test(title) && !/compound|exponential|growth|decay/.test(title)) out.push('interest');
    if (/\b(?:mean|average|averages|measures? of (?:center|centre)|central tendency|test scores)\b/.test(title) && !/moving average|rate of change|average speed|weighted|deviation|variability/.test(title)) out.push('avg');
    /* Dec 14. A plain systems day keeps its two-unknown cards (the owner asked
       for x AND y there, Nov 24), so Same cost needs a title that compares.
       An angle-relationships day writes equations from a figure (not
       trigonometry, a different method). A both-sides or break-even
       day compares two plans (not inequalities or a quadratic system). */
    if (/\bangles?\b|supplementary|complementary|vertical angles/.test(title) && !/trigonometr|\bsine\b|cosine|tangent|elevation|depression|radian|circle|parallel|transversal|exterior|polygon/.test(title)) out.push('angles');
    if ((/break.?even|both sides|simultaneous equations|compar\w* (?:two )?(?:plans|costs)|\btwo plans\b/.test(title)) &&
        !/inequalit|quadratic|three variables/.test(title)) out.push('even');
    /* Dec 15. A unit-price or best-buy day compares prices per one. A volume
       day fills a box (not cylinders, cones, spheres or pyramids, which need
       other formulas; not displacement or density). */
    if (/unit (?:price|cost)s?|best buy|better (?:buy|deal)|compar\w* (?:prices|deals|unit)|price per|grocery|shopping/.test(title)) out.push('best');
    if (/\bvolumes?\b|\bcubic\b|rectangular prisms?|\bprisms?\b|\bcapacity\b/.test(title) && !/cylinder|\bcones?\b|sphere|pyramid|displace|density|surface area only/.test(title)) out.push('box');
    /* Dec 16. A circles day is about the circle's own two formulas, so the
       rectangle cards step aside (the real model titles one "Circles:
       Circumference and Area", which the word "area" sent to Get it alone).
       A day that names percent change, increase or decrease measures one. */
    if (/circumference|\bcircles?\b/.test(title) && !/graph|pie chart|unit circle|trig|radian|\barcs?\b|sector|equation|theorem|inscribed|tangent|chord|venn|cylinder|\bcones?\b|sphere|volume/.test(title)) {
      out = out.filter(function (k) { return k !== 'alone' && k !== 'split'; });
      out.push('circle');
    }
    /* Dec 17. A percent day also gets two changes in a row; a slope or
       rate-of-change day also reads the slope off a graph. */
    if (topic === 'percent' || /percent|discount|mark-?ups?|mark-?downs?|\bsales?\b|successive/.test(title)) out.push('twice');
    if (/\bslope|steepness|rate of change|\bpitch\b|\bramps?\b|unit rate.*graph|graph.*(?:proportional|rate)/.test(title) && !/quadratic|exponential|system|inequalit/.test(title)) out.unshift('slope');
    if (/percent(?:age)? (?:of )?(?:change|increase|decrease)/.test(title) && !/compound|exponential|growth|decay/.test(title)) out.unshift('change');
    /* Dec 18. An exponential, compound, growth or decay day repeats a percent
       change; a paint, tiles, lawn or round-up day covers an area and rounds
       to whole things; a probability day finds a chance (simple events only). */
    if (/exponential|compound (?:interest|growth)|\bgrowth\b|\bdecay\b|doubling|half-?life|depreciat/.test(title) && !/quadratic|linear|logarithm|population density|mindset|inequalit|system/.test(title)) {
      /* a compound-interest day is not a one-off percent day */
      out = out.filter(function (k) { return k !== 'price' && k !== 'twice' && k !== 'change'; });
      out.unshift('grow');
    }
    if (/\bpaint|wallpaper|carpet|flooring|\btiling\b|\btiles?\b|coverage|\bsod\b|\blawns?\b|wrapping paper|rounding in context|round(?:ing)? (?:up|down)|interpret\w* remainders?|real-?world measurement/.test(title)) { out = out.filter(function (k) { return k !== 'alone'; }); out.push('cover'); }
    if (/probabilit|\bchances?\b|likelihood|\blikely\b|\brandom\b|expected (?:value|outcome|number)|spinners?|sample space|simple events?|theoretical|experimental/.test(title) && !/conditional|permutation|combinat|binomial|bayes|distribution|compound events?|independent|dependent|standard deviation|regression/.test(title)) out.push('chance');
    /* Dec 19. A scale-drawing day reads a plan first (not dilations or similar
       figures, a different standard). A scientific-notation day slides the
       point; "standard form" is left out, it also means Ax + By = C. */
    if (/scale (?:drawing|model|factor)|\bscaled? cop(?:y|ies)|\bmap scales?\b|\bscales? (?:on|in|of) (?:a )?maps?\b|blueprint|floor plans?/.test(title) && !/dilation|similar|trigonometr/.test(title)) out.unshift('plan');
    if (/scientific notation|\bpowers? of (?:10|ten)\b|orders? of magnitude|very (?:large|big|small) (?:and|or|numbers)/.test(title)) out.unshift('sci');
    /* Dec 20. A factoring or quadratic-word-problem day finds the sides of a
       real rectangle (not the formula, completing the square, graphing or a
       special pattern: each is its own method). A cylinder day compares two. */
    if (/factor(?:i[sz])?ing (?:simple )?(?:quadratic|trinomial|polynomial)|quadratic\w*.*\bfactor(?:i[sz])?ing|quadratic\w*.*(?:word problem|real.?(?:world|life)|application)|(?:word problem|real.?(?:world|life)|application)\w*.*quadratic|zero.product|solv\w* quadratic equations?$/.test(title) &&
        !/formula|complet\w* the square|vertex|graph|parabola|inequalit|system|difference of|perfect square|complex|discriminant|greatest common|\ba\s*(?:≠|!=|>)\s*1|a is not (?:1|one)|not one|leading coefficient (?:not|greater|other|of [2-9])|\bax\^?2|\bax²/.test(title)) out.unshift('sides');
    /* Dec 21. A signed-numbers day (integers, temperature below zero, debt) reads
       and compares readings below zero; adding and subtracting only, so not a
       multiplying, equation, graph or inequality day. A proportional-or-not or
       ratio-table day checks the cost for one in every row. */
    if (/\bintegers?\b|negative (?:numbers?|integers?)|signed numbers?|positive and negative|opposites?\b|absolute value|above and below|below zero|number line|rational numbers?/.test(title) &&
        !/multipl|divid|order of operations|equation|inequalit|coordinate|graph|exponent|fraction|decimal|expression|distributive/.test(title)) out.unshift('net');
    if (/proportional (?:relationships?|vs|versus|or)|non-?proportional|constant of proportionality|direct variation|is it proportional|ratio tables?|equivalent ratios/.test(title) &&
        !/graph|quadratic|inverse|slope|systems?/.test(title)) out.unshift('prop');
    if (/cylinder/.test(title) && !/surface area|lateral/.test(title) && !(/\bcones?\b|spheres?/.test(title) && /relationship|compar|related|to cylinders|one.third/.test(title))) out.unshift('cans');
    /* Dec 22. A systems day lines up two receipts (elimination: not a
       substitution, graphing or inequality day, which have their own method);
       a fraction-division day lays batches on a strip. */
    if (/systems? of (?:two )?(?:linear )?equations|linear systems?\b|solv\w* (?:linear )?systems|elimination method|by elimination|simultaneous (?:linear )?equations|two unknowns/.test(title) &&
        !/substitut|graph|inequalit|three|quadratic|consisten|number of solutions|no solution|matri|non-?linear/.test(title)) out.unshift('receipts');
    if (/divi(?:de|ding|sion)\b.*\b(?:fractions?|mixed numbers?)|fractions?\b.*\b(?:dividing|division)\b|multiply(?:ing)? and divid\w* (?:fractions|mixed numbers)/.test(title) &&
        !/decimal|algebraic|rational expression|polynomial/.test(title)) out.unshift('fits');
    /* Dec 23. A similar-triangles day that measures something (not a proof,
       a dilation or trigonometry) reads shadows; a day that graphs a line
       plots a story on a grid. */
    if (/similar triangles?|indirect measurement|shadow reckoning|similar figures.*(?:height|measur)/.test(title) && !/prov|proof|criteri|theorem|dilat|trigonometr|congruen/.test(title)) out.unshift('shadow');
    if (/graph\w* (?:a |the )?(?:linear (?:equations?|functions?|relationships?)|lines?\b|y\s*=\s*mx)|slope.?intercept|linear graphs?/.test(title) && !/inequalit|system|quadratic|exponential|absolute|standard form|point.?slope|parallel|perpendicular|bar graph|scatter|piecewise/.test(title)) out.unshift('draw');
    /* Dec 25. A numbers-only order-of-operations day (not one mixed with
       fractions, decimals or negatives: the card is whole numbers). A surface-
       area or nets day unfolds a box, and only a day that also names volume
       keeps Fill the box. Then titles that merely contain a word: the
       quadratic formula and arcs are not a rectangle to rearrange; a
       transversal, a transformation, or a distance or midpoint formula is not
       a table with a rule. */
    if (/order of operations|pemdas|bodmas|\bgemdas\b|numerical expressions?/.test(title) && !/fraction|decimal|integer|negative|signed|rational|equation|algebraic|variable/.test(title)) out.unshift('order');
    if (/surface areas?|\bnets? (?:of|and|for)\b|\b(?:using|with|from|and) nets\b|^\s*nets\s*$/.test(title)) {
      out = out.filter(function (k) { return k !== 'alone' && (k !== 'box' || /volume/.test(title)); });
      if (!/cylinder|\bcones?\b|sphere|pyramid|triangular|volume ratio|ratio|composite|\bnets? (?:of|for) (?:force|charge|safety)|force|income|profit/.test(title) && /surface|prism|\bbox|cube|cuboid|solid|3.?d|three.dimensional|shapes?|figures?|^\s*nets\s*$/.test(title)) out.unshift('wrap');
    }
    if (/quadratic formula|\barcs?\b|\bsectors?\b/.test(title)) out = out.filter(function (k) { return k !== 'alone'; });
    if (/transversal|parallel lines|transformation|distance formula|midpoint/.test(title) && !/slope|intercept|linear|y\s*=\s*mx/.test(title)) out = out.filter(function (k) { return k !== 'rule'; });
    /* Dec 26. A percent day about part, percent and whole fills a bar. A sale,
       tax, tip or percent-change day is about a price that moves, and keeps its
       own cards. "Trigonometric ratios" got a recipe proportion; a right-triangle
       trigonometry day gets its own card and nothing else (a day about finding
       ANGLES needs the inverse, which the card does not do). */
    if (/\bpercent(?:age)?s?\b/.test(title) && !/change|increas|decreas|discount|\bsales?\b|\btax|\btips?\b|gratuit|mark-?(?:up|down)|interest|commission|compound|growth|decay|error|yield|mass|probab|successive/.test(title)) {
      out = out.filter(function (k) { return k !== 'twice' && !(k === 'price' && !/word problem|equation|application|real.?(?:world|life)/.test(title)); });
      out.unshift('bar');
    }
    /* Dec 27. Cards that came up on a lesson about something else. */
    var drop = function (re, kinds) { if (re.test(title)) out = out.filter(function (k) { return kinds.indexOf(k) < 0; }); };
    drop(/irrational/, ['net']);
    drop(/percent(?:age)? error/, ['price', 'twice']);
    drop(/compound probab/, ['chance']);
    drop(/work[- ]rate|combined work|working together/, ['ratio']);
    drop(/midpoint|distance formula/, ['alone']);
    drop(/scatter|best fit|perpendicular/, ['rule']);
    /* A roots day and a factors-and-multiples day get their own card. */
    if (/square roots?|cube roots?|perfect (?:squares?|cubes?)|irrational|x(?:²|\^2| squared) ?= ?p\b/.test(title) &&
        !/simplif|radical equation|add|subtract|multipl|divid|quadratic|formula|trinomial|complet|polynomial|rationali[sz]|exponent|regression|factor/.test(title)) out = ['root'];
    if (/\bgcf\b|\blcm\b|greatest common|least common|common (?:factors?|multiples?)\b|factors and multiples/.test(title) &&
        !/factoring|factor(?:i[sz]e)?(?: out)? (?:the )?(?:gcf|greatest)|by (?:the )?greatest|polynomial|denominator|expression|monomial|algebra|prime factori[sz]ation$/.test(title)) out = ['packs'];
    /* Dec 28. More of the same, then the two new cards. */
    drop(/distance between|recursive|explicit|\bsequences?\b/, ['alone']);
    if (!/\bunits?\b|metric|measure|customary/.test(title)) drop(/fraction|decimal|percent|radian|\bform\b|mixed number|improper/, ['units']);
    drop(/(?:two|multiple|several|combined|dependent) events|\band\b.*\bdependent/, ['chance']);
    /* A sequences or number-patterns day leaps along the pattern; sequences of
       other things (DNA, events, transformations) and other kinds do not. */
    if (/\b(?:arithmetic|geometric|recursive|explicit|number) sequences?\b|\bsequences?\b|(?:number|growing|shape|numerical) patterns?\b|\bnth term\b|common (?:difference|ratio)|(?:recursive|explicit) (?:formula|rule)/.test(title) &&
        !/\bdna\b|\brna\b|\bgen(?:e|es|etic|ome)\b|protein|amino|event|transform|fibonacci|quadratic|cubic|triangular|converg|infinite|limit|\bseries\b|time|story|plot|code|algorithm|sequences? of|sum of/.test(title)) {
      if (/function|linear|exponential|slope/.test(title)) out.unshift('leap'); else out = ['leap'];
    }
    /* Adding or taking away fractions with different bottoms. */
    if ((/(?:add|subtract|sum|differen)\w*\b.*\bfractions?\b|\bfractions? (?:addition|subtraction)|fractions?\b.*\b(?:adding|subtracting)\b/.test(title) || /(?:unlike|different|unequal|common) denominators?/.test(title)) &&
        !/(?:\blike|same|equal) denominators?(?!.*unlike)|algebraic|rational expression|polynomial|equation|partial|compar|order|decimal/.test(title)) out = ['cut'].concat(out.filter(function (k) { return k === 'fits'; }));
    /* Dec 29. A = L × W is not a triangle's or a trapezoid's area, a box is not a
       triangular prism, and plotting points is not finding a rule. */
    drop(/area of (?:a |an )?(?:\w+ and )?(?:triang|trapezo|trapezi|parallelogram|rhomb|kite|polygon)/, ['alone']);
    drop(/triangular prism/, ['box']);
    if (/coordinate (?:plane|grid)|ordered pairs|plotting points/.test(title) && !/slope|line(?:s|ar)|equation|function|rate/.test(title)) drop(/./, ['rule']);
    /* A day on substitution alone, and a day on multiplying two fractions. */
    if (topic === 'systems' && /\bsubstitut/.test(title) && !/eliminat|graph|inequalit|three|quadratic|matri|non-?linear/.test(title)) out = ['swap'];
    if (topic === 'fracmul' && /multipl/.test(title) && !/whole number|fractions? of (?:a |an )?(?:number|set|amount|quantity)/.test(title)) out = ['part'];
    /* Dec 30. Two wrong cards, then the two new ones. */
    drop(/triangle inequalit/, ['shade']);
    drop(/(?:two|2|pair of) (?:dice|coins|spinners|number cubes)|coins? and (?:a )?(?:die|dice|number cube)|(?:die|dice) and (?:a )?coins?/, ['chance']);
    if (topic === 'areas') out = ['area'];
    /* Jan 1. A percent-error day gets its own card (it had only filler), and a
       day on the angles inside a polygon cuts one up. */
    /* (a mixed unit that also names change, markup and so on keeps those) */
    if (/percent(?:age)? errors?/.test(title)) {
      if (/change|increas|decreas|mark-?(?:up|down)|discount|\btax\b|\btips?\b|interest|commission|\bsales?\b/.test(title)) out.push('limit'); else out = ['limit'];
    }
    if (/polygon/.test(title) && /\bangles?\b|interior/.test(title) && !/area|similar|coordinate|perimeter|tessell/.test(title) && !(/exterior/.test(title) && !/interior/.test(title))) out = ['cuts'];
    if (topic === 'roundsolids') out = out.filter(function (k) { return k === 'cans'; }).concat('round');
    /* Dec 31. Like terms and brackets; the rules of exponents (not a power as a
       function, a root, ten to a power or a derivative). */
    if (topic === 'expressions') out = /factor/.test(title) && !/distribut|like terms|equivalent/.test(title) ? [] : ['bill'];
    if (topic === 'exponents' && /exponent|\bpowers\b/.test(title) && /\brules?\b|\blaws?\b|propert|product|quotient|power of a|multiply|divid|same base|\bzero\b|negative|integer exponents/.test(title) &&
        !/rational|fraction|exponential|function|growth|decay|scientific|notation|logarithm|derivative|equation|polynomial|binomial|radical|operations|powers? of (?:10|ten)|separation|square root/.test(title)) out = ['unfold'];
    if (topic === 'trig') out = /(?:find|solv|miss|unknown)\w*(?: \w+)? angles?(?! of)|inverse|\barc/.test(title) ? [] : ['trig'];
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
    /* Dec 11: the number line (open and closed dots) and the factor-label
       chain are one way each to show the work; a teacher's own method wins. */
    /* Real titles can be vague ("Tables and patterns"); the lesson's
       micro-topic breadcrumb names the skill. Only its last two steps, and
       only when the title names none. */
    var found = kindsFor(opts.title);
    if (!found.length && opts.microTopic) found = kindsFor(String(opts.microTopic).split(/\s*[>›]\s*/).slice(-2).join(' '));
    /* The two that ask only for numbers (or for the plan's own formula) stay. */
    var kinds = found.filter(function (k) { return !opts.method || k === 'alone' || k === 'rule' || k === 'net' || k === 'shadow' || k === 'draw' || k === 'order' || k === 'bar' || k === 'root' || k === 'leap' || k === 'swap' || k === 'part' || k === 'area' || k === 'round' || k === 'bill' || k === 'unfold' || k === 'limit' || k === 'cuts'; });
    /* With a method: no tenths squeeze either, it is one way of estimating. */
    if (opts.method && /estimat|approximat|irrational/i.test(String(opts.title || '') + ' ' + String(opts.microTopic || '')) && !/cube/i.test(String(opts.title || ''))) kinds = kinds.filter(function (k) { return k !== 'root'; });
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
      if (kind === 'bar') {
        seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|b' + done;
        var br = bar(seed);
        if (!br) return;
        q = { type: 'bigequation', question: 'Fill the bar', equation: br.text, answer: String(br.answer), difficulty: 'Medium',
          realKind: 'bar', realSeed: seed, _generated: true,
          hint: 'What would the bar say at the very end, when it is full? That is the whole.',
          explanation: whyBar(br) };
      } else if (kind === 'trig') {
        seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|b' + done;
        var tg = trig(seed);
        if (!tg) return;
        q = { type: 'bigequation', question: 'Stand at the angle', equation: tg.text, answer: String(tg.answer), difficulty: 'Hard',
          realKind: 'trig', realSeed: seed, _generated: true,
          hint: 'Stand at the marked angle. The hypotenuse is across from the square corner, the opposite side is across from you, and the adjacent side is the other one you touch.',
          explanation: whyTrig(tg) };
      } else if (kind === 'leap' || kind === 'cut') {
        var said3 = String(kindsFor(opts.title).length ? opts.title : opts.microTopic || '').toLowerCase(), base3 = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|' + i + '|';
        if (kind === 'leap') {
          var gm = /geometric|common ratio/.test(said3), ar = /arithmetic|common difference/.test(said3), pt = /patterns?\b/.test(said3) && !/sequence/.test(said3);
          seed = base3 + (gm && !ar ? 'geo' : pt ? 'up' : ar && !gm ? (done % 2 ? 'down' : 'up') : done % 2 ? 'geo' : 'up');
          var lp = leap(seed); if (!lp) return;
          q = { type: 'bigequation', question: 'Leap ahead', equation: lp.text + ' How many ' + (lp.unit || 'dollars') + ' at ' + lp.ask.toLowerCase() + '?', answer: String(lp.far), difficulty: lp.v === 'geo' ? 'Hard' : 'Medium',
            realKind: 'leap', realSeed: seed, _generated: true,
            hint: lp.item + ' 1 already has ' + leapAmt(lp, lp.a) + '. The change starts with ' + lp.item.toLowerCase() + ' 2.',
            explanation: whyLeap(lp, !!opts.method) };
          if (opts.method) q.realPlain = true;
        } else {
          var ad = /add|sum/.test(said3), su = /subtract|differen(?!t)/.test(said3);
          seed = ad === su ? base3 + (done % 2 ? 'sub' : 'add') : base3 + (ad ? 'add' : 'sub');
          var ct = cut(seed); if (!ct) return;
          q = { type: 'bigequation', question: 'Same-size pieces', equation: ct.text, answer: ct.ans.join('/'), difficulty: 'Medium',
            realKind: 'cut', realSeed: seed, _generated: true,
            hint: 'Cut each bar into smaller pieces. Stop when a piece of one is as wide as a piece of the other.',
            explanation: whyCut(ct) };
        }
      } else if (kind === 'limit' || kind === 'cuts') {
        seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|b' + done;
        if (kind === 'limit') {
          var lm = passFail(seed); if (!lm) return;
          q = { type: 'bigequation', question: 'Pass or fail?', equation: lm.text + ' ' + lm.bag, answer: lm.lo + ' to ' + lm.hi + ' ' + lm.unit + '; ' + lm.pct + '%, so it ' + (lm.pass ? 'passes' : 'fails'), difficulty: 'Medium',
            realKind: 'limit', realSeed: seed, _generated: true,
            hint: 'Percent error compares how far off something is with what it should be.',
            explanation: whyLimit(lm, !!opts.method) };
        } else {
          /* A lesson that names one shape gets only that one. */
          var shape = /pentagon|hexagon|heptagon|octagon/.exec(String(kindsFor(opts.title).length ? opts.title : opts.microTopic || '').toLowerCase());
          if (shape) seed += '|' + ({ pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8 })[shape[0]];
          var cu = cuts(seed); if (!cu) return;
          q = { type: 'bigequation', question: 'Missing angle', equation: cu.text, answer: cu.sum + '° in all, x = ' + cu.x + '°', difficulty: 'Medium',
            realKind: 'cuts', realSeed: seed, _generated: true,
            hint: 'Find what all the angles add to before you look for the missing one.',
            explanation: whyCuts(cu, !!opts.method) };
        }
        if (opts.method) q.realPlain = true;
      } else if (kind === 'bill' || kind === 'unfold') {
        var nm = String(kindsFor(opts.title).length ? opts.title : opts.microTopic || '').toLowerCase(), flip = hash(String(opts.title || '') + '|' + (opts.dayIndex || 0));
        seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|b' + done;
        if (kind === 'bill') {
          /* One of the day's two is the same bill, or neither: never a pattern to learn. */
          var br1 = /distribut|expand|bracket|parenthes/.test(nm) && !/like terms/.test(nm), wrongs = br1 ? ['first', 'once'] : ['join', 'first'];
          seed += '|' + ((flip % 4) === done ? 'same' : wrongs[((flip >> 3) + done) % 2]);
          if (flip % 4 === 2 && done === 1) seed = seed.replace(/\|\w+$/, '|same');
          var bl = bill(seed); if (!bl) return;
          q = { type: 'bigequation', question: 'Same bill?', equation: bl.text, answer: bl.key + ', then ' + billAmt(bl, bl.answer), difficulty: 'Medium',
            realKind: 'bill', realSeed: seed, _generated: true,
            hint: 'One ' + (bl.unit ? 'width' : 'price') + ' that agrees is not enough. Try a few, and try a big one.',
            explanation: whyBill(bl, !!opts.method) };
        } else {
          var only = /quotient|divid/.test(nm) && !/product|multiply/.test(nm) ? ['div', 'div'] : /product|multiply/.test(nm) && !/quotient|divid|power of a/.test(nm) ? ['mul', 'mul'] : /power of a/.test(nm) && !/product|quotient/.test(nm) ? ['pow', 'pow'] : [['div', 'mul'], ['mul', 'div'], ['div', 'pow'], ['pow', 'div']][flip % 4];
          if (/zero|negative/.test(nm)) only = flip % 2 ? ['div0', 'divn'] : ['divn', 'div0'];
          seed += '|' + only[done];
          var uf = unfold(seed); if (!uf) return;
          q = { type: 'bigequation', question: 'Unfold the powers', equation: uf.text, answer: uf.answer + ', then ' + uf.tw.answer, difficulty: 'Hard',
            realKind: 'unfold', realSeed: seed, _generated: true,
            hint: 'A power says how many of the same number are in the product. The big number underneath stays the same.',
            explanation: whyUnfold(uf, !!opts.method) };
        }
        if (opts.method) q.realPlain = true;
      } else if (kind === 'area' || kind === 'round') {
        seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|b' + done;
        /* A day that names one shape or one solid gets only that one. */
        var named = String(kindsFor(opts.title).length ? opts.title : opts.microTopic || '').toLowerCase();
        var shapes = kind === 'area' ? [['tri', /triang/], ['para', /parallelogram/], ['trap', /trapez/]] : [['cone', /\bcones?\b/], ['sphere', /\bspheres?\b/]];
        shapes = shapes.filter(function (z) { return z[1].test(named); });
        if (shapes.length === 1) seed += '|' + shapes[0][0];
        if (kind === 'area') {
          var ar = area(seed); if (!ar) return;
          q = { type: 'bigequation', question: 'Find the height', equation: ar.text, answer: ar.answer + ' ' + sq(ar.unit) + ', then ' + ar.later.h + ' ' + ar.unit, difficulty: 'Medium',
            realKind: 'area', realSeed: seed, _generated: true,
            hint: 'The height meets the base at a right angle. A slanted edge is not the height.',
            explanation: whyArea(ar, !!opts.method) };
        } else {
          var rd = round(seed); if (!rd) return;
          q = { type: 'bigequation', question: 'Pour it in', equation: rd.text, answer: rd.answer + 'π ' + rd.cu + ', then ' + rd.later.n, difficulty: 'Hard',
            realKind: 'round', realSeed: seed, _generated: true,
            hint: 'Check whether the number you are given is the radius or the width.',
            explanation: whyRound(rd, !!opts.method) };
        }
        if (opts.method) q.realPlain = true;
      } else if (kind === 'swap' || kind === 'part') {
        /* With the teacher's method: the story and the answer, no route. */
        seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|b' + done;
        if (kind === 'swap') {
          var sw2 = swap(seed); if (!sw2) return;
          q = { type: 'bigequation', question: 'Swap it in', equation: sw2.text, answer: sw2.P.one + ' ' + swapAmt(sw2, sw2.p) + ', ' + sw2.Q.one + ' ' + swapAmt(sw2, sw2.q), difficulty: 'Hard',
            realKind: 'swap', realSeed: seed, _generated: true,
            hint: opts.method ? 'Two sentences, and both have to be true at once. Try your numbers in each.' : 'The first sentence says what one ' + sw2.P.one + ' is worth in ' + sw2.Q.many + '. Use that for every ' + sw2.P.one + '.',
            explanation: whySwap(sw2, !!opts.method) };
        } else {
          var pt = part(seed); if (!pt) return;
          q = { type: 'bigequation', question: 'Part of a part', equation: pt.text, answer: pt.ans.join('/'), difficulty: 'Medium',
            realKind: 'part', realSeed: seed, _generated: true,
            hint: opts.method ? 'It is a part of ' + pt.B.join('/') + ', so it is less than ' + pt.B.join('/') + '.' : 'Take your share of the ' + pt.had + ' part first. Then ask how many pieces that size make the whole ' + pt.whole + '.',
            explanation: whyPart(pt, !!opts.method) };
        }
        if (opts.method) q.realPlain = true;
      } else if (kind === 'root' || kind === 'packs') {
        /* A day on cube roots only, or on LCM only, gets that one. */
        var said2 = String(kindsFor(opts.title).length ? opts.title : opts.microTopic || '').toLowerCase(), pin = '';
        if (kind === 'root' && opts.method) pin = /cube/.test(said2) && (!/square/.test(said2) || done % 2) ? 'cube' : 'sq';
        else if (kind === 'root') pin = /cube/.test(said2) && !/square/.test(said2) ? 'cube' : /estimat|approximat|irrational/.test(said2) ? 'est' : /cube/.test(said2) ? '' : done % 2 ? 'est' : 'sq';
        else {
          var lc = /\blcm\b|multiple/.test(said2), gc = /\bgcf\b|factor/.test(said2);
          pin = lc && !gc ? 'lcm' : gc && !lc ? 'gcf' : '';
        }
        seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|b' + done;
        if (pin) seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|' + i + '|' + pin;
        if (kind === 'root') {
          var rt = root(seed);
          q = { type: 'bigequation', question: 'Square it up', equation: rt.text, answer: String(rt.answer), difficulty: rt.v === 'est' ? 'Hard' : 'Medium',
            realKind: 'root', realSeed: seed, _generated: true,
            hint: rt.v === 'cube' ? 'A cube\'s volume is edge × edge × edge. Which number works three times over?' : 'A square\'s area is side × side. Which number times itself gets there?',
            explanation: whyRoot(rt) };
        } else {
          var pk = packs(seed);
          q = { type: 'bigequation', question: 'Make them match', equation: pk.v === 'lcm' ? pk.text + ' ' + pk.ask : pk.text, answer: String(pk.answer), difficulty: 'Medium',
            realKind: 'packs', realSeed: seed, _generated: true,
            hint: pk.v === 'gcf' ? 'A number of ' + pk.what + ' works only if it divides both ' + pk.a + ' and ' + pk.b + ' exactly.' : 'Watch the two totals. Add to whichever one is behind.',
            explanation: whyPacks(pk) };
        }
      } else if (kind === 'order') {
        var od = order(seed);
        if (!od) return;
        q = { type: 'bigequation', question: 'What goes first?', equation: od.text, answer: String(od.answer), difficulty: 'Medium',
          realKind: 'order', realSeed: seed, _generated: true,
          hint: 'Brackets first, then powers, then × and ÷ from left to right, then + and − from left to right.',
          explanation: whyOrder(od) };
      } else if (kind === 'wrap') {
        var wp = wrap(seed);
        if (!wp) return;
        q = { type: 'bigequation', question: 'Wrap the box', equation: wp.text + ' ' + wp.q, answer: String(wp.answer), difficulty: 'Medium',
          realKind: 'wrap', realSeed: seed, _generated: true,
          hint: 'Fold the box up and unfold it again. Which faces are covered, and which of those are the same size?',
          explanation: whyWrap(wp) };
      } else if (kind === 'shadow') {
        var sw = shadow(seed);
        if (!sw) return;
        q = { type: 'bigequation', question: 'Shadow height', equation: sw.text, answer: String(sw.answer), difficulty: 'Medium',
          realKind: 'shadow', realSeed: seed, _generated: true,
          hint: 'The two triangles are the same shape: height goes with height, and shadow with shadow.',
          explanation: whyShadow(sw) };
      } else if (kind === 'draw') {
        var dw = draw(seed);
        if (!dw) return;
        q = { type: 'bigequation', question: 'Draw the line', equation: dw.text + ' ' + dw.ask, answer: String(dw.answer), difficulty: 'Medium',
          realKind: 'draw', realSeed: seed, _generated: true,
          hint: 'Where does it start, at 0 ' + dw.xn.toLowerCase() + '? Then how much does it change each ' + dw.per + '?',
          explanation: whyDraw(dw) };
      } else if (kind === 'receipts') {
        var rc = receipts(seed);
        if (!rc) return;
        q = { type: 'bigequation', question: 'Two orders', equation: rc.text, answer: rc.answer, difficulty: 'Hard',
          realKind: 'receipts', realSeed: seed, _generated: true,
          hint: 'Order the first one enough times that the ' + rc.As + ' match, then take the second order away.',
          explanation: whyReceipts(rc) };
      } else if (kind === 'fits') {
        var ft = fits(seed);
        if (!ft) return;
        q = { type: 'bigequation', question: 'How many fit?', equation: ft.text, answer: mixed(ft.answer), difficulty: 'Medium',
          realKind: 'fits', realSeed: seed, _generated: true,
          hint: 'Ask how many of the small amount fit in the big one. A part left over is a part of one ' + ft.one + '.',
          explanation: whyFits(ft) };
      } else if (kind === 'plan') {
        var pl = plan(seed);
        if (!pl) return;
        q = { type: 'bigequation', question: 'Read the plan', equation: pl.text, answer: String(pl.answer), difficulty: 'Medium',
          realKind: 'plan', realSeed: seed, _generated: true,
          hint: 'Count the squares along each side, then turn BOTH sides into real lengths before you multiply.',
          explanation: whyPlan(pl) };
      } else if (kind === 'net') {
        var nt = net(seed);
        if (!nt) return;
        q = { type: 'bigequation', question: 'Above and below zero', equation: nt.text + ' ' + nt.ask, answer: String(nt.answer), difficulty: 'Medium',
          realKind: 'net', realSeed: seed, _generated: true,
          hint: 'Rising goes up the number line, falling goes down, and zero is not the end of it. The two readings are on opposite sides of zero.',
          explanation: whyNet(nt) };
      } else if (kind === 'prop') {
        var pp = prop(seed);
        q = { type: 'bigequation', question: 'Does it scale?', equation: pp.text, answer: String(pp.answer), difficulty: 'Medium',
          realKind: 'prop', realSeed: seed, _generated: true,
          hint: 'Divide each row to get the cost for ONE. If that number changes, a fee is hiding in the table.',
          explanation: whyProp(pp) };
      } else if (kind === 'sides') {
        var sd = sides(seed);
        if (!sd) return;
        q = { type: 'bigequation', question: 'Find the sides', equation: sd.text + ' How wide and how long is it?', answer: String(sd.answer), difficulty: 'Hard',
          realKind: 'sides', realSeed: seed, _generated: true,
          hint: 'Call the shorter side ' + sd.v + '. The other side is ' + sd.v + ' + ' + sd.k + ', and the two multiply to the area.',
          explanation: whySides(sd) };
      } else if (kind === 'cans') {
        var cs = cans(seed);
        if (!cs) return;
        q = { type: 'bigequation', question: 'Two cans', equation: cs.text, answer: String(cs.answer), difficulty: 'Medium',
          realKind: 'cans', realSeed: seed, _generated: true,
          hint: 'Halve the distance across to get the radius. Volume is π × radius × radius × height.',
          explanation: whyCans(cs) };
      } else if (kind === 'sci') {
        seed = String(opts.title || '') + '|' + (opts.dayIndex || 0) + '|pair' + done;
        var si = sci(seed);
        q = { type: 'bigequation', question: 'Slide the point', equation: si.text + ' ' + si.otherSay + ' ' + si.ask, answer: String(si.answer), difficulty: 'Medium',
          realKind: 'sci', realSeed: seed, _generated: true,
          hint: 'Stop when one digit that is not 0 is in front of the point. Count the hops. Bigger than 10 means a positive power, smaller than 1 a negative one.',
          explanation: whySci(si) };
      } else if (kind === 'price') {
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
      } else if (kind === 'shade') {
        var sh = shade(seed);
        if (!sh) return;
        q = { type: 'bigequation', question: 'Shade the answer', equation: sh.text + ' ' + sh.q2, answer: String(sh.answer), difficulty: 'Medium',
          realKind: 'shade', realSeed: seed, _generated: true,
          hint: 'Solve it like an equation. If you divide by a negative, flip the sign.',
          explanation: whyShade(sh) };
      } else if (kind === 'units') {
        var cv = convert(seed);
        q = { type: 'bigequation', question: 'Convert the units', equation: cv.text, answer: String(cv.answer), difficulty: 'Medium',
          realKind: 'units', realSeed: seed, _generated: true,
          hint: 'Turn each fraction so the unit you want gone is across from itself.',
          explanation: whyConvert(cv) };
      } else if (kind === 'split') {
        var sp = split(seed);
        if (!sp) return;
        q = { type: 'bigequation', question: 'Split the shape', equation: sp.text, answer: String(sp.answer), difficulty: 'Medium',
          realKind: 'split', realSeed: seed, _generated: true,
          hint: 'Cut it into two rectangles. One side of one piece is not marked: take it from the whole side.',
          explanation: whySplit(sp, 'v') };
      } else if (kind === 'pythag') {
        var py = pythag(seed);
        q = { type: 'bigequation', question: 'Right triangle', equation: py.text, answer: String(py.answer), difficulty: 'Medium',
          realKind: 'pythag', realSeed: seed, _generated: true,
          hint: 'The hypotenuse is the side across from the square corner. Add the squares to find it; subtract to find a shorter side.',
          explanation: whyPyth(py) };
      } else if (kind === 'interest') {
        var it = interest(seed);
        if (!it) return;
        q = { type: 'bigequation', question: 'Simple interest', equation: it.text, answer: String(it.answer), difficulty: 'Medium',
          realKind: 'interest', realSeed: seed, _generated: true,
          hint: 'Interest = principal × rate × time. Write the rate as a decimal and the time in years.',
          explanation: whyInterest(it) };
      } else if (kind === 'avg') {
        var av = average(seed);
        if (!av) return;
        q = { type: 'bigequation', question: 'Hit the average', equation: av.text, answer: String(av.answer), difficulty: 'Medium',
          realKind: 'avg', realSeed: seed, _generated: true,
          hint: 'First find the total points you need for ALL the ' + av.what + 's, then take away what you already have.',
          explanation: whyAvg(av) };
      } else if (kind === 'angles') {
        var an = angles(seed);
        if (!an) return;
        q = { type: 'bigequation', question: 'Angle equation', equation: an.text, answer: String(an.angle), difficulty: 'Medium',
          realKind: 'angles', realSeed: seed, _generated: true,
          hint: 'First ask what the angles make together: a straight line, a square corner, a triangle, or opposite angles.',
          explanation: whyAngles(an) };
      } else if (kind === 'even') {
        var sc = sameCost(seed);
        if (!sc) return;
        q = { type: 'bigequation', question: 'Same cost', equation: sc.text, answer: String(sc.save), difficulty: 'Medium',
          realKind: 'even', realSeed: seed, _generated: true,
          hint: 'Each plan costs its start fee plus its rate times x. They cost the same when those two are equal.',
          explanation: whySame(sc) };
      } else if (kind === 'best') {
        var bu = best(seed);
        if (!bu) return;
        q = { type: 'bigequation', question: 'Best buy', equation: bu.text, answer: bu.save, difficulty: 'Medium',
          realKind: 'best', realSeed: seed, _generated: true,
          hint: 'Find the price for ONE of each (price ÷ amount). The smaller price for one is the better buy.',
          explanation: whyBest(bu) };
      } else if (kind === 'box') {
        var bx = box(seed);
        if (!bx) return;
        q = { type: 'bigequation', question: 'Fill the box', equation: bx.text, answer: String(bx.answer), difficulty: 'Medium',
          realKind: 'box', realSeed: seed, _generated: true,
          hint: 'One layer on the floor is length × width. Then count how many layers, and remember volume is in cubic units.',
          explanation: whyBox(bx) };
      } else if (kind === 'circle') {
        /* A lesson on circumference alone never gets an area card, and the
           other way round; a day with both gets one of each. */
        var said = String(kindsFor(opts.title).length ? opts.title : opts.microTopic || '').toLowerCase();
        var hasC = /circumference/.test(said), hasA = /\barea\b/.test(said);
        seed += '|' + (hasC && !hasA ? 'around' : hasA && !hasC ? 'inside' : done % 2 ? 'inside' : 'around');
        var ci = circle(seed);
        q = { type: 'bigequation', question: 'Around or inside', equation: ci.text + ' ' + ci.note, answer: String(ci.answer), difficulty: 'Medium',
          realKind: 'circle', realSeed: seed, _generated: true,
          hint: 'Around the edge is π × diameter. The space inside is π × radius × radius. The radius is half the diameter.',
          explanation: whyCircle(ci) };
      } else if (kind === 'twice') {
        var tw = twice(seed);
        if (!tw) return;
        q = { type: 'bigequation', question: 'Up, then down', equation: tw.text, answer: String(tw.c), difficulty: 'Medium',
          realKind: 'twice', realSeed: seed, _generated: true,
          hint: 'Work out the first change. The second change is a percent of the NEW amount, not of the start.',
          explanation: whyTwice(tw) };
      } else if (kind === 'grow') {
        var gr = grow(seed);
        if (!gr) return;
        q = { type: 'bigequation', question: 'Grow or shrink', equation: gr.text, answer: String(gr.answer), difficulty: 'Medium',
          realKind: 'grow', realSeed: seed, _generated: true,
          hint: 'Each ' + gr.per + ' multiplies by the same number. Find that number, then multiply again for every ' + gr.per + '.',
          explanation: whyGrow(gr) };
      } else if (kind === 'cover') {
        var cv2 = cover(seed);
        if (!cv2) return;
        q = { type: 'bigequation', question: 'Cover it', equation: cv2.text, answer: String(cv2.answer), difficulty: 'Medium',
          realKind: 'cover', realSeed: seed, _generated: true,
          hint: 'Find the area, divide by what one covers, then ask: can you buy or make part of one?',
          explanation: whyCover(cv2) };
      } else if (kind === 'chance') {
        var ch2 = chance(seed);
        if (!ch2) return;
        q = { type: 'bigequation', question: 'What are the chances?', equation: ch2.text + ' ' + ch2.q2, answer: String(ch2.answer), difficulty: 'Medium',
          realKind: 'chance', realSeed: seed, _generated: true,
          hint: 'The chance is the winners out of ALL of them. Then multiply by the number of tries.',
          explanation: whyChance(ch2) };
      } else if (kind === 'slope') {
        var sl = slope(seed);
        if (!sl) return;
        q = { type: 'bigequation', question: 'Steepness', equation: sl.text + ' Find the slope of the line.', answer: String(sl.m), difficulty: 'Medium',
          realKind: 'slope', realSeed: seed, _generated: true,
          hint: 'Slope is rise ÷ run: how far it goes up or down, divided by how far it goes across.',
          explanation: whySlope(sl) };
      } else if (kind === 'change') {
        var ch = change(seed);
        if (!ch) return;
        q = { type: 'bigequation', question: 'How big a change', equation: ch.text, answer: String(ch.pct), difficulty: 'Medium',
          realKind: 'change', realSeed: seed, _generated: true,
          hint: 'Find the change first. Then divide it by the amount you STARTED with, and write that as a percent.',
          explanation: whyChange(ch) };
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

  var api = { limit: passFail, judgeLimit: judgeLimit, limitSlip: limitSlip, whyLimit: whyLimit,
    cuts: cuts, judgeCuts: judgeCuts, cutsSlip: cutsSlip, whyCuts: whyCuts,
    bill: bill, billAt: billAt, billAmt: billAmt, judgeBill: judgeBill, billSlip: billSlip, whyBill: whyBill,
    unfold: unfold, judgeUnfold: judgeUnfold, unfoldSlip: unfoldSlip, whyUnfold: whyUnfold,
    area: area, areaMarks: areaMarks, areaPickSlip: areaPickSlip, judgeArea: judgeArea, areaSlip: areaSlip, whyArea: whyArea,
    round: round, judgeRound: judgeRound, roundSlip: roundSlip, whyRound: whyRound, piNum: piNum,
    swap: swap, judgeSwap: judgeSwap, swapAmt: swapAmt, swapTidy: swapTidy, swapRelMiss: swapRelMiss, swapSlip: swapSlip, swapTry: swapTry, whySwap: whySwap,
    part: part, judgePart: judgePart, partSlip: partSlip, whyPart: whyPart, PART_ROWS: PART_ROWS, leap: leap, leapAt: leapAt, leapRule: leapRule, leapRuleMiss: leapRuleMiss, judgeLeap: judgeLeap, leapNum: leapNum, leapAmt: leapAmt, leapSlip: leapSlip, whyLeap: whyLeap,
    cut: cut, cutSame: cutSame, judgeCut: judgeCut, cutSlip: cutSlip, whyCut: whyCut, CUT_MAX: CUT_MAX, root: root, rootPow: rootPow, rootShow: rootShow, whyRoot: whyRoot, packs: packs, bagTry: bagTry, judgeBags: judgeBags, whyPacks: whyPacks, bar: bar, barAmt: barAmt, barSlots: barSlots, judgeBar: judgeBar, barSlip: barSlip, whyBar: whyBar, commas4: commas4,
    trig: trig, trigOpts: trigOpts, judgeTrig: judgeTrig, trigSlip: trigSlip, whyTrig: whyTrig, ROLE: ROLE,
    order: order, orderTree: orderTree, orderShow: orderShow, orderPart: orderPart, orderDo: orderDo, orderSlip: orderSlip, whyOrder: whyOrder,
    wrap: wrap, wrapSlip: wrapSlip, wrapSides: wrapSides, whyWrap: whyWrap, FACES: FACES,
    shadow: shadow, shadowSlip: shadowSlip, whyShadow: whyShadow, draw: draw, judgePoint: judgePoint, pointSlip: pointSlip, lineSlip: lineSlip, whyDraw: whyDraw,
    receipts: receipts, judgeWhole: judgeWhole, receiptSlip: receiptSlip, whyReceipts: whyReceipts,
    fits: fits, mixed: mixed, readFrac: readFrac, judgeFrac: judgeFrac, fitAmount: fitAmount, fitSlip: fitSlip, whyFits: whyFits, sides: sides, judgeSides: judgeSides, whySides: whySides, cans: cans, canSlip: canSlip, judgeCanDiff: judgeCanDiff, whyCans: whyCans,
    plan: plan, judgePlanSides: judgePlanSides, planSlip: planSlip, judgePlanDraw: judgePlanDraw, whyPlan: whyPlan,
    net: net, netF: netF, propMoney: propMoney, signedNum: signedNum, judgeNet: judgeNet, netSlip: netSlip, whyNet: whyNet, prop: prop, propSlip: propSlip, whyProp: whyProp,
    sci: sci, sciFront: sciFront, judgePower: judgePower, sciSlip: sciSlip, whySci: whySci, tenPow: tenPow, sup: sup, grow: grow, growSlip: growSlip, whyGrow: whyGrow, commas: commas, cover: cover, coverSlip: coverSlip, whyCover: whyCover, chance: chance, judgeChance: judgeChance, chanceSlip: chanceSlip, whyChance: whyChance, twice: twice, twiceSlip: twiceSlip, twiceNet: twiceNet, whyTwice: whyTwice, slope: slope, sg: sg, judgeSlope: judgeSlope, slopeSlip: slopeSlip, slopeNum: slopeNum, whySlope: whySlope, circle: circle, judgeCircle: judgeCircle, circleSlip: circleSlip, circleOptWhy: circleOptWhy, whyCircle: whyCircle,
    change: change, changeSlip: changeSlip, whyChange: whyChange, typedNumber: typedNumber, priceTag: priceTag, judgeMoney: judgeMoney, multText: multText, why: why, getItAlone: getItAlone,
    judgeRearr: judgeRearr, judgeNumber: judgeNumber, evalExpr: evalExpr, model: model, kindsFor: kindsFor,
    assign: assign, money: money, FORMS: FORMS,
    proportion: proportion, judgeProportion: judgeProportion, whyProportion: whyProportion,
    rule: rule, ruleSlip: ruleSlip, whyRule: whyRule, ruleText: ruleText,
    shade: shade, shadeHolds: shadeHolds, shadeSlips: shadeSlips, whyShade: whyShade, solText: solText, SIGNS: SIGNS,
    convert: convert, tileParts: tileParts, unitsOf: unitsOf, chainValue: chainValue, judgeChain: judgeChain, chainLeft: chainLeft,
    split: split, splitSlip: splitSlip, whySplit: whySplit, pythag: pythag, pythOptText: pythOptText, pythSlip: pythSlip, whyPyth: whyPyth, PYTH: PYTH,
    interest: interest, interestSlip: interestSlip, whyInterest: whyInterest, average: average, avgSlip: avgSlip, avgTotalSlip: avgTotalSlip, whyAvg: whyAvg,
    angles: angles, judgeAngleEq: judgeAngleEq, angleKey: angleKey, whyAngles: whyAngles,
    best: best, bestSlip: bestSlip, bestSaveSlip: bestSaveSlip, whyBest: whyBest, usd: usd, box: box, boxSlip: boxSlip, whyBox: whyBox,
    sameCost: sameCost, judgePlanEq: judgePlanEq, planKey: planKey, whySame: whySame,
    whyConvert: whyConvert, unitName: unitName, convText: convText, CONV: CONV, INEQ: INEQ };
  if (typeof window !== 'undefined') window.SFEqReal = api;
})();
