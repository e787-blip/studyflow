/* StudyFlow: practice in the teacher's own format (Dec 2026).

   "One element, then ....., then TC - the teacher put a note on the steps: do it
   that way." The model writes new problems laid out like the teacher's worked
   example; this file keeps one only when it can PROVE every blank in it, then
   cuts the blanks itself. Nothing the model says is the answer key until the
   arithmetic, the dots or the charges check out.

   What it can prove: equations (with the line of what you do to both sides),
   substituting into a formula, and the box method. A format it cannot prove is
   not eligible, and the teacher's steps are still shown as before.

   Ionic compounds are different: the app writes those problems ITSELF, from a
   periodic table, in the order a real teacher's page used (Si ..... P, valence
   electrons, charges, swapped subscripts, name, atom count, boxed). A photo of
   handwriting reads too loosely to copy line for line - three readings of one
   page gave three different dot counts - so the notes are only asked whether
   they use that method. ES5. */
(function () {
  'use strict';

  /* symbol: [name in a compound, valence electrons]. 1 to 4 valence electrons
     give them away (charge +v); 5 to 7 take the rest of eight (charge v - 8). */
  var EL = { Li: ['Lithium', 1], Na: ['Sodium', 1], K: ['Potassium', 1], Rb: ['Rubidium', 1], Be: ['Beryllium', 2], Mg: ['Magnesium', 2],
    Ca: ['Calcium', 2], Sr: ['Strontium', 2], Ba: ['Barium', 2], Al: ['Aluminum', 3], Ga: ['Gallium', 3], Si: ['Silicon', 4],
    N: ['Nitride', 5], P: ['Phosphide', 5], As: ['Arsenide', 5], O: ['Oxide', 6], S: ['Sulfide', 6], Se: ['Selenide', 6], Te: ['Telluride', 6],
    F: ['Fluoride', 7], Cl: ['Chloride', 7], Br: ['Bromide', 7], I: ['Iodide', 7] };
  var SUP = '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079';
  var SUB = '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089';
  var ORDER = ['pair', 'valence', 'charge', 'formula', 'name', 'count'];
  var STEPS = { pair: 'Write the two elements with dots between them.', valence: 'Write each one\u2019s valence electrons.',
    charge: 'Write each one\u2019s charge.', formula: 'Swap the charge numbers to make the formula.',
    name: 'Name it: the second element ends in -ide.', count: 'Count the atoms.' };
  var CANNOT = 'Two positives or two negatives cannot bond.';
  /* in `layout` when the app, not the teacher, made the example */
  var MADE = 'Example made by StudyFlow';
  /* The owner, Dec 4: their teacher does not shorten Mg2O2 to MgO. Textbooks
     do, so a class whose notes show shortening is never given this rule. */
  var NOSHORT = 'Do not shorten the formula: write Mg\u2082O\u2082, not MgO. A charge of 1 gives no subscript (Na\u207a and Cl\u207b make NaCl). Only write formulas that follow from swapping the charge numbers; never invent one.';

  var OPLINE = /^\s*(?:[-+−*\/×÷]\s*\d+(?:\.\d+)?\s*){1,3}$/;
  var NUMBERS = /^\s*\d+(?:\.\d+)?(?:\s+\d+(?:\.\d+)?){0,5}\s*$/;
  var LABEL = /^\s*[A-Za-z]{1,8}:\s*/;

  function minus(s) { return String(s).replace(/[−–]/g, '-'); }
  function squash(lines) { return minus(lines.join('|')).replace(/\s+/g, '').toLowerCase(); }
  function same(a, b) { return Math.abs(a - b) < 1e-9; }

  function tidy(lines) {
    if (!Array.isArray(lines) || !lines.length || lines.length > 12) return null;
    var out = [], i, l;
    for (i = 0; i < lines.length; i++) {
      l = lines[i];
      if (typeof l !== 'string' || /[<>]/.test(l)) return null;
      l = l.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\t/g, '    ').replace(/[\r\n]+/g, ' ').replace(/\s+$/, '');
      if (l.length > 70) return null;
      if (l) out.push(l);
    }
    return out.length ? out : null;
  }

  /* ── a little arithmetic, never eval: this text came out of a model ───── */
  function tokens(s) {
    var out = [], re = /\s*(\d+(?:\.\d+)?|[A-Za-z]|[-+*\/^()×·÷])/y, m, at = 0, end = s.replace(/\s+$/, '').length;
    while (at < end) {
      re.lastIndex = at;
      m = re.exec(s);
      if (!m) return null;
      out.push({ t: m[1], spaced: /^\s/.test(m[0]), after: /^\s/.test(s.charAt(re.lastIndex)) });
      at = re.lastIndex;
    }
    return out;
  }
  function evaluate(s, env) {
    var t = tokens(minus(s)), i = 0, bad = false;
    if (!t || !t.length) return null;
    function peek() { return t[i] ? t[i].t : ''; }
    /* "4 x 3" is times; the x in "3x" is the unknown. */
    function timesX() {
      var k = t[i];
      return k && k.t === 'x' && k.spaced && k.after && t[i + 1] && /^[\dA-Za-z(]/.test(t[i + 1].t);
    }
    function atom() {
      var k = t[i++];
      if (!k) { bad = true; return 0; }
      if (/^\d/.test(k.t)) return parseFloat(k.t);
      if (k.t === '(') { var v = sum(); if (t[i++] === undefined || t[i - 1].t !== ')') bad = true; return v; }
      if (k.t === '-') return -atom();
      if (k.t === '+') return atom();
      if (/^[A-Za-z]$/.test(k.t) && env.hasOwnProperty(k.t)) return env[k.t];
      bad = true; return 0;
    }
    function power() { var v = atom(); if (peek() === '^') { i++; v = Math.pow(v, atom()); } return v; }
    function product() {
      var v = power(), p;
      while (t[i] && !bad) {
        p = peek();
        if (p === '*' || p === '×' || p === '·' || timesX()) { i++; v *= power(); }
        else if (p === '/' || p === '÷') { i++; v /= power(); }
        else if (p === '(' || (/^[A-Za-z]$/.test(p) && !t[i].spaced)) v *= power();
        else break;
      }
      return v;
    }
    function sum() {
      var v = product();
      while (!bad && (peek() === '+' || peek() === '-')) v = t[i++].t === '+' ? v + product() : v - product();
      return v;
    }
    var value = sum();
    return bad || i < t.length || !isFinite(value) ? null : value;
  }
  function noUnit(side) {
    var m = side.trim().match(/^(-?\d+(?:\.\d+)?)\s*(?:[A-Za-z]{2,5}|[NJWVAsmgL])(?:\/[A-Za-z]{1,4})?(?:\^\d)?$/);
    if (m && !/^-?\d+(?:\.\d+)?[a-z]$/.test(side.trim())) return m[1];
    return side;
  }
  /* The equations written on a line: "G: m = 4 kg, a = 3 m/s^2" has two. */
  function equations(line) {
    return minus(line).replace(LABEL, '').split(',').filter(function (p) { return p.indexOf('=') !== -1; })
      .map(function (p) { return p.split('=').map(function (s) { return noUnit(s).trim(); }); });
  }

  /* ── proving one problem, and cutting its blanks ─────────────────────── */
  function analyse(raw) {
    var lines = tidy(raw);
    if (!lines) return null;
    var blanks = [], cuts = lines.map(function () { return []; });
    /* `answer` differs from the text for raised numbers, shown plain in a raised box */
    function cut(i, start, text, kind, answer) { cuts[i].push({ start: start, end: start + text.length, answer: answer || text, kind: kind, up: !!answer }); }
    if (role(lines[0]) === 'pair' && lines.every(role)) {
      var roles = compoundCuts(lines, cut);
      if (!roles) return null;
      var done = finish(lines, cuts, blanks);
      if (done) done.roles = roles;
      return done;
    }

    var env = {}, i, j, k, m, re, conflict = false;
    lines.forEach(function (line) {
      if (/\?/.test(line)) return;
      equations(line).forEach(function (sides) {
        if (sides.length === 2 && /^[A-Za-z]$/.test(sides[0]) && /^-?\d+(?:\.\d+)?$/.test(sides[1])) {
          var v = parseFloat(sides[1]);
          if (env.hasOwnProperty(sides[0]) && !same(env[sides[0]], v)) conflict = true;
          env[sides[0]] = v;
        }
      });
    });
    if (conflict) return null;

    /* the box method: a row of parts, then a row for each part of the other */
    var grid = null;
    for (i = 1; i < lines.length - 1 && !grid; i++) {
      if (!NUMBERS.test(lines[i]) || !NUMBERS.test(lines[i + 1])) continue;
      var head = lines[i].trim().split(/\s+/).map(Number), rows = [];
      for (j = i + 1; j < lines.length && NUMBERS.test(lines[j]); j++) {
        var cells = lines[j].trim().split(/\s+/).map(Number);
        if (cells.length !== head.length + 1) return null;
        for (k = 0; k < head.length; k++) if (!same(cells[k + 1], cells[0] * head[k])) return null;
        rows.push(cells[0]);
      }
      grid = { from: i, to: j - 1, head: head, rows: rows };
    }
    if (grid) {
      m = minus(lines[0]).replace(LABEL, '').match(/^\s*(\d+)\s*[x×*·]\s*(\d+)\s*(?:=\s*\?)?\s*$/);
      if (!m) return null;
      var a = +m[1], b = +m[2], add = function (x, y) { return x + y; };
      var hs = grid.head.reduce(add, 0), rs = grid.rows.reduce(add, 0);
      if (!((hs === a && rs === b) || (hs === b && rs === a))) return null;
      var last = equations(lines[lines.length - 1]);
      if (last.length && !same(evaluate(last[0][last[0].length - 1], env) || 0, a * b)) return null;
    }

    for (i = 0; i < lines.length; i++) {
      var line = lines[i], flat = minus(line);
      var inGrid = grid && i >= grid.from && i <= grid.to;
      if (inGrid) {
        re = /\d+(?:\.\d+)?/g;
        while ((m = re.exec(line))) cut(i, m.index, m[0], 'number');
        continue;
      }
      if (OPLINE.test(line)) {
        var ops = flat.match(/[-+*\/×÷]\s*\d+(?:\.\d+)?/g);
        var before = null, after = null;
        for (j = i - 1; j >= 0 && !before; j--) before = equations(lines[j])[0] || null;
        for (j = i + 1; j < lines.length && !after; j++) after = equations(lines[j])[0] || null;
        if (!before || !after) return null;
        var one = ops[0].replace(/\s/g, '');
        if (!ops.every(function (o) { return o.replace(/\s/g, '') === one; })) return null;
        var op = one.charAt(0), n = parseFloat(one.slice(1));
        var was = evaluate(before[before.length - 1], env), is = evaluate(after[after.length - 1], env);
        if (was === null || is === null) return null;
        var got = op === '+' ? was + n : op === '-' ? was - n : (op === '/' || op === '÷') ? was / n : was * n;
        if (!same(got, is)) return null;
        re = /[-+−*\/×÷]\s*\d+(?:\.\d+)?/g;
        while ((m = re.exec(line))) {
          /* adding or subtracting is a choice to make; the divide sign is shown */
          if (/^[-+−]/.test(m[0])) cut(i, m.index, m[0], 'op');
          else { var num = m[0].match(/\d+(?:\.\d+)?$/)[0]; cut(i, m.index + m[0].length - num.length, num, 'number'); }
        }
        continue;
      }
      var eqs = equations(line);
      if (eqs.length && !/\?/.test(line)) {
        for (j = 0; j < eqs.length; j++) {
          var values = eqs[j].map(function (s) { return evaluate(s, env); });
          for (k = 0; k < values.length; k++) if (values[k] === null || !same(values[k], values[0])) return null;
        }
      }
      if (i === 0) continue;                       // the problem itself
      if (!eqs.length) { if (/\d/.test(line) && !/\?/.test(line)) return null; continue; }
      if (/\?/.test(line)) continue;
      if (/^\s*check\b/i.test(line)) {
        re = /\(\s*([-+−]?\d+(?:\.\d+)?)\s*\)/g;
        while ((m = re.exec(line))) cut(i, m.index + m[0].indexOf(m[1]), m[1], 'number');
        continue;
      }
      var label = line.match(LABEL), from = label ? label[0].length : 0;
      re = /\d+(?:\.\d+)?/g;
      re.lastIndex = from;
      while ((m = re.exec(line))) {
        var start = m.index, end = start + m[0].length;
        if (line.charAt(end) && /[A-Za-z(]/.test(line.charAt(end))) continue;   // a coefficient: 3x
        if (line.charAt(start - 1) === '^') continue;                           // a power in a unit
        var sign = line.slice(0, start).match(/(?:^|[=(:])\s*([-+−])\s*$/);
        var s0 = sign ? start - (line.slice(0, start).length - line.slice(0, start).lastIndexOf(sign[1])) : start;
        cut(i, s0, line.slice(s0, end), 'number');
      }
    }
    return finish(lines, cuts, blanks);
  }

  /* ── ionic compounds ─────────────────────────────────────────────────── */
  function asc(s) {
    return String(s).replace(new RegExp('[' + SUP + ']', 'g'), function (c) { return String(SUP.indexOf(c)); })
      .replace(new RegExp('[' + SUB + ']', 'g'), function (c) { return String(SUB.indexOf(c)); })
      .replace(/\u207a/g, '+').replace(/[\u207b\u2212\u2013]/g, '-');
  }
  function up(n) { return String(n).split('').map(function (d) { return d === '+' ? '\u207a' : d === '-' ? '\u207b' : SUP.charAt(+d); }).join(''); }
  function down(n) { return n === 1 ? '' : SUB.charAt(n); }
  function metal(x) { return EL[x][1] <= 4; }
  function size(x) { return metal(x) ? EL[x][1] : 8 - EL[x][1]; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function shares(x, y) { return gcd(size(x), size(y)) !== 1; }
  function unshortened(method) { return (method.rules || []).join(' ').indexOf('Do not shorten') !== -1; }
  function pairOf(line) { var m = String(line).trim().match(/^([A-Z][a-z]?)\s*\S*?\s*([A-Z][a-z]?)$/); return m && EL[m[1]] && EL[m[2]] ? [m[1], m[2]] : null; }
  /* What each line of the teacher's layout says, worked out from the elements. */
  function expected(r, x, y) {
    var a = size(x), b = size(y);
    if (r === 'pair') return x + ' ..... ' + y;
    if (r === 'valence') return x + up(EL[x][1]) + '    ' + y + up(EL[y][1]);
    if (r === 'charge') return x + (a === 1 ? '' : up(a)) + up('+') + '    ' + y + (b === 1 ? '' : up(b)) + up('-');
    if (r === 'formula') return x + down(b) + y + down(a);
    if (r === 'name') return EL[x][0] + ' ' + EL[y][0];
    return (a + b) + ' atoms';
  }
  /* A page that lists Si4P3 beside Si3P4 (the first try, then the swap) gets
     read as two right answers; this says which one is. */
  function swapRule(x, y) {
    var right = expected('formula', x, y), wrong = x + down(size(x)) + y + down(size(y));
    return right === wrong ? null : 'The charge numbers swap places: write ' + right + ', not ' + wrong + '. Never show the other as a right answer.';
  }
  function role(line) {
    var s = String(line).trim();
    if (/^[A-Z][a-z]?\s*[.\u2022\u00b7]{2,}\s*[A-Z][a-z]?$/.test(s)) return 'pair';
    if (new RegExp('^[A-Z][a-z]?[' + SUP + ']\\s+[A-Z][a-z]?[' + SUP + ']$').test(s)) return 'valence';
    if (new RegExp('^[A-Z][a-z]?[' + SUP + ']?[\u207a\u207b]\\s+[A-Z][a-z]?[' + SUP + ']?[\u207a\u207b]$').test(s)) return 'charge';
    if (new RegExp('^[A-Z][a-z]?[' + SUB + ']?[A-Z][a-z]?[' + SUB + ']?$').test(s)) return 'formula';
    if (/^[A-Z][a-z]+ [A-Z][a-z]+ide$/.test(s)) return 'name';
    if (/^\d+ atoms$/.test(s)) return 'count';
    if (/^(Can|Cannot) bond$/.test(s)) return 'bond';
    return null;
  }
  /* Cuts the blanks only if every line is what chemistry says it must be. */
  function compoundCuts(lines, cut) {
    var roles = lines.map(role), m = lines[0].trim().match(/^([A-Z][a-z]?)\s*\S*?\s*([A-Z][a-z]?)$/);
    if (!m) return null;
    var x = m[1], y = m[2], i, last = 0, line, re, found, k;
    if (!EL[x] || !EL[y]) return null;
    if (roles[1] === 'bond') {
      if (lines.length !== 2 || lines[1] !== (metal(x) === metal(y) ? 'Cannot bond' : 'Can bond')) return null;
      cut(1, 0, lines[1], 'bond');
      return roles;
    }
    if (!metal(x) || metal(y)) return null;
    for (i = 1; i < lines.length; i++) {
      var at = ORDER.indexOf(roles[i]);
      if (at <= last) return null;
      last = at;
      line = lines[i];
      if (line.replace(/\s+/g, '') !== expected(roles[i], x, y).replace(/\s+/g, '')) return null;
      if (roles[i] === 'valence' || roles[i] === 'charge') {
        re = new RegExp('[' + SUP + '\u207a\u207b]+', 'g');
        while ((found = re.exec(line))) {
          cut(i, found.index, found[0], roles[i] === 'charge' ? 'charge' : 'number', asc(found[0]));
        }
      } else if (roles[i] === 'count') cut(i, 0, line.match(/^\d+/)[0], 'number');
      else { k = line.match(/^\s*/)[0].length; cut(i, k, line.slice(k), roles[i]); }
    }
    return roles.indexOf('formula') !== -1 || roles.indexOf('name') !== -1 ? roles : null;
  }

  function finish(lines, cuts, blanks) {
    var parts = lines.map(function (line, i) {
      var out = [], at = 0;
      cuts[i].sort(function (a, b) { return a.start - b.start; }).forEach(function (c) {
        if (c.start < at) return;
        if (c.start > at) out.push({ text: line.slice(at, c.start) });
        out.push({ blank: blanks.length });
        blanks.push({ answer: c.answer, kind: c.kind, up: c.up });
        at = c.end;
      });
      if (at < line.length) out.push({ text: line.slice(at) });
      return out;
    });
    return blanks.length ? { lines: lines, parts: parts, blanks: blanks } : null;
  }

  /* ── the teacher's layout ────────────────────────────────────────────── */
  /* The shape of a line with its values taken out. */
  function shape(line) {
    return minus(line).replace(/([=(:])\s*[-+]\s*(?=\d)/g, '$1').replace(/\d+(?:\.\d+)?/g, '#').replace(/[-+]/g, '~').replace(/\s+/g, '')
      .replace(/(?:\(#\)~?)+(?==)/g, '(#)');
  }
  function eligible(method) {
    if (!method || method.kind === 'writing' || method.kind === 'presenting') return false;
    return !!analyse(method.example);
  }
  function matches(lines, patterns) {
    return patterns.some(function (p) {
      return p.length === lines.length && p.every(function (l, i) { return shape(l) === shape(lines[i]); });
    });
  }

  /* The proved problems out of a list of {lines} - a model reply, or a stored
     plan, which is only as good as whatever wrote it. */
  function keep(list, method) {
    if (!eligible(method) || !Array.isArray(list)) return [];
    var own = tidy(method.example), mine = analyse(own), ions = !!mine.roles;
    var choices = ions && (method.rules || []).join(' ').indexOf('cannot bond') !== -1;
    var seen = {}, out = [];
    seen[squash(own)] = true;
    list.forEach(function (item) {
      var cand = tidy(item && item.lines);
      if (!cand || out.length >= 40 || seen[squash(cand)]) return;
      var got = analyse(cand);
      if (!got) return;
      if (ions) {
        if (!got.roles || !(got.roles[1] === 'bond' ? choices : got.roles.join() === mine.roles.join())) return;
        var two = pairOf(cand[0]);
        if (got.roles[1] !== 'bond' && !unshortened(method) && shares(two[0], two[1])) return;
      } else if (got.roles || !matches(cand, [own])) return;
      seen[squash(cand)] = true;
      out.push({ lines: cand });
    });
    return out;
  }

  /* ── do the notes use the ionic method, and writing its problems ─────── */
  function fromText(notes, loose) {
    var n = asc(String(notes || '')).replace(/[\\$_{}^*`]/g, '').replace(/[\u2022\u00b7]/g, '.').replace(/\u2026/g, '...');
    var tight = n.replace(/\s+/g, ''), re = /\b([A-Z][a-z]?)(?: ?[+-]?\d?[+-]?)?[ \t]*(?:\.[ \t]*){2,}([A-Z][a-z]?)(?![a-z])/g;
    var best = null, m, x, y, t, seen = [];
    /* every pair of elements written together: joined by dots, and in typed
       words (never in notes alone) also written with their charges */
    var pairs = [];
    while ((m = re.exec(n))) pairs.push([m[1], m[2]]);
    if (loose) {
      var charged = /\b([A-Z][a-z]?) ?(?:\d?\+|\+\d?)[ ,]+(?:and |with )?([A-Z][a-z]?) ?(?:\d?-|-\d?)/g;
      while ((m = charged.exec(n))) pairs.push([m[1], m[2]]);
    }
    /* Only words about the formula: "lowest energy level" and "reduction" are
       ordinary chemistry, not an instruction to shorten. */
    var shortens = /\b(?:simplify|reduce)\s+(?:the\s+|your\s+|each\s+)?(?:formulas?|subscripts?|ratio|it\b|them\b)|\b(?:always|then|and)\s+(?:simplify|reduce)\b|\blowest\s+(?:terms|ratio|whole)|\bsimplest\s+(?:ratio|form|formula)|\bif possible,? (?:simplify|reduce)|\b(?:simplify|reduce)\s+if\b/i
      .test(n.replace(/\b(?:not|never|don'?t)\s+(?:\w+\s+)?(?:simplify|reduce)(?:\s+(?:the\s+)?\w+)?/gi, ''));
    /* ...or a pair is written shortened somewhere */
    pairs.forEach(function (two) {
      x = two[0]; y = two[1];
      if (!EL[x] || !EL[y]) return;
      if (!metal(x)) { t = x; x = y; y = t; }
      if (!metal(x) || metal(y) || !shares(x, y)) return;
      var g = gcd(size(x), size(y));
      if (tight.indexOf(x + (size(y) / g > 1 ? size(y) / g : '') + y + (size(x) / g > 1 ? size(x) / g : '')) !== -1) shortens = true;
    });
    pairs.forEach(function (two) {
      x = two[0]; y = two[1];
      if (!EL[x] || !EL[y]) return;
      if (!metal(x)) { t = x; x = y; y = t; }
      if (!metal(x) || metal(y) || (shortens && shares(x, y))) return;
      seen.push(x + ' ' + y);
      var f = tight.indexOf(asc(expected('formula', x, y))) !== -1;
      var named = new RegExp(EL[x][0].replace('Aluminum', 'Alumini?um') + '\\s+' + EL[y][0].replace('Sulf', 'Sul(?:f|ph)'), 'i').test(n);
      var val = new RegExp('\\b' + y + ' ?\\+?' + EL[y][1] + '(?!\\d)').test(n);
      var score = (f || named ? 4 : 0) + (f ? 1 : 0) + (named ? 1 : 0) + (val ? 2 : 0);
      if ((f || named) && (!best || score > best.score)) best = { x: x, y: y, f: f, named: named, score: score, val: val };
    });
    if (!best) return null;
    var anyVal = best.val;
    var roles = ['pair'];
    if (anyVal) roles.push('valence');
    if (/[A-Z][a-z]? ?(?:[+-]\d|\d?[+-])/.test(n)) roles.push('charge');
    if (best.f) roles.push('formula');
    if (best.named) roles.push('name');
    if (/\d+\s*atoms?\b/i.test(n)) roles.push('count');
    var rules = [];
    if (/\bbox(?:ed|ing)?\b/i.test(n)) rules.push('Box the formula' + (roles.indexOf('count') !== -1 ? ', name and atom count.' : ' and name.'));
    if (/(cannot|can't|can not)\s+bond/i.test(n)) rules.push(CANNOT);
    if (swapRule(best.x, best.y)) rules.push(swapRule(best.x, best.y));
    if (!shortens) rules.push(NOSHORT);
    return { topic: 'Ionic bonding', kind: 'showing_work', steps: roles.map(function (r) { return STEPS[r]; }), rules: rules, layout: '',
      example: roles.map(function (r) { return expected(r, best.x, best.y); }), quote: '', skip: seen };
  }

  /* Typed words are looser than a page of notes: symbols in lowercase, no
     dots. Capitals are put back only where a symbol is plainly one. */
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function tidyTyped(typed) {
    var metals = 'li|na|rb|be|mg|ca|sr|ba|al|ga|si|k', non = 'as|se|te|cl|br|n|p|o|s|f|i', any = metals + '|' + non;
    return asc(String(typed || '')).replace(/\u2026/g, '...')
      .replace(new RegExp('\\b(' + any + ')\\s*((?:\\.\\s*){2,})(' + any + ')\\b', 'gi'), function (all, x, dots, y) { return capital(x) + ' ' + dots.trim() + ' ' + capital(y); })
      .replace(new RegExp('\\b(' + any + ')(?= ?[+-]\\d\\b| ?\\d[+-])', 'gi'), capital)
      .replace(new RegExp('\\b(' + metals + ')(\\d?)(' + non + ')(\\d?)\\b', 'gi'), function (all, x, a, y, b) { return a || b ? capital(x) + a + capital(y) + b : all; });
  }
  /* "My teacher does criss cross": the method named, with no pair written. */
  function described(typed) {
    var s = String(typed).toLowerCase();
    if (!/criss[\s-]?cross|swap(?:ping)? (?:the )?charge|cross(?:ing)? (?:over )?the charge/.test(s) || !/ionic|\bions?\b|charge|\bbond/.test(s)) return null;
    var keeps = /\b(?:do not|don'?t|never|no) (?:\w+ )?(?:shorten|simplify|reduce)/.test(s);
    var roles = ['pair'];
    if (/valence/.test(s)) roles.push('valence');
    roles.push('charge', 'formula');
    if (/\bname|-ide\b/.test(s)) roles.push('name');
    if (/count[^.]{0,12}atoms|number of atoms|how many atoms/.test(s)) roles.push('count');
    var rules = [];
    if (/\bbox/.test(s)) rules.push('Box the formula' + (roles.indexOf('count') !== -1 ? ', name and atom count.' : '.'));
    if (/(cannot|can'?t|can not)\s+bond/.test(s)) rules.push(CANNOT);
    rules.push(swapRule('Mg', 'N'));
    if (keeps) rules.push(NOSHORT);
    return { topic: 'Ionic bonding', kind: 'showing_work', rules: rules, layout: MADE, quote: '', skip: [],
      steps: roles.map(function (r) { return r === 'pair' ? 'Start with the two elements.' : STEPS[r]; }),
      example: roles.map(function (r) { return expected(r, 'Mg', 'N'); }) };
  }
  /* The notes (with whatever was typed after them), then the typed words on
     their own, read more loosely. */
  function compound(notes, typed) {
    var t = tidyTyped(typed);
    var found = fromText(String(notes || '') + '\n' + t, false);
    if (found || !t.trim()) return found;
    return fromText(t, true) || described(t);
  }

  /* Every element pair the layout can be asked about, two full problems then
     one "can they bond" where the teacher gave that rule. */
  function generate(method) {
    var got = method && analyse(method.example);
    if (!got || !got.roles) return [];
    var own = tidy(method.example), si = /\bSi\b/.test(own[0]);
    var metals = ['Mg', 'Al', 'Ca', 'Na', 'Ga', 'K', 'Ba', 'Li', 'Sr', 'Be', 'Rb'], non = ['N', 'S', 'P', 'Cl', 'O', 'F', 'Te', 'Br', 'As', 'I', 'Se'];
    if (si) metals.splice(1, 0, 'Si');
    var strong = [], rest = [], i, j;
    /* walked on a diagonal so neighbouring problems share no element */
    for (j = 0; j < non.length; j++) for (i = 0; i < metals.length; i++) {
      var x = metals[i], y = non[(i + j) % non.length];
      if (x === 'Si' && y !== 'N' && y !== 'P') continue;
      if ((!unshortened(method) && shares(x, y)) || own[0].indexOf(x + ' ..... ' + y) === 0 || (method.skip || []).indexOf(x + ' ' + y) !== -1) continue;
      (size(x) > 1 && size(y) > 1 ? strong : rest).push([x, y]);
    }
    var full = [], k = 0;
    while (full.length < 24 && (strong.length || rest.length)) {
      var from = (k++ % 3 !== 2 && strong.length) || !rest.length ? strong : rest;
      full.push(from.shift());
    }
    var write = function (pair) { return { lines: got.roles.map(function (r) { return expected(r, pair[0], pair[1]); }) }; };
    var out = full.map(write);
    if ((method.rules || []).join(' ').indexOf('cannot bond') === -1) return out;
    var quick = [['Na', 'Mg'], ['Ca', 'Br'], ['O', 'Cl'], ['K', 'S'], ['Al', 'Ca'], ['Li', 'O'], ['N', 'F'], ['Ba', 'I'], ['K', 'Na'], ['Mg', 'F'], ['S', 'O'], ['Na', 'Cl']];
    var mixed = [];
    for (i = 0, j = 0; i < out.length; i++) {
      mixed.push(out[i]);
      if (i % 2 && j < quick.length) {
        var q = quick[j++];
        mixed.push({ lines: [q[0] + ' ..... ' + q[1], metal(q[0]) === metal(q[1]) ? 'Cannot bond' : 'Can bond'] });
      }
    }
    return mixed;
  }

  /* The first {...} that closes: the model sometimes adds second thoughts after. */
  function firstObject(text) {
    var from = text.indexOf('{'), depth = 0, inside = false, i, c;
    for (i = from; from !== -1 && i < text.length; i++) {
      c = text.charAt(i);
      if (inside) { if (c === '\\') i++; else if (c === '"') inside = false; }
      else if (c === '"') inside = true;
      else if (c === '{') depth++;
      else if (c === '}' && !--depth) return text.slice(from, i + 1);
    }
    return '';
  }
  function judge(raw, method) {
    var o = null;
    try { o = JSON.parse(firstObject(String(raw == null ? '' : raw))); } catch (e) { return []; }
    return keep(o && o.problems, method);
  }

  function prompt(method, subject) {
    return 'WRITE PRACTICE PROBLEMS EXACTLY THE TEACHER\'S WAY.\n' +
      'SUBJECT: ' + String(subject || '').replace(/\s+/g, ' ').substring(0, 80) + '\nTOPIC: ' + String(method.topic || '') +
      '\nTHE TEACHER\'S STEPS:\n' + (method.steps || []).map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n') +
      '\nTHE TEACHER\'S WORKED EXAMPLE, line by line:\n<<<\n' + (method.example || []).join('\n') + '\n>>>\n' +
      'As one problem in your JSON it would be:\n' + JSON.stringify({ lines: tidy(method.example) || [] }) + '\n' +
      'So every problem has exactly ' + ((tidy(method.example) || []).length || 1) + ' string(s) in "lines", each a whole line: whatever shares a line in\n' +
      'the example (two elements, two sides) shares it in yours.\n\n' +
      'Write 8 NEW problems of the same kind with different values. Each is a COMPLETE, correct, finished solution\n' +
      'laid out exactly like the example: the same lines in the same order, with the same labels, symbols, marks and\n' +
      'spacing. Only the values change.\n' +
      'No notes, corrections or extra lines. Use whole numbers that come out evenly. Never reuse the example.\n' +
      'Check each one before you write it.\n' +
      'Return ONLY JSON: {"problems":[{"lines":[""]}]}';
  }

  function read(method, subject, ms) {
    /* ionic compounds are written here, not asked for */
    if (generate(method).length) return Promise.resolve(keep(generate(method), method));
    return new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () { if (!settled) { settled = true; reject(new Error('timeout')); } }, ms || 30000);
      function done(err, v) {
        if (settled) return;
        settled = true; clearTimeout(timer);
        if (err) reject(err); else resolve(v);
      }
      (window.SFAuth ? SFAuth.apiFetch : fetch)('api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt(method, subject) })
      })
      .then(function (r) { return r.json(); })
      .then(function (data) { done(null, judge((data && (data.result || data.plan)) || '', method)); })
      .catch(function (e) { done(e || new Error('failed')); });
    });
  }

  /* Is what was typed this blank's answer? */
  function grade(blank, typed) {
    var kind = blank.kind, raw = String(typed == null ? '' : typed);
    if (kind === 'bond') return raw.toLowerCase().replace(/\s+/g, ' ').replace("can't", 'cannot').trim() === blank.answer.toLowerCase();
    if (kind === 'name') {
      var word = function (x) { return String(x).toLowerCase().replace(/\s+/g, ' ').trim().replace('aluminium', 'aluminum').replace('sulphide', 'sulfide'); };
      return word(raw) === word(blank.answer);
    }
    var t = asc(raw).replace(/[\s()_]/g, ''), a = asc(blank.answer).replace(/[\s_]/g, '');
    if (!t) return false;
    if (kind === 'formula') return t.toLowerCase() === a.toLowerCase();
    if (kind === 'op') return t.replace(/^\u00f7/, '/') === a;
    if (kind === 'charge') {
      /* "+3" and "3+" are the same charge; the teacher writes both */
      var norm = function (s) {
        var m = s.match(/^(\d?)([-+])$/), n = m && m[1], sign = m && m[2];
        if (!m) { m = s.match(/^([-+])(\d?)$/); if (!m) return ''; sign = m[1]; n = m[2]; }
        return sign + (n || '1');
      };
      return norm(t) !== '' && norm(t) === norm(a);
    }
    return /^[-+]?\d*\.?\d+$/.test(t) && same(parseFloat(t), parseFloat(a));
  }

  window.SFWay = {
    MADE: MADE, eligible: eligible, compound: compound, generate: generate, prompt: prompt, judge: judge, keep: keep, read: read, grade: grade,
    parts: function (p) { var a = analyse(p && p.lines); return a ? a.parts : []; },
    blanks: function (p) { var a = analyse(p && p.lines); return a ? a.blanks : []; },
    roles: function (p) { var a = analyse(p && p.lines); return (a && a.roles) || []; }
  };
})();
