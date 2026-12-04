/* Two equation cards the learner DOES (Dec 2026): "Same to both sides" - pick
   each move that solves it - and "Write the equation" - build it from a real
   situation, then solve. No model call and no model number: both start from a
   day's own equation, and every key here is exact fraction arithmetic.
   No page, no DOM; window.SFEqMoves only. */
(function () {
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function fr(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  function add(x, y) { return fr(x[0] * y[1] + y[0] * x[1], x[1] * y[1]); }
  function neg(x) { return [-x[0], x[1]]; }
  function mul(x, y) { return fr(x[0] * y[0], x[1] * y[1]); }
  function inv(x) { return fr(x[1], x[0]); }
  function isZ(x) { return x[0] === 0; }
  function same(x, y) { return x[0] === y[0] && x[1] === y[1]; }
  function txt(x) { return (x[0] < 0 ? '−' : '') + Math.abs(x[0]) + (x[1] === 1 ? '' : '/' + x[1]); }

  /* "x + (-5)" and "x - (-3)" are how the model often writes a negative. */
  function clean(s) {
    return String(s == null ? '' : s).replace(/[−–]/g, '-').replace(/\s+/g, '')
      .replace(/\+\(-(\d+(?:\/\d+)?)\)/g, '-$1').replace(/-\(-(\d+(?:\/\d+)?)\)/g, '+$1');
  }
  /* One side of an equation -> [coefficient of x, constant], or null. */
  function side(s) {
    if (!s || !/^[+-]?[0-9x\/]+([+-][0-9x\/]+)*$/.test(s)) return null;
    var terms = s.match(/[+-]?[^+-]+/g), a = [0, 1], b = [0, 1];
    for (var i = 0; i < terms.length; i++) {
      var m = /^([+-]?)(\d{0,4})(x?)(?:\/(\d{1,4}))?$/.exec(terms[i]);
      if (!m || (!m[2] && !m[3]) || (m[4] !== undefined && +m[4] === 0)) return null;
      var v = fr((m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1), m[4] ? +m[4] : 1);
      if (m[3]) a = add(a, v); else b = add(b, v);
    }
    return [a, b];
  }
  function solved(e) {
    var one = [1, 1];
    return (same(e.a, one) && isZ(e.b) && isZ(e.c)) || (same(e.c, one) && isZ(e.d) && isZ(e.a));
  }
  /* "3x + 5 = 20" -> {a,b,c,d} meaning ax + b = cx + d. Declines anything else:
     brackets, powers, two letters, decimals, no single answer, already solved. */
  function parse(s) {
    var parts = clean(s).split('=');
    if (parts.length !== 2) return null;
    var l = side(parts[0]), r = side(parts[1]);
    if (!l || !r) return null;
    var e = { a: l[0], b: l[1], c: r[0], d: r[1] };
    if (same(e.a, e.c) || solved(e)) return null;
    return e;
  }
  function term(k) { var n = Math.abs(k[0]); return (n === 1 ? '' : n) + 'x' + (k[1] === 1 ? '' : '/' + k[1]); }
  function showSide(a, b) {
    if (isZ(a)) return txt(b);
    var out = (a[0] < 0 ? '−' : '') + term(a);
    if (!isZ(b)) out += (b[0] < 0 ? ' − ' : ' + ') + txt([Math.abs(b[0]), b[1]]);
    return out;
  }
  function show(e) { return showSide(e.a, e.b) + ' = ' + showSide(e.c, e.d); }
  function value(e) { return mul(add(e.d, neg(e.b)), inv(add(e.a, neg(e.c)))); }
  function solution(e) { return txt(value(e)).replace('−', '-'); }

  /* The same move on both sides. amount: "5", "3/4", or "2x" for + and −. */
  function apply(e, op, amount) {
    var m = /^([+-]?)(\d{0,4})(x?)(?:\/(\d{1,4}))?$/.exec(clean(amount));
    if (!m || (!m[2] && !m[3]) || (m[4] !== undefined && +m[4] === 0)) return null;
    var v = fr((m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1), m[4] ? +m[4] : 1);
    var o = { a: e.a, b: e.b, c: e.c, d: e.d };
    if (op === '+' || op === '-' || op === '−') {
      if (op !== '+') v = neg(v);
      if (m[3]) { o.a = add(o.a, v); o.c = add(o.c, v); } else { o.b = add(o.b, v); o.d = add(o.d, v); }
    } else {
      if (m[3] || isZ(v)) return null;
      if (op === '÷') v = inv(v); else if (op !== '×') return null;
      o.a = mul(o.a, v); o.b = mul(o.b, v); o.c = mul(o.c, v); o.d = mul(o.d, v);
    }
    var big = [o.a, o.b, o.c, o.d].some(function (x) { return Math.abs(x[0]) > 99999 || x[1] > 999; });
    return big ? null : o;
  }
  /* A shortest way to finish, as moves: used by "Show the steps" and the count. */
  function path(e) {
    var steps = [], g = 0;
    function go(op, k, isX) {
      var amount = txt(op === '+' || op === '-' ? [Math.abs(k[0]), k[1]] : k).replace('−', '-');
      if (isX) amount = (Math.abs(k[0]) === 1 ? '' : Math.abs(k[0])) + 'x' + (k[1] === 1 ? '' : '/' + k[1]);
      e = apply(e, op, amount); steps.push({ op: op, amount: amount, after: show(e) });
    }
    while (!solved(e) && g++ < 6) {
      /* x ends on the side that has it (the right, if only the right does). */
      var right = isZ(e.a);
      if (!isZ(e.a) && !isZ(e.c)) { go(e.c[0] > 0 ? '-' : '+', e.c, true); continue; }
      var k = right ? e.c : e.a, c = right ? e.d : e.b;
      if (!isZ(c)) { go(c[0] > 0 ? '-' : '+', c, false); continue; }
      if (k[1] !== 1 && Math.abs(k[0]) === 1) go('×', [k[0] * k[1], 1], false);
      else if (k[1] === 1) go('÷', k, false);
      else go('×', inv(k), false);
    }
    return steps;
  }
  function moves(e) { return path(e).length; }

  /* ── Write the equation ─────────────────────────────────────────────── */
  var UP = [
    function (p, q, r) { return { text: 'A gym charges $' + q + ' to join and $' + p + ' for each month. Maya has paid $' + r + ' in total.', x: 'the number of months', unit: 'months' }; },
    function (p, q, r) { return { text: 'A taxi ride costs $' + q + ' to start, plus $' + p + ' for each mile. The ride cost $' + r + '.', x: 'the number of miles', unit: 'miles' }; },
    function (p, q, r) { return { text: p + ' friends buy the same movie ticket and share one $' + q + ' popcorn. They pay $' + r + ' in total.', x: 'the price of one ticket in dollars', unit: 'dollars' }; },
    function (p, q, r) { return { text: 'Leo has $' + q + ' saved and adds $' + p + ' every week. He now has $' + r + '.', x: 'the number of weeks', unit: 'weeks' }; }
  ];
  var DOWN = [
    function (p, q, r) { return { text: 'Ana buys ' + p + ' tickets that cost the same, then uses a $' + q + ' coupon. She pays $' + r + '.', x: 'the price of one ticket in dollars', unit: 'dollars' }; },
    function (p, q, r) { return { text: p + ' boxes hold the same number of pencils. After ' + q + ' pencils are given away, ' + r + ' pencils are left.', x: 'the number of pencils in one box', unit: 'pencils' }; },
    function (p, q, r) { return { text: 'Sam earns the same pay for each of ' + p + ' shifts, then spends $' + q + '. He has $' + r + ' left from that pay.', x: 'the pay for one shift in dollars', unit: 'dollars' }; }
  ];
  /* px + q = r, whole numbers, p from 2 to 20, a whole answer above 0. */
  function story(e, seed) {
    if (!e || !isZ(e.c) || e.a[1] !== 1 || e.b[1] !== 1 || e.d[1] !== 1) return null;
    var p = e.a[0], q = e.b[0], r = e.d[0], v = value(e);
    if (p < 2 || p > 20 || q === 0 || Math.abs(q) > 500 || r < 1 || r > 5000 || v[1] !== 1 || v[0] < 1) return null;
    if (p === Math.abs(q) || p === r || Math.abs(q) === r) return null; /* each tile its own number */
    var h = 0, s = String(seed) + p + q + r;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    var pool = q > 0 ? UP : DOWN, t = pool[Math.abs(h) % pool.length](p, Math.abs(q), r);
    return { p: p, q: q, r: r, answer: v[0], text: t.text, x: t.x, unit: t.unit };
  }
  function key(s) { return [String(s.p), '×', 'x', s.q > 0 ? '+' : '−', String(Math.abs(s.q)), '=', String(s.r)]; }
  function tiles(s) {
    var nums = [String(s.p), String(Math.abs(s.q)), String(s.r)].sort(function (a, b) { return a - b; });
    return nums.concat(['x', '+', '−', '×', '=']);
  }
  /* Right when it uses each number once and x once, and says the same thing as
     px + q = r (any order, either way round). "x = 5" is the answer, not the
     equation, so it is not accepted. */
  function judge(list, s) {
    var want = [String(s.p), String(Math.abs(s.q)), String(s.r), 'x'].sort().join(',');
    if (list.filter(function (t) { return /^(\d+|x)$/.test(t); }).sort().join(',') !== want) return false;
    var sides = list.join(' ').split('=');
    if (sides.length !== 2) return false;
    function read(str) {
      var tk = str.trim().split(/\s+/), a = 0, b = 0, sign = 1, i = 0;
      while (i < tk.length) {
        var k = 1, hasX = false, got = false;
        while (i < tk.length && tk[i] !== '+' && tk[i] !== '−') {
          var t = tk[i];
          if (t === '×') { if (!got || !/^(\d+|x)$/.test(tk[i + 1] || '')) return null; i++; continue; }
          if (t === 'x') { if (hasX) return null; hasX = true; }
          else if (/^\d+$/.test(t)) {
            /* "3 x" and "3 × 5" multiply; "3 5" and "x 3" say nothing */
            if (got && tk[i - 1] !== '×') return null;
            k *= +t;
          } else return null;
          got = true; i++;
        }
        if (!got) return null;
        if (hasX) a += sign * k; else b += sign * k;
        if (i < tk.length) { sign = tk[i] === '+' ? 1 : -1; i++; if (i >= tk.length) return null; }
      }
      return [a, b];
    }
    var l = read(sides[0]), r = read(sides[1]);
    if (!l || !r) return false;
    var a = l[0] - r[0], b = l[1] - r[1], wb = s.q - s.r;
    return (a === s.p && b === wb) || (a === -s.p && b === -wb);
  }

  /* Which of a day's equation cards become these. Two of each at most, none
     in the first three, never two the same kind in a row. `own` is the
     question's stated answer: a card whose key disagrees is left alone. */
  function agrees(e, own) {
    var m = /^(?:x\s*=\s*)?(-?\d+)(?:\/(\d+))?$/.exec(clean(own));
    return !!m && same(fr(+m[1], m[2] ? +m[2] : 1), value(e));
  }
  function assign(cards, opts) {
    var n = 0, at = [], done = { moves: 0, write: 0 }, taken = {};
    cards.forEach(function (c, i) {
      if (!c || c.type !== 'bigequation' || c.isPretest || c.isReview || !c.q) return;
      if (++n <= 3) return;
      var e = parse(c.q.equation);
      if (e && /solve/i.test(String(c.q.question)) && agrees(e, c.q.answer)) at.push({ c: c, i: i, e: e });
    });
    /* Writing first: only px + q = r can carry it, so it takes its places
       before the moves cards, which almost any equation can. */
    ['write', 'moves'].forEach(function (k) {
      if (k === 'moves' && opts && opts.moves === false) return;
      at.forEach(function (x) {
        if (done[k] >= 2 || x.c.mode || taken[x.i - 1] || taken[x.i] || taken[x.i + 1]) return; /* never two in a row */
        if (k === 'moves' ? moves(x.e) < 2 : !story(x.e, x.c.q.equation)) return;
        x.c.mode = k; taken[x.i] = true; done[k]++;
      });
    });
    return done;
  }

  var api = { parse: parse, show: show, solution: solution, solved: solved, apply: apply, path: path, moves: moves,
              story: story, key: key, tiles: tiles, judge: judge, assign: assign };
  if (typeof window !== 'undefined') window.SFEqMoves = api;
})();
