/* New question types from the StudyFlow 6 a.m. run. One entry per new type,
   added to the front; never remove older ones.
   { date: 'YYYY-MM-DD', id: 'typeid', name: '', what: '', graded: '', subjects: '',
     sample: { chip: '', lesson: '', diff: 'Medium', stem: '', hint: '', why: '' },
     draw: function (card, sample, tools) {} }
   draw fills card.body, then either calls card.grade(ok, answerText, why) on a
   tap, or card.needsCheck(fn) + card.ready(true). tools: esc, $, $all,
   optionsHtml, wireOptions, shuffle, insertAt, reduced. */
window.SF_SCHEDULED = [
  {
    date: '2027-01-01', id: 'passfail', name: 'Pass or fail?',
    what: 'A label and a limit, like "rice, 800 g, percent error 4% or less". Work out how far off it may be, type the smallest and biggest bag that pass and see them on a number line, choose which number the error is measured against, type one real bag\'s percent error, then pass or fail it.',
    graded: 'On the phone, every number made by the app. Each usual slip gets its own line: the percent typed as grams, grams typed as a percent, or dividing by the bag instead of the label. With a teacher\'s method it keeps only the answers.',
    subjects: 'Maths lessons on percent error (7.RP.A.3). Everyday use: checking packages, parts and measurements. No study has tested this exact card.',
    sample: { chip: 'Pass or fail?', lesson: 'Percent error', diff: 'Medium',
      stem: 'A bag of rice is labelled 800 g. It passes the check if its percent error is 4% or less.',
      hint: 'Percent error compares how far off something is with what it should be.',
      why: '4% of 800 g is 32 g, so 768 to 832 g passes. This one is 36 g off: 36 ÷ 800 = 0.045, which is 4.5%, more than 4%, so it fails.',
      label: 800, limit: 4, got: 764, unit: 'g' },
    draw: function (card, s, t) {
      var allow = s.label * s.limit / 100, pct = Math.abs(s.got - s.label) * 100 / s.label;
      var row = function (id, label, unit) { return '<label class="pf-row" for="' + id + '"><span>' + t.esc(label) + '</span><input class="input" id="' + id + '" inputmode="decimal" autocomplete="off"><span>' + t.esc(unit) + '</span></label>'; };
      card.body.innerHTML = '<style>.pf-row{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-weight:600}.pf-row input{width:96px;min-width:0}.pf-two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}</style>' +
        row('pf-lo', 'Smallest that passes', s.unit) + row('pf-hi', 'Biggest that passes', s.unit) +
        '<p class="sub">One bag really weighs ' + t.esc(s.got) + ' ' + t.esc(s.unit) + '. Which number is its error measured against?</p>' +
        '<div class="pf-two"><button type="button" class="tile" data-g="base" data-v="1">' + t.esc(s.label) + ' g, the label</button><button type="button" class="tile" data-g="base" data-v="0">' + t.esc(s.got) + ' g, the bag</button></div>' +
        row('pf-pc', 'Its percent error', '%') +
        '<div class="pf-two"><button type="button" class="tile" data-g="say" data-v="1">It passes</button><button type="button" class="tile" data-g="say" data-v="0">It fails</button></div>';
      var pick = { base: null, say: null }, boxes = t.$all('input', card.body);
      var check = function () { card.ready(pick.base !== null && pick.say !== null && boxes.every(function (b) { return b.value.trim(); })); };
      boxes.forEach(function (b) { b.addEventListener('input', check); });
      t.$all('button.tile', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          var g = b.getAttribute('data-g'); pick[g] = b.getAttribute('data-v') === '1';
          t.$all('button.tile[data-g="' + g + '"]', card.body).forEach(function (o) { o.classList.toggle('sel', o === b); o.setAttribute('aria-pressed', String(o === b)); });
          check();
        });
      });
      card.needsCheck(function () {
        var num = function (i) { return parseFloat(boxes[i].value.replace(/[%,g\s]/g, '')); };
        var good = [num(0) === s.label - allow, num(1) === s.label + allow, num(2) === pct];
        boxes.forEach(function (b, i) { b.classList.add(good[i] ? 'right' : 'wrong'); b.disabled = true; });
        var ok = good[0] && good[1] && good[2] && pick.base === true && pick.say === (pct <= s.limit);
        t.$all('button.tile', card.body).forEach(function (b) {
          var g = b.getAttribute('data-g'), v = b.getAttribute('data-v') === '1', right = g === 'base' ? v : v === (pct <= s.limit);
          b.classList.remove('sel'); if (right) b.classList.add('right'); else if (v === pick[g]) b.classList.add('wrong'); b.disabled = true;
        });
        card.grade(ok, (s.label - allow) + ' to ' + (s.label + allow) + ' g pass; this one is ' + pct + '% off', s.why);
      });
    }
  },
  {
    date: '2027-01-01', id: 'cuttri', name: 'Cut into triangles',
    what: 'A real polygon drawn with its true angles, one of them x. Tap the far corners to cut it into triangles from one corner, type what all the angles add to, then find x.',
    graded: 'On the phone. Every angle is made by the app and the drawing has exactly those angles. A next-door corner is explained, and n × 180 is answered by name. With a teacher\'s method there is no cutting, just x.',
    subjects: 'Maths lessons on the angles of polygons (usually grade 8 or geometry; solving for the angle is 7.G.B.5). No study has tested this exact card.',
    sample: { chip: 'Missing angle', lesson: 'Polygon angles', diff: 'Medium',
      stem: 'A pentagon-shaped garden bed has 5 corners. One angle is missing.',
      hint: 'Find what all the angles add to before you look for the missing one.',
      why: 'Two cuts from one corner make 3 triangles, so the pentagon has 3 × 180 = 540°. The others add to 418°, so x = 122°.',
      pts: [[60, 190], [240, 190], [280, 90], [165, 20], [30, 85]] },
    draw: function (card, s, t) {
      var P = s.pts, n = P.length, A = P.map(function (p, i) {
        var a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]];
        return Math.round(Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(u[0], u[1]) / Math.hypot(v[0], v[1])) * 180 / Math.PI);
      });
      var sum = (n - 2) * 180, miss = 3; A[miss] += sum - A.reduce(function (x, y) { return x + y; }, 0);
      var x = A[miss], cut = [];
      var why = 'Two cuts from one corner make 3 triangles, so the pentagon has 3 × 180 = ' + sum + '°. The others add to ' + (sum - x) + '°, so x = ' + x + '°.';
      card.body.innerHTML = '<style>.ct-s{display:block;width:100%;max-width:340px;height:auto;margin:0 auto 10px;overflow:visible}.ct-s text{fill:currentColor;font-size:14px;font-weight:600}.ct-s path{fill:none;stroke:currentColor;stroke-width:2}.ct-s path.c{stroke:#3567e0}.ct-s g{cursor:pointer}.ct-s circle.d{fill:#3567e0;opacity:.35}.ct-s g.on circle.d{opacity:1}.ct-row{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-weight:600}.ct-row input{width:96px;min-width:0}</style>' +
        '<p class="sub">Tap each corner you can cut to from the bottom-left one.</p><div class="ct-h"></div>' +
        '<label class="ct-row" for="ct-sum">All the angles add to <input class="input" id="ct-sum" inputmode="numeric" autocomplete="off">°</label>' +
        '<label class="ct-row" for="ct-ans">x = <input class="input" id="ct-ans" inputmode="numeric" autocomplete="off">°</label>';
      var host = t.$('.ct-h', card.body), boxes = t.$all('input', card.body), cx = 0, cy = 0;
      P.forEach(function (p) { cx += p[0] / n; cy += p[1] / n; });
      var check = function () { card.ready(cut.length === n - 3 && boxes.every(function (b) { return b.value.trim(); })); };
      var draw = function (focus) {
        var d = 'M' + P.map(function (p) { return p.join(' '); }).join('L') + 'Z', g = '';
        cut.forEach(function (j) { g += '<path class="c" d="M' + P[0].join(' ') + 'L' + P[j].join(' ') + '"/>'; });
        P.forEach(function (p, j) {
          var dx = cx - p[0], dy = cy - p[1], len = Math.hypot(dx, dy), k = j ? 1 : -0.8;
          g += '<text text-anchor="middle" x="' + (p[0] + dx / len * 30 * k) + '" y="' + (p[1] + dy / len * 26 * k + 5) + '">' + (j === miss ? 'x' : A[j] + '°') + '</text>';
          if (j >= 2 && j <= n - 2) g += '<g data-j="' + j + '" tabindex="0" role="button" aria-label="Cut to corner ' + (j + 1) + '"' + (cut.indexOf(j) >= 0 ? ' class="on"' : '') + '><circle cx="' + p[0] + '" cy="' + p[1] + '" r="22" fill="transparent"/><circle class="d" cx="' + p[0] + '" cy="' + p[1] + '" r="8"/></g>';
        });
        host.innerHTML = '<svg class="ct-s" viewBox="-10 -10 330 240"><path d="' + d + '"/>' + g + '</svg>';
        t.$all('g[data-j]', host).forEach(function (el) {
          var go = function () { var j = +el.getAttribute('data-j'); if (cut.indexOf(j) < 0) cut.push(j); draw(j); check(); };
          el.addEventListener('click', go);
          el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } });
        });
        if (focus !== undefined && host.querySelector('g[data-j="' + focus + '"]')) host.querySelector('g[data-j="' + focus + '"]').focus({ preventScroll: true });
      };
      draw();
      boxes.forEach(function (b) { b.addEventListener('input', check); });
      card.needsCheck(function () {
        var good = [parseFloat(boxes[0].value) === sum, parseFloat(boxes[1].value) === x];
        boxes.forEach(function (b, i) { b.classList.add(good[i] ? 'right' : 'wrong'); b.disabled = true; });
        card.grade(good[0] && good[1], sum + '° in all, x = ' + x + '°', why);
      });
    }
  },
  {
    date: '2026-12-31', id: 'samebill', name: 'Same bill?',
    what: 'A real order written as maths, like 3(p + 5) + 4p, and a friend\'s shorter way of writing it. Try prices until you know if the two always give the same total. The usual mistake, 22p, matches at exactly $1. Then type the shortest true line, and find the price from a bill.',
    graded: 'On the phone, every number made by the app. One match is never accepted as proof. A wrong short line is answered with money: "Try p = 10: the order is $85, and yours says $220." 15 + 7p counts the same as 7p + 15.',
    subjects: 'Maths days on like terms and the distributive property (6.EE.A.3, 6.EE.A.4, 7.EE.A.1). Everyday use: group orders, coupons, fencing. No study has tested this exact card.',
    sample: { chip: 'Same bill?', lesson: 'Combining like terms', diff: 'Medium',
      stem: 'A sandwich costs p dollars and a drink $5. 3 friends each buy both, then share 4 more sandwiches.',
      hint: 'One price that agrees is not enough. Try a few, and try a big one.',
      why: 'The 3 goes with both things in the brackets: 3p + 15. With 4p more that is 7p + 15. It is not 22p: the 15 does not change with the price. At $14 that is $113.' },
    draw: function (card, s, t) {
      var all = true, tries = 0, x = 1, rows = [];
      var A = function (p) { return 7 * p + 15; }, B = function (p) { return 22 * p; };
      var css = '.sbx{max-width:460px}.sbx-t{display:grid;grid-template-columns:52px 1.4fr 24px 1fr;font-variant-numeric:tabular-nums;margin-bottom:10px}.sbx-t>*{min-height:32px;display:flex;align-items:center}.sbx-t>.h{align-items:flex-start;flex-direction:column;font-weight:650;white-space:nowrap;padding-bottom:6px}.sbx-t small{font-weight:400;font-size:12px;opacity:.75}.sbx-d,.sbx-s,.sbx-r{display:flex;gap:8px;align-items:center;margin-bottom:8px}.sbx-d b{flex:1;text-align:center}.sbx-d .tile{min-width:48px}.sbx-s .tile{flex:1}.sbx .tile:disabled{opacity:.45}.sbx-r .input{width:150px;min-width:0}';
      card.body.innerHTML = '<style>' + css + '</style><div class="sbx"><p class="sub sbx-q">Does Kai’s shorter line always match?</p><div class="sbx-t"></div><div class="sbx-in"><div class="sbx-d"><button type="button" class="tile" data-d="-1" aria-label="Lower">−</button><b>$1</b><button type="button" class="tile" data-d="1" aria-label="Higher">+</button><button type="button" class="tile sbx-try">Try it</button></div><div class="sbx-s"><button type="button" class="tile" data-y="1" disabled>Always the same</button><button type="button" class="tile" data-y="0" disabled>Not the same</button></div></div><p class="sub sbx-n" role="status"></p></div>';
      var $ = function (c) { return card.body.querySelector(c); }, Q = $('.sbx-q'), T = $('.sbx-t'), I = $('.sbx-in'), M = $('.sbx-n');
      var paint = function () {
        var show = rows.slice(-3), h = '<div class="h"><small>Price</small>p</div><div class="h"><small>The order</small>3(p + 5) + 4p</div><div class="h"></div><div class="h"><small>Kai’s way</small>22p</div>';
        if (rows.indexOf(1) >= 0 && show.indexOf(1) < 0) show[0] = 1;
        for (var i = 0; i < 3; i++) h += show[i] ? '<div>$' + show[i] + '</div><div>$' + A(show[i]) + '</div><b>' + (A(show[i]) === B(show[i]) ? '=' : '≠') + '</b><div>$' + B(show[i]) + '</div>' : '<div></div><div></div><div></div><div></div>';
        T.innerHTML = h;
      };
      paint();
      t.$all('[data-d]', I).forEach(function (b) { b.onclick = function () { x = Math.max(1, Math.min(20, x + Number(b.getAttribute('data-d')))); $('.sbx-d b').textContent = '$' + x; }; });
      $('.sbx-try').onclick = function () { if (rows.indexOf(x) >= 0) { M.textContent = 'You tried that one. Pick another price.'; return; } M.textContent = ''; rows.push(x); paint(); t.$all('[data-y]', I).forEach(function (b) { b.disabled = false; }); };
      var box = function (label, wide, judge, slip, next) {
        tries = 0; I.innerHTML = '<div class="sbx-r"><b>' + label + '</b><input class="input" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="' + (wide ? 'The order, as short as it goes' : 'Price in dollars') + '"' + (wide ? '' : ' inputmode="decimal"') + '><button type="button" class="tile">Check</button></div>';
        var b = I.querySelector('.input'), go = function () {
          if (!b.value.trim()) return; var ok = judge(b.value);
          if (!ok && !tries++) { M.textContent = slip(b.value); b.select(); return; }
          if (!ok) all = false; b.disabled = I.querySelector('.tile').disabled = true; next(ok);
        };
        I.querySelector('.tile').onclick = go; b.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } }; b.focus({ preventScroll: true });
      };
      /* 7p + 15 in any order, as [how many p, plain number] */
      var read = function (v) { var c = v.toLowerCase().replace(/[−–]/g, '-').replace(/\s/g, ''), m = c.match(/[+-]?[^+-]+/g) || [], p = 0, n = 0, bad = !c; m.forEach(function (k) { var a = /^([+-]?\d*)\*?p$/.exec(k); if (a) p += a[1] === '' || a[1] === '+' ? 1 : a[1] === '-' ? -1 : Number(a[1]); else if (/^[+-]?\d+$/.test(k)) n += Number(k); else bad = true; }); return bad ? null : { p: p, n: n, len: m.length }; };
      t.$all('[data-y]', I).forEach(function (b) { b.onclick = function () {
        var yes = b.getAttribute('data-y') === '1', off = rows.filter(function (r) { return A(r) !== B(r); })[0];
        if (yes && !off && rows.length < 2) { M.textContent = 'One match could be luck. Try another price first.'; return; }
        if (yes && !tries++) { M.textContent = 'Look at $' + off + ': the two totals are not the same.'; return; }
        if (yes) all = false; if (!off) { rows.push(10); paint(); off = 10; }
        M.textContent = ''; Q.textContent = (yes ? 'They differ' : 'Right') + ': at $' + off + ' they are not the same. Write the order as short as it goes.';
        box('Total =', true, function (v) { var r = read(v); return !!r && r.p === 7 && r.n === 15 && r.len === 2; }, function (v) { var r = read(v); return !r ? 'Type it with the letter p and numbers.' : r.p === 7 && r.n === 15 ? 'That is the same bill, but it can be shorter.' : 10 * r.p + r.n === 85 ? 'Try p = 7: the order is $64, and yours says $' + (7 * r.p + r.n) + '.' : 'Try p = 10: the order is $85, and yours says $' + (10 * r.p + r.n) + '.'; }, function (ok) {
          M.textContent = ok ? '' : 'The short line is 7p + 15.'; T.hidden = true; T.style.display = 'none'; Q.textContent = 'The bill came to $113, and the total is 7p + 15. What does one sandwich cost?';
          box('p = $', false, function (v) { return Number(v.replace(/[^0-9.]/g, '')) === 14; }, function (v) { var n = Number(v.replace(/[^0-9.]/g, '')); return 'At $' + n + ' the total is $' + A(n) + ', not $113.'; }, function () { M.textContent = ''; card.grade(all, '7p + 15, then $14', s.why); });
        });
      }; });
    }
  },
  {
    date: '2026-12-31', id: 'unfoldpowers', name: 'Unfold the powers',
    what: 'Two small powers are written out with a tap, and you cross the numbers out in pairs and count what is left. Then you do the same to powers far too big to write out (bytes in a movie). Last, a zero or negative power that means something real, like part of a second.',
    graded: 'On the phone, every number made by the app. If you multiply or divide the little numbers on the big one, the app does the same to your small one so you can see it does not work. A negative answer for a negative power is named. With your teacher\'s own method in your notes nothing is unfolded.',
    subjects: 'Maths days on the rules of exponents (8.EE.A.1). Everyday use: phone storage, downloads, metric units. No study has tested this exact card.',
    sample: { chip: 'Unfold the powers', lesson: 'Exponent rules', diff: 'Hard',
      stem: 'Start small: 2⁵ ÷ 2³. Then a whole movie.',
      hint: 'A power says how many of the same number are in the product. The big number underneath stays the same.',
      why: '31 twos on top and 24 cancel: 31 − 24 = 7 twos left, so 2⁷. 2⁻⁴ is 1/16, a part, not a number below zero.' },
    draw: function (card, s, t) {
      var all = true, tries = 0, left = 2;
      var css = '.ufx-f{display:flex;flex-wrap:wrap;gap:7px;align-items:center;min-height:48px}.ufx-b{border-top:2px solid var(--ink);padding-top:8px;margin:8px 0 12px;max-width:340px}.ufx-c{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:40px;border:1.5px solid #7d9bea;border-radius:10px;font:650 17px var(--sans);color:inherit;background:none;transition:opacity .16s ease}button.ufx-c{min-width:44px;height:44px;background:#3567e0;border-color:#3567e0;color:#fff;cursor:pointer}.ufx-c::after{content:"";position:absolute;left:14%;right:14%;top:50%;height:2.5px;background:currentColor;rotate:-32deg;clip-path:inset(0 100% 0 0);transition:clip-path .18s cubic-bezier(.23,1,.32,1)}.ufx-c.x{opacity:.45}.ufx-c.x::after{clip-path:inset(0)}.ufx-r{display:flex;gap:8px;align-items:center;padding-top:8px}.ufx-r b{font-size:20px}.ufx-r .input{width:86px}@media (prefers-reduced-motion:reduce){.ufx-c::after{transition:none}}';
      card.body.innerHTML = '<style>' + css + '</style><div class="ufx"><p class="sub ufx-q">Tap each power to write it out.</p><div class="ufx-in"><div class="ufx-f ufx-t"><button type="button" class="tile" data-e="5" aria-label="Write out 2 to the power 5">2⁵</button></div><div class="ufx-f ufx-b"><button type="button" class="tile" data-e="3" aria-label="Write out 2 to the power 3">2³</button></div></div><div class="ufx-a"></div><p class="sub ufx-n" role="status"></p></div>';
      var $ = function (c) { return card.body.querySelector(c); }, Q = $('.ufx-q'), I = $('.ufx-in'), Z = $('.ufx-a'), M = $('.ufx-n');
      var box = function (label, say, judge, slip, next) {
        tries = 0; Z.innerHTML = '<div class="ufx-r"><b>' + label + '</b><input class="input" maxlength="7" autocomplete="off" aria-label="' + say + '"><button type="button" class="tile">Check</button></div>';
        var b = Z.querySelector('.input'), go = function () {
          var v = b.value.replace(/\s/g, ''); if (!v) return; var ok = judge(v);
          if (!ok && !tries++) { M.textContent = slip(v); b.select(); return; }
          if (!ok) all = false; M.textContent = ''; b.disabled = Z.querySelector('.tile').disabled = true; next(ok);
        };
        Z.querySelector('.tile').onclick = go; b.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } }; b.focus({ preventScroll: true });
      };
      var pow = function (v) { return Number(v.replace(/^2\^/, '')); };
      var small = function () {
        Q.textContent = 'Write what is left as one power. Type the little number.';
        box('= 2 to the power', 'The power of 2', function (v) { return pow(v) === 2; }, function () { return 'Count the twos that are left.'; }, function (ok) {
          I.innerHTML = '<p class="sub">' + (ok ? 'The small one: ' : 'It was ') + '2⁵ ÷ 2³ = 2²</p><p><b>2³¹ ÷ 2²⁴</b></p>';
          Q.textContent = 'A movie is 2³¹ bytes. Your phone downloads 2²⁴ bytes every second. How many seconds does it take? Answer with one power.';
          box('= 2 to the power', 'The power of 2', function (v) { return pow(v) === 7; }, function (v) { var n = pow(v); return n === 744 ? 'Do that to the small one and you get 2¹⁵. You counted 2².' : n === 55 ? 'Do that to the small one and you get 2⁸. You counted 2².' : 'Not yet. How did 5 and 3 turn into 2 on the small one?'; }, function (ok2) {
            I.innerHTML = '<p class="sub">' + (ok2 ? 'The last one: ' : 'It was ') + '2³¹ ÷ 2²⁴ = 2⁷</p>';
            Q.textContent = 'Next is a photo: 2²⁰ ÷ 2²⁴ = 2⁻⁴. What part of a second does it take? Answer with a fraction.';
            var num = function (v) { var m = /^(-?\d+)\/(\d+)$/.exec(v.replace(/[−–]/g, '-')); return m ? m[1] / m[2] : Number(v.replace(/[−–]/g, '-')); };
            box('2⁻⁴ =', 'What part, as a fraction', function (v) { return num(v) === 1 / 16; }, function (v) { var n = num(v); return n < 0 ? 'A part of something is never below zero. A negative power is not a negative number.' : n >= 1 ? 'That is ' + n + ' whole ones. It has to be less than one.' : isNaN(n) ? 'Type a fraction, like 1/3.' : 'It is less than one, but not that part.'; }, function () { card.grade(all, '2⁷, then 1/16', s.why); });
          });
        });
      };
      t.$all('[data-e]', I).forEach(function (b) { b.onclick = function () {
        var e = Number(b.getAttribute('data-e')), h = ''; for (var i = 0; i < e; i++) h += e === 3 ? '<button type="button" class="ufx-c" aria-label="Cross out a pair">2</button>' : '<span class="ufx-c">2</span>';
        b.outerHTML = h; if (--left) { I.querySelector('[data-e]').focus({ preventScroll: true }); return; }
        Q.textContent = 'A 2 below cancels a 2 above. Tap the ones below.'; left = 3;
        t.$all('button.ufx-c', I).forEach(function (c) { c.onclick = function () {
          if (c.classList.contains('x')) return; c.classList.add('x'); var up = I.querySelectorAll('span.ufx-c:not(.x)'); up[up.length - 1].classList.add('x');
          if (--left) I.querySelector('button.ufx-c:not(.x)').focus({ preventScroll: true }); else small();
        }; });
        I.querySelector('button.ufx-c').focus({ preventScroll: true });
      }; });
    }
  },
  {
    date: '2026-12-30', id: 'areaheight', name: 'Find the height',
    what: 'A real shape (a sail, a lawn, a parking bay) with more lengths marked than you need. Tap only the lengths the area needs, type the area, then work backwards: a new area is given and you find the height.',
    graded: 'On the phone, every number made by the app. Tapping the slanted edge, leaving out one of the two parallel sides, forgetting the half and halving a parallelogram are each named. Sometimes the height is drawn outside the shape.',
    subjects: 'Maths days on areas of triangles, parallelograms and trapezoids (6.G.A.1). Everyday use: cloth, turf, boards, paint. No study has tested this exact card.',
    sample: { chip: 'Find the height', lesson: 'Area of trapezoids', diff: 'Medium',
      stem: 'A deck is a trapezoid. How many square feet of boards cover it?',
      hint: 'The height meets the base at a right angle. A slanted edge is not the height.',
      why: 'The height is the dashed 3 ft, not the slanted 5 ft. Area: half of (13 + 7) × 3 = 30 ft². Backwards: 2 × 66 ÷ (7 + 4) = 12 ft.' },
    draw: function (card, s, t) {
      var all = true, on = {}, tries = 0;
      var css = '.ahx svg{display:block;width:100%;max-width:340px;height:auto;margin:0 0 10px}.ahx svg text{font:500 14px var(--sans);fill:var(--ink)}.ahx-m{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:360px;margin-bottom:8px}.ahx-m .tile{min-height:52px}.ahx-m .tile[aria-pressed=true]{border-color:#3567e0;box-shadow:inset 0 0 0 1px #3567e0}.ahx-m .tile.g{border-color:#17a673;box-shadow:inset 0 0 0 1px #17a673}.ahx-m small{display:block;font-size:12px;opacity:.7}.ahx-r{display:flex;gap:8px;align-items:center}.ahx-r .input{width:100px}';
      var pic = function (b, top, h, side) { return '<svg viewBox="0 0 320 150" role="img" aria-label="Trapezoid: bottom ' + b + ', top ' + top + ', height ' + h + '"><polygon points="40,120 280,120 215,40 100,40" fill="none" stroke="var(--ink)" stroke-width="2"/><line x1="100" y1="40" x2="100" y2="120" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/><polyline points="109,120 109,111 100,111" fill="none" stroke="var(--ink)"/><text x="160" y="140" text-anchor="middle">' + b + ' ft</text><text x="157" y="31" text-anchor="middle">' + top + ' ft</text><text x="108" y="84">' + h + (h === '?' ? '' : ' ft') + '</text>' + (side ? '<text x="62" y="76" text-anchor="end">' + side + ' ft</text>' : '') + '</svg>'; };
      card.body.innerHTML = '<style>' + css + '</style><div class="ahx"><div class="ahx-p">' + pic(13, 7, 3, 5) + '</div><p class="sub ahx-q">Tap only the lengths the area needs.</p><div class="ahx-in"></div><p class="sub ahx-n" role="status"></p></div>';
      var $ = function (c) { return card.body.querySelector(c); }, Q = $('.ahx-q'), I = $('.ahx-in'), M = $('.ahx-n');
      var marks = [['top', '7 ft', 'top', 1], ['h', '3 ft', 'dashed line', 1], ['s', '5 ft', 'slanted edge', 0], ['b', '13 ft', 'bottom', 1]];
      var box = function (label, unit, want, slip, next) {
        tries = 0; I.innerHTML = '<div class="ahx-r"><b>' + label + ' =</b><input class="input" inputmode="decimal" maxlength="5" autocomplete="off" aria-label="' + label + '"><span>' + unit + '</span><button type="button" class="tile">Check</button></div>';
        var b = I.querySelector('.input'), go = function () {
          if (!b.value.trim()) return; var x = Number(b.value.replace(/[^0-9.]/g, ''));
          if (x !== want && !tries++) { M.textContent = slip(x); b.select(); return; }
          if (x !== want) all = false; M.textContent = x === want ? '' : label + ' is ' + want + ' ' + unit + '.'; b.disabled = I.querySelector('.tile').disabled = true; next();
        };
        I.querySelector('.tile').onclick = go; b.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } }; b.focus({ preventScroll: true });
      };
      I.innerHTML = '<div class="ahx-m">' + marks.map(function (m) { return '<button type="button" class="tile" data-k="' + m[0] + '" aria-pressed="false">' + m[1] + '<small>' + m[2] + '</small></button>'; }).join('') + '</div><button type="button" class="tile ahx-go">Check</button>';
      t.$all('.ahx-m .tile', I).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); on[k] = !on[k]; b.setAttribute('aria-pressed', String(on[k])); M.textContent = ''; }; });
      $('.ahx-go').onclick = function () {
        if (!marks.some(function (m) { return on[m[0]]; })) return;
        var right = marks.every(function (m) { return !!on[m[0]] === !!m[3]; });
        if (!right && !tries++) { M.textContent = on.s ? 'The slanted edge leans. The height goes straight across from the base, at a right angle to it.' : !on.h ? 'You also need how tall the shape is.' : 'This shape has two parallel sides, and they are different lengths. Both matter.'; return; }
        if (!right) all = false;
        t.$all('.ahx-m .tile', I).forEach(function (b, i) { b.disabled = true; b.setAttribute('aria-pressed', 'false'); if (marks[i][3]) b.classList.add('g'); });
        $('.ahx-go').remove(); var keep = I.innerHTML; M.textContent = right ? '' : 'The green ones are the ones the area needs.';
        Q.textContent = 'Now the area.'; var holder = document.createElement('div'); I.appendChild(holder); I = holder;
        box('Area', 'ft²', 30, function (x) { return x === 50 ? 'That uses the slanted edge. Use the dashed line.' : x === 60 ? 'That is the whole box. Halve it.' : 'Not yet. Both parallel sides and the dashed line.'; }, function () {
          I = $('.ahx-in'); card.body.querySelector('.ahx-p').innerHTML = pic(7, 4, '?', 0);
          Q.textContent = 'Another deck has an area of 66 ft², and its two parallel sides are 7 ft and 4 ft. How far apart are they? (Not to scale.)';
          box('Height', 'ft', 12, function (x) { return x === 6 ? 'That forgets the half: with that height the area is only 33.' : 'Try your height: does it give 66?'; }, function () { card.grade(all, '30 ft², then 12 ft', s.why); });
        });
      };
    }
  },
  {
    date: '2026-12-30', id: 'pourin', name: 'Pour it in',
    what: 'A cone or a ball beside the can it just fits in. Guess how much of the can it fills, watch it pour, write the volume as a number times π, then work backwards: how many does a bigger amount fill?',
    graded: 'On the phone, every number made by the app. The guess is never marked. Forgetting the third, using the width as the radius and using the slanted side as the depth are named. 3.14 is accepted. With your teacher\'s own method in your notes there is no guess and no pour.',
    subjects: 'Maths days on volumes of cones and spheres (8.G.C.9). Everyday use: cups, scoops, piles of sand. No study has tested this exact card.',
    sample: { chip: 'Pour it in', lesson: 'Volume of cones', diff: 'Hard',
      stem: 'A paper cup is a cone, 4 cm across and 9 cm deep. What is its volume?',
      hint: 'Check whether the number you are given is the radius or the width.',
      why: 'The radius is half of 4, so 2. A third of π × 2 × 2 × 9 = 12π cm³, a third of the can. 120π ÷ 12π = 10 cups.' },
    draw: function (card, s, t) {
      var all = true, tries = 0;
      var css = '.pox svg{display:block;width:100%;max-width:340px;height:auto;margin:0 0 10px}.pox svg text{font:500 14px var(--sans);fill:var(--ink)}.pox-l{fill:#7ea2f7;opacity:0;transform:scaleY(0);transform-origin:230px 150px;transition:transform .7s cubic-bezier(.77,0,.175,1),opacity .15s ease}.pox-l.on{opacity:1;transform:scaleY(1)}@media (prefers-reduced-motion:reduce){.pox-l{transition:opacity .2s ease}}.pox-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:360px}.pox-g .tile{min-height:52px;font-size:22px}.pox-r{display:flex;gap:8px;align-items:center}.pox-r .input{width:100px}';
      card.body.innerHTML = '<style>' + css + '</style><div class="pox"><svg viewBox="0 0 320 182" role="img" aria-label="A cone, 4 cm across and 9 cm deep, beside a can the same size"><path d="M70 46 L96 150 L122 46" fill="none" stroke="var(--ink)" stroke-width="2"/><ellipse cx="96" cy="46" rx="26" ry="6" fill="none" stroke="var(--ink)" stroke-width="2"/><line x1="96" y1="46" x2="96" y2="150" stroke="var(--ink)" stroke-dasharray="6 5"/><text x="96" y="32" text-anchor="middle">4 cm</text><text x="62" y="103" text-anchor="end">9 cm</text><rect class="pox-l" x="204" y="115.3" width="52" height="34.7"/><path d="M204 46 V150 M256 46 V150" stroke="var(--muted, #888)" stroke-dasharray="5 4" fill="none"/><ellipse cx="230" cy="46" rx="26" ry="6" fill="none" stroke="var(--muted, #888)" stroke-dasharray="5 4"/><ellipse cx="230" cy="150" rx="26" ry="6" fill="none" stroke="var(--muted, #888)" stroke-dasharray="5 4"/><text x="230" y="176" text-anchor="middle">a can this size</text></svg><p class="sub pox-q">Guess first: pour the full cone into the can. How much of the can does it fill?</p><div class="pox-in"></div><p class="sub pox-n" role="status"></p></div>';
      var $ = function (c) { return card.body.querySelector(c); }, Q = $('.pox-q'), I = $('.pox-in'), M = $('.pox-n');
      var names = ['a third', 'half', 'two thirds'];
      var box = function (label, unit, want, slip, next) {
        tries = 0; I.innerHTML = '<div class="pox-r"><b>' + label + ' =</b><input class="input" inputmode="decimal" maxlength="7" autocomplete="off" aria-label="' + label + '"><span>' + unit + '</span><button type="button" class="tile">Check</button></div>';
        var b = I.querySelector('.input'), go = function () {
          if (!b.value.trim()) return; var x = Number(b.value.replace(/[^0-9.]/g, '')), ok = x === want || (label === 'V' && Math.abs(x - 3.14 * want) < .2);
          if (!ok && !tries++) { M.textContent = slip(x); b.select(); return; }
          if (!ok) all = false; M.textContent = ok ? '' : 'It is ' + want + ' ' + unit + '.'; b.disabled = I.querySelector('.tile').disabled = true; next();
        };
        I.querySelector('.tile').onclick = go; b.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } }; b.focus({ preventScroll: true });
      };
      I.innerHTML = '<div class="pox-g">' + ['⅓', '½', '⅔'].map(function (x, i) { return '<button type="button" class="tile" aria-label="' + names[i] + '">' + x + '</button>'; }).join('') + '</div>';
      t.$all('.pox-g .tile', I).forEach(function (b, i) { b.onclick = function () {
        $('.pox-l').classList.add('on'); Q.textContent = 'Volume, as a number times π.';
        box('V', 'π cm³', 12, function (x) { return x === 36 ? 'That is the whole can. The cone fills a third of it.' : x === 48 ? 'That uses the width. The radius is half of it.' : 'Not yet. Check the radius and what goes with it.'; }, function () {
          Q.textContent = 'A jug holds 120π cm³ of water. How many cups can it fill to the top?';
          box('Count', 'cups', 10, function () { return 'How many lots of 12π make 120π?'; }, function () { card.grade(all, '12π cm³, then 10 cups', s.why); });
        });
        M.textContent = 'It fills a third of the can' + (i === 0 ? ', as you said.' : '. You said ' + names[i] + '.');
      }; });
    }
  },
  {
    date: '2026-12-29', id: 'swap', name: 'Swap it in',
    what: 'Two prices you do not know. One sentence says how they compare, the other gives a total. Pick the line that says the first sentence, then tap every dearer thing to swap it for what it is worth. Say which line the tiles show (watch the brackets), find one price, then the other.',
    graded: 'On the phone, every number made by the app. A line the wrong way round is tried on a real price so you see it break. Losing the brackets, stopping after one price and mixing the two up are all named. If your notes show your teacher\'s own method, you just find both numbers and the app tries them in both sentences.',
    subjects: 'Maths days on solving two equations by substitution (8.EE.C.8b, 8.EE.C.8c, HSA.REI.C.6). Everyday use: working out two prices from a bill. No study has tested this exact card.',
    sample: { chip: 'Swap it in', lesson: 'Solving by substitution', diff: 'Hard',
      stem: 'A sandwich costs $4 more than a drink. 2 sandwiches and 3 drinks cost $33. What does each one cost?',
      hint: 'The first sentence says what one sandwich is worth in drinks. Use that for every sandwich.',
      why: 's = d + 4, so d + 4 can stand in for every s: 2(d + 4) + 3d = 33. That is 5d + 8 = 33, so d = 5 and s = 9. Check: 2 × 9 + 3 × 5 = 33.' },
    draw: function (card, s, t) {
      var all = true, on = [0, 0], tries = 0;
      var css = '.swx-o{display:grid;gap:8px;max-width:360px}.swx-o .tile{min-height:48px;font-size:17px}.swx-t{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 12px}.swx-t button{padding:0;border:0;background:none;cursor:pointer}.swx-c{display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:44px;padding:0 5px;border:1.5px solid var(--line);border-radius:10px;font:650 17px var(--sans);color:var(--ink);background:var(--card)}.swx-c.p{background:#3567e0;border-color:#3567e0;color:#fff}.swx-c.n{border-style:dashed}.swx-g{display:inline-flex;gap:3px;padding:4px 8px;border:2px solid #5f8bff;border-top-color:transparent;border-bottom-color:transparent;border-radius:14px}.swx-r{display:flex;gap:8px;align-items:center}.swx-r .input{width:110px}.swx-t button:focus-visible{outline:2px solid #3567e0;outline-offset:2px;border-radius:12px}';
      card.body.innerHTML = '<style>' + css + '</style><p class="sub"><b>s</b> = price of one sandwich, <b>d</b> = price of one drink</p><p class="sub swx-q">Which line says the first sentence?</p><div class="swx-b"></div><div class="swx-in"></div><p class="sub swx-n" role="status"></p>';
      var $ = function (c) { return card.body.querySelector(c); }, Q = $('.swx-q'), B = $('.swx-b'), I = $('.swx-in'), M = $('.swx-n');
      var pick = function (list, fn) {
        I.innerHTML = '<div class="swx-o">' + list.map(function (x, i) { return '<button type="button" class="tile" data-i="' + i + '">' + t.esc(x) + '</button>'; }).join('') + '</div>';
        t.$all('button', I).forEach(function (b) { b.onclick = function () { fn(+b.getAttribute('data-i')); }; });
      };
      var tiles = function (live) {
        B.innerHTML = '<div class="swx-t">' + on.map(function (x, i) { return '<button type="button" data-k="' + i + '"' + (live ? '' : ' disabled') + ' aria-label="' + (x ? 's, swapped for d + 4' : 's, tap to swap') + '">' + (x ? '<span class="swx-g"><span class="swx-c">d</span><span class="swx-c n">+4</span></span>' : '<span class="swx-c p">s</span>') + '</button>'; }).join('') + '<span class="swx-c">d</span><span class="swx-c">d</span><span class="swx-c">d</span><b>= $33</b></div>';
        if (live) t.$all('button', B).forEach(function (b) { b.onclick = function () { var k = +b.getAttribute('data-k'); on[k] = on[k] ? 0 : 1; if (on[0] && on[1]) return line(); tiles(true); }; });
      };
      var box = function (label, want, slip, next) {
        tries = 0; I.innerHTML = '<div class="swx-r"><b>' + label + ' = $</b><input class="input" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="' + label + '"><button type="button" class="tile">Check</button></div>';
        var b = I.querySelector('.input'), go = function () {
          if (!b.value.trim()) return; var x = Number(b.value.replace(/[$\s]/g, ''));
          if (x !== want && !tries++) { M.textContent = slip(x); b.select(); return; }
          if (x !== want) all = false; M.textContent = x === want ? '' : label + ' = ' + want + '.'; b.disabled = I.querySelector('.tile').disabled = true; next();
        };
        I.querySelector('.tile').onclick = go; b.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } }; b.focus({ preventScroll: true });
      };
      var line = function () {
        tiles(false); M.textContent = ''; Q.textContent = 'No s left. Which line says what the tiles say?';
        pick(['2d + 4 + 3d = 33', '2(d + 4) + 3d = 33', 'd + 4 + 3d = 33'], function (i) {
          if (i !== 1) all = false;
          var why = i === 1 ? '' : i ? 'That swaps in only one. There were 2 of them.' : 'Count the +4 tiles: there are 2. The brackets keep each one with its d.';
          Q.textContent = '2(d + 4) + 3d = 33. Now there is only one letter. What is d?';
          box('d', 5, function (x) { return x === 9 ? 'That is the sandwich. Which one is d?' : x === 25 ? 'That is all 5 drinks together. You want one.' : 'Look at the tiles: 5 drinks and $8 come to $33.'; }, function () {
            var note = M.textContent; Q.textContent = 'd = 5. That is half of it. What is s?';
            box('s', 9, function (x) { return x === 5 ? 'That is the drink again. Now the sandwich.' : 'Read the first sentence again.'; }, function () { card.grade(all, all ? 'a sandwich is $9, a drink is $5' : 'not all right the first time', s.why); });
            M.textContent = note;
          });
          M.textContent = why;
        });
      };
      pick(['d = s + 4', 's = 4d', 's = d + 4'], function (i) {
        if (i !== 2) all = false;
        M.textContent = i === 2 ? '' : 'Say a drink is $12. Then a sandwich is $16, but yours makes it ' + (i ? '$48.' : '$8.');
        Q.textContent = 's = d + 4. So one s is worth d + 4. Tap every s to swap it.'; I.innerHTML = ''; tiles(true);
      });
    }
  },
  {
    date: '2026-12-29', id: 'part', name: 'Part of a part',
    what: 'A part of something that is already only a part, like 2/3 of the 3/4 of a pan of brownies that is left. Guess first: more or less than 3/4? Then cut the shaded part into rows and tap the ones you take. The cuts run on across the whole pan, so you can count what part of the WHOLE it is.',
    graded: 'On the phone, every number made by the app. The guess and the cutting are not marked, only the fraction. Any equal fraction counts. Counting only the shaded part, adding the two, and keeping the same bottom number are named.',
    subjects: 'Maths days on multiplying fractions (5.NF.B.4, 5.NF.B.5, 5.NF.B.6; needed for 7.NS.A.2). Everyday use: sharing what is left, land, recipes. In one small US study (48 students), 34% kept the bottom number when both were the same, so about a third of the stories have equal bottoms. No study has tested this exact card.',
    sample: { chip: 'Part of a part', lesson: 'Multiplying fractions', diff: 'Medium',
      stem: 'There is 3/4 of a pan of brownies left. You eat 2/3 of what is left. How much of the whole pan do you eat?',
      hint: 'Take your share of the part that is left first. Then ask how many pieces that size make the whole pan.',
      why: 'Cut the pan 4 ways one way and 3 ways the other: 3 × 4 = 12 equal pieces. The part you want is 2 × 3 = 6 of them. So 2/3 × 3/4 = 6/12 = 1/2.' },
    draw: function (card, s, t) {
      var rows = 1, took = 0, guess = '', tries = 0, step = 'guess';
      var css = '.ptx-p{position:relative;max-width:280px;height:180px;border:2.5px solid var(--ink);border-radius:12px;overflow:hidden;margin:0 0 10px;background:var(--card)}.ptx-h{position:absolute;inset:0 auto 0 0;width:75%;display:flex;flex-direction:column;background:rgba(74,124,246,.28)}.ptx-h>*{flex:1 1 0;min-height:0;width:100%;padding:0;border:0;background:transparent}.ptx-h>button{cursor:pointer}.ptx-h>*+*{box-shadow:inset 0 2px 0 var(--ink)}.ptx-h>.in{background:#3567e0}.ptx-h>button:focus-visible{outline:3px solid var(--ink);outline-offset:-4px}.ptx-v{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--ink)}.ptx-x{position:absolute;left:75%;right:0;height:2px;background:var(--ink);transform-origin:0 50%;animation:ptxr .45s cubic-bezier(.77,0,.175,1) backwards}@keyframes ptxr{from{transform:scaleX(0)}}@media(prefers-reduced-motion:reduce){.ptx-x{animation:none}}.ptx-t{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ptx-t .tile{min-width:44px;min-height:44px}.ptx-f{display:inline-flex;flex-direction:column;text-align:center;font-weight:650;line-height:1.2;color:var(--ink)}.ptx-f>:first-child{border-bottom:2px solid currentColor}.ptx-a{display:inline-flex;flex-direction:column;gap:6px}.ptx-a .input{width:64px;height:44px;box-sizing:border-box;text-align:center;padding:0;font-size:17px}';
      card.body.innerHTML = '<style>' + css + '</style><div class="ptx-p" aria-hidden="false"><div class="ptx-h"></div><i class="ptx-v" style="left:25%"></i><i class="ptx-v" style="left:50%"></i><i class="ptx-v" style="left:75%"></i></div><p class="sub ptx-q">Guess first: is that more or less than 3/4 of the whole pan?</p><div class="ptx-in"><div class="ptx-t"><button type="button" class="tile" data-g="less">Less than 3/4</button><button type="button" class="tile" data-g="more">More than 3/4</button></div></div><p class="sub ptx-n" role="status"></p>';
      var $ = function (c) { return card.body.querySelector(c); }, H = $('.ptx-h'), Q = $('.ptx-q'), I = $('.ptx-in'), M = $('.ptx-n');
      var paint = function () {
        var o = '', i; for (i = 0; i < rows; i++) o += step === 'cut' && rows > 1 ? '<button type="button" class="' + (i < took ? 'in' : '') + '" aria-pressed="' + (i < took) + '" aria-label="Row ' + (i + 1) + ' of ' + rows + '"></button>' : '<span class="' + (i < took ? 'in' : '') + '"></span>';
        H.innerHTML = o;
        t.$all('button', H).forEach(function (b, i) { b.onclick = function () { took = took === i + 1 ? i : i + 1; M.textContent = ''; t.$all('button', H).forEach(function (e, k) { e.className = k < took ? 'in' : ''; e.setAttribute('aria-pressed', k < took); }); }; });
      };
      var sum = function () {
        step = 'sum'; paint(); M.textContent = '';
        for (var i = 1; i < rows; i++) { var x = document.createElement('i'); x.className = 'ptx-x'; x.style.top = i / rows * 100 + '%'; $('.ptx-p').appendChild(x); }
        Q.textContent = 'The cuts run right across, so every piece is the same size. What part of the whole pan did you take?';
        I.innerHTML = '<div class="ptx-t"><span class="ptx-f"><span>2</span><span>3</span></span>×<span class="ptx-f"><span>3</span><span>4</span></span>=<span class="ptx-a"><input class="input" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Top of the answer"><input class="input" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Bottom of the answer"></span><button type="button" class="tile">Check</button></div>';
        var B = t.$all('.input', I), go = function () {
          var n = parseInt(B[0].value, 10), d = parseInt(B[1].value, 10); if (isNaN(n)) { B[0].focus(); return; } if (isNaN(d)) { B[1].focus(); return; }
          var ok = d > 0 && n * 2 === d;
          if (!ok && !tries++) { M.textContent = n === took * 3 && d === rows * 3 ? 'That counts only the pieces that were left. How many are there in the whole pan?' : n === 5 && d === 7 ? 'That adds the two. This is a part OF 3/4, so it is less than 3/4.' : n * 4 >= d * 3 ? 'It has to be less than the 3/4 there was. How many of these pieces make the whole pan?' : 'Count again: the pieces you took on top, and every piece in the whole pan underneath.'; B[0].select(); return; }
          B[0].disabled = B[1].disabled = I.querySelector('.tile').disabled = true;
          M.textContent = guess === 'less' ? 'You guessed less than 3/4, and it is.' : 'You guessed more than 3/4. It is less: taking a part of something never gives you more than you had.';
          card.grade(ok, n + '/' + d, s.why);
        };
        B[0].onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); B[1].focus(); } }; B[1].onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } };
        I.querySelector('.tile').onclick = go; B[0].focus({ preventScroll: true });
      };
      t.$all('[data-g]', I).forEach(function (b) { b.onclick = function () {
        guess = b.getAttribute('data-g'); step = 'cut';
        Q.textContent = 'Cut the part that is left into equal rows, then tap the rows you eat.';
        I.innerHTML = '<div class="ptx-t"><button type="button" class="tile" data-d="-1" aria-label="One row fewer">−</button><b class="ptx-c">no cuts</b><button type="button" class="tile" data-d="1" aria-label="One more row">+</button><button type="button" class="tile ptx-k">Check</button></div>';
        t.$all('[data-d]', I).forEach(function (e) { e.onclick = function () { rows = Math.max(1, Math.min(6, rows + (+e.getAttribute('data-d')))); took = Math.min(took, rows > 1 ? rows : 0); $('.ptx-c').textContent = rows > 1 ? rows + ' rows' : 'no cuts'; M.textContent = ''; paint(); }; });
        $('.ptx-k').onclick = function () { if (took * 3 === 2 * rows) return sum(); M.textContent = rows === 1 ? 'Press + to cut the part that is left into rows.' : rows % 3 ? 'You cannot take exactly 2/3 of ' + rows + ' rows. Try another number of rows.' : !took ? 'Now tap the rows you eat.' : 'That is ' + took + ' of ' + rows + ' rows. You want 2/3 of them.'; };
      }; });
      paint();
    }
  },
  {
    date: '2026-12-28', id: 'leap', name: 'Leap ahead',
    what: 'A pattern with its first three numbers: seats in rows, money saved each week, bricks in a wall. Slide a handle along the line to leap to a far row, in one go or with stops, and type what is there. Then pick the rule for row n, and go backwards: which row has 131 seats?',
    graded: 'On the phone, every number made by the app. Counting one step too many or too few is named, and a wrong rule is tried on row 1 so you see it break. If your notes show your teacher\'s own method, the rule step is left out.',
    subjects: 'Maths days on sequences and number patterns (HSF.BF.A.2, HSF.LE.A.2, 8.F.B.4). Everyday use: seats, savings, money left on a card. No study has tested this exact card.',
    sample: { chip: 'Leap ahead', lesson: 'Arithmetic sequences', diff: 'Medium',
      stem: 'Row 1 of a theatre has 19 seats. Every row has 4 more than the row in front of it.',
      hint: 'Row 1 already has 19 seats. The change starts with row 2.',
      why: 'From row 1 to row 20 is 19 steps, so 19 + 4 × 19 = 95. Row 29 is 28 steps along: that is where you reach 131 seats.' },
    draw: function (card, s, t) {
      var at = 3, to = 4, tries = 0, all = true, lands = [3], N = 20, val = function (k) { return 19 + 4 * (k - 1); };
      var css = '.lpx-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 10px;text-align:center}.lpx-t div{border:1.5px solid var(--line);border-radius:12px;padding:6px 2px}.lpx-t b{display:block;font-size:18px;color:var(--ink)}.lpx-l{position:relative;height:118px;margin:4px 0 8px}.lpx-l svg{position:absolute;left:14px;top:0;width:calc(100% - 28px);height:60px;overflow:visible}.lpx-l path{fill:none;stroke:#4a7cf6;stroke-width:2.5;stroke-linecap:round;vector-effect:non-scaling-stroke}.lpx-m{position:absolute;left:14px;right:14px;top:60px;border-top:2px solid var(--muted,#8a93ad)}.lpx-m i{position:absolute;top:-6px;width:2px;height:10px;margin-left:-1px;background:var(--muted,#8a93ad)}.lpx-m span{position:absolute;top:20px;font-size:12.5px;white-space:nowrap;transform:translateX(-50%);text-align:center;color:var(--ink)}.lpx-m span b{display:block;font-size:15px}.lpx-m .a{left:-14px!important;transform:none;text-align:left}.lpx-m .z{left:auto!important;right:-14px;transform:none;text-align:right}.lpx-l input{-webkit-appearance:none;appearance:none;position:absolute;left:0;top:39px;width:100%;height:44px;margin:0;background:transparent;cursor:grab}.lpx-l input::-webkit-slider-runnable-track{height:28px;background:transparent}.lpx-l input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border-radius:50%;background:#3567e0;border:3px solid #fff;box-shadow:0 1px 4px rgba(26,29,46,.3)}.lpx-l input::-moz-range-track{background:transparent}.lpx-l input::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#3567e0;border:3px solid #fff}.lpx-l input:disabled{opacity:0}.lpx-r{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px}.lpx-r .input{width:110px;flex:none}.lpx-r .tile{flex:none;width:auto;padding:0 18px;min-height:46px}.lpx-r b{white-space:nowrap;color:var(--ink)}.lpx-o{display:grid;gap:8px;margin:0 0 8px}.lpx-o .tile{min-height:48px;width:100%}';
      card.body.innerHTML = '<style>' + css + '</style><div class="lpx-t">' + [1, 2, 3].map(function (k) { return '<div class="sub" style="margin:0">Row ' + k + '<b>' + val(k) + '</b></div>'; }).join('') + '</div>' +
        '<p class="sub lpx-q">What about row 20? Slide to leap there, in one go or in stops.</p><div class="lpx-l"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg><div class="lpx-m" aria-hidden="true"></div><input type="range" min="3" max="20" value="4" aria-label="Leap to which row"></div><div class="lpx-in"></div><p class="sub lpx-n" role="status"></p>';
      var $ = function (c) { return card.body.querySelector(c); }, R = $('.lpx-l input'), Q = $('.lpx-q'), I = $('.lpx-in'), M = $('.lpx-n');
      var X = function (k) { return (k - 3) / 17 * 100; };
      var arc = function (a, b, dash) { var h = Math.min(84, 26 + (X(b) - X(a)) * .9); return '<path' + (dash ? ' stroke-dasharray="5 6"' : '') + ' d="M' + X(a) + ' 100Q' + (X(a) + X(b)) / 2 + ' ' + (100 - 2 * h) + ' ' + X(b) + ' 100"/>'; };
      var paint = function () {
        var o = '', m = '', i; for (i = 1; i < lands.length; i++) o += arc(lands[i - 1], lands[i]);
        if (at < N) o += arc(at, to, true); $('.lpx-l svg').innerHTML = o;
        for (i = 3; i <= N; i++) m += '<i style="left:' + X(i) + '%"></i>';
        m += '<span class="a">Row 3<b>27</b></span><span class="z">Row 20' + (at === N ? '<b>95</b>' : '') + '</span>';
        var mid = lands.filter(function (k) { return X(k) > 24 && X(k) < 76; }).pop(); if (mid) m += '<span style="left:' + X(mid) + '%">Row ' + mid + '<b>' + val(mid) + '</b></span>';
        $('.lpx-m').innerHTML = m; var L = $('.lpx-to'); if (L) L.textContent = 'Row ' + to;
      };
      var ask = function (label, fn) {
        I.innerHTML = '<div class="lpx-r"><b class="lpx-to">' + label + '</b><input class="input" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Your number"><button type="button" class="tile">Check</button></div>';
        var b = I.querySelector('.input'), go = function () { var x = Number(b.value.replace(/[^\d]/g, '')); if (b.value.trim()) fn(x, b); };
        I.querySelector('.tile').onclick = go; b.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      };
      var back = function () {
        tries = 0; Q.textContent = 'Now go backwards. Which row has 131 seats?';
        ask('Row', function (x, b) {
          if (x !== 29 && !tries++) { M.textContent = x === 28 ? 'Close: that is how many come after row 1. Count row 1 as well.' : x > 0 && x < 60 ? 'Row ' + x + ' has ' + val(x) + ' seats. You want 131.' : 'Not that one. Start from a row you know.'; b.select(); return; }
          if (x !== 29) all = false; I.querySelector('.tile').disabled = b.disabled = true; M.textContent = ''; card.grade(all, all ? 'row 20 has 95, and row 29 has 131' : 'not all right the first time', s.why);
        });
      };
      var rule = function () {
        Q.textContent = 'Which rule gives row n, for any n?';
        var L = ['19 + 4 × n', '19 + 4 × (n − 1)', '4 + 19 × (n − 1)'];
        I.innerHTML = '<div class="lpx-o">' + L.map(function (x, i) { return '<button type="button" class="tile" data-i="' + i + '">' + x + '</button>'; }).join('') + '</div>';
        t.$all('button', I).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-i'); if (i !== 1) all = false; back(); M.textContent = i === 1 ? '' : 'Try n = 1 in yours: it gives ' + (i ? 4 : 23) + ', but row 1 has 19. The rule is 19 + 4 × (n − 1).'; }; });
      };
      var leap = function () {
        ask('Row ' + to, function (x, b) {
          var right = val(to), gap = to - at;
          if (x !== right && !tries++) { M.textContent = [to, gap + 1, gap - 1].some(function (k) { return x === val(at) + 4 * k; }) ? 'From row ' + at + ' to row ' + to + ' is ' + gap + (gap === 1 ? ' step.' : ' steps. Count them again.') : x === 4 * to ? 'Row 1 did not start from nothing: it already has 19.' : 'Not ' + x + '. Check it, or try a shorter leap first.'; b.select(); return; }
          if (x !== right) all = false;
          M.textContent = x === right ? '' : 'Row ' + to + ' has ' + right + '.'; at = to; lands.push(at); tries = 0;
          if (at === N) { R.disabled = true; paint(); return rule(); }
          Q.textContent = 'Row ' + at + ' has ' + right + '. Now on to row 20.'; to = at + 1; R.value = to; leap(); paint();
        });
      };
      R.oninput = function () { var v = Math.max(at + 1, +R.value); R.value = v; if (v !== to) { tries = 0; M.textContent = ''; } to = v; paint(); };
      leap(); paint();
    }
  },
  {
    date: '2026-12-28', id: 'cut', name: 'Same-size pieces',
    what: 'Two amounts with different bottoms, like 2/3 cup and 3/4 cup, shown as bars. Guess first: about how much is it? Then cut the pieces of each bar smaller until every piece is the same size, count them, and write the sum. Some days you take one away from the other.',
    graded: 'On the phone, every number made by the app. The guess is not marked. Any equal size of piece counts, not only the biggest, and so does an answer in lowest terms. Adding the bottoms is named.',
    subjects: 'Maths days on adding and subtracting fractions (5.NF.A.1, 5.NF.A.2, 7.NS.A.1d). Everyday use: cups in a recipe, miles, hours, cans of paint. Not shown when your notes teach a method of their own. No study has tested this exact card.',
    sample: { chip: 'Same-size pieces', lesson: 'Adding fractions', diff: 'Medium',
      stem: 'A smoothie takes 2/3 cup of milk and 3/4 cup of yogurt. How much is that in all?',
      hint: 'Cut each bar into smaller pieces. Stop when a piece of one is as wide as a piece of the other.',
      why: '2/3 = 8/12 and 3/4 = 9/12. Now the pieces are the same size: 8/12 + 9/12 = 17/12 cups, which is 1 whole and 5/12 more.' },
    draw: function (card, s, t) {
      var F = [[2, 3], [3, 4]], k = [1, 1], all = true, tries = 0, guess = 0, D = 0;
      var css = '.ctx-r{display:grid;grid-template-columns:28px minmax(0,1fr);gap:6px 10px;align-items:center;margin:0 0 10px}.ctx-f{display:inline-flex;flex-direction:column;text-align:center;font-weight:650;line-height:1.15;color:var(--ink)}.ctx-f>span:first-child{border-bottom:2px solid currentColor}.ctx-b{display:flex;height:38px;border:2px solid var(--ink);border-radius:6px;overflow:hidden}.ctx-b i{flex:1 1 0;min-width:0;border-left:2px solid var(--ink)}.ctx-b i:first-child{border-left:0}.ctx-b i.n{border-left:1px dashed var(--ink)}.ctx-b i.a{background:#5f8af3}.ctx-b i.b{background:rgba(95,138,243,.4)}.ctx-c{grid-column:2;display:flex;justify-content:flex-end;align-items:center;gap:8px}.ctx-c .sub{margin:0}.ctx-c .tile,.ctx-g .tile{justify-content:center;text-align:center}.ctx-c .tile{flex:none;width:46px;min-height:44px;padding:0;font-size:20px}.ctx-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ctx-g .tile{padding:0 4px;min-height:48px}.ctx-e{display:flex;align-items:center;gap:8px;margin:4px 0 10px;font-weight:650;color:var(--ink)}.ctx-e .ctx-f{gap:4px}.ctx-e .ctx-f>span{border:0;border-top:2px solid currentColor;padding-top:6px;min-height:44px}.ctx-e .ctx-f .input{flex:none;width:56px;height:44px;min-height:44px;padding:0;text-align:center}';
      var frac = function (a, b) { return '<span class="ctx-f"><span>' + a + '</span><span>' + b + '</span></span>'; };
      var cells = function (r) { var o = '', i, n = F[r][1] * k[r]; for (i = 0; i < n; i++) o += '<i class="' + (i < F[r][0] * k[r] ? (r ? 'b' : 'a') : '') + (i % k[r] ? ' n' : '') + '"></i>'; return o; };
      card.body.innerHTML = '<style>' + css + '</style>' + [0, 1].map(function (r) { return '<div class="ctx-r">' + frac(F[r][0], F[r][1]) + '<div class="ctx-b" data-b="' + r + '">' + cells(r) + '</div><div class="ctx-c" hidden style="display:none"><span class="sub" data-s="' + r + '">not cut yet</span><button type="button" class="tile" data-r="' + r + '" data-d="-1" aria-label="Bigger pieces">−</button><button type="button" class="tile" data-r="' + r + '" data-d="1" aria-label="Cut each piece smaller">+</button></div></div>'; }).join('') +
        '<p class="sub ctx-q">Guess first: about how much will it be?</p><div class="ctx-in"><div class="ctx-g">' + ['Less than ½', '½ to 1', 'More than 1'].map(function (x, i) { return '<button type="button" class="tile" data-g="' + i + '">' + x + '</button>'; }).join('') + '</div></div><p class="sub ctx-n" role="status"></p>';
      var $ = function (c) { return card.body.querySelector(c); }, Q = $('.ctx-q'), I = $('.ctx-in'), M = $('.ctx-n');
      t.$all('.ctx-c button', card.body).forEach(function (b) { b.onclick = function () {
        var r = +b.getAttribute('data-r'), v = k[r] + (+b.getAttribute('data-d')); if (v < 1 || v > 8 || v * F[r][1] > 24) return;
        k[r] = v; $('[data-b="' + r + '"]').innerHTML = cells(r); $('[data-s="' + r + '"]').textContent = v === 1 ? 'not cut yet' : 'each piece cut in ' + v; M.textContent = ''; }; });
      var sum = function () {
        Q.textContent = 'Every piece is the same size now, ' + D + ' to a whole. Count them.';
        var f = function (l) { return '<input class="input" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="' + l + '">'; };
        I.innerHTML = '<div class="ctx-e"><span class="ctx-f">' + f('Shaded on the top bar') + '<span>' + D + '</span></span>+<span class="ctx-f">' + f('Shaded on the bottom bar') + '<span>' + D + '</span></span>=<span class="ctx-f">' + f('Top of the answer') + f('Bottom of the answer') + '</span></div><button type="button" class="tile">Check</button>';
        var B = t.$all('.input', I), go = function () {
          var v = B.map(function (b) { return parseInt(b.value, 10); }), e = v.findIndex(function (x) { return isNaN(x); }); if (e >= 0) { B[e].focus(); return; }
          var tops = v[0] === D * 2 / 3 && v[1] === D * 3 / 4, ok = tops && v[3] > 0 && v[2] * 12 === 17 * v[3];
          if (!ok && !tries++) { M.textContent = !tops ? 'Every piece was cut, so the shaded part is more pieces now. Count the shaded ones on each bar.' : v[3] === 2 * D ? 'Putting pieces together does not make them smaller. They are still ' + D + ' to a whole.' : 'The pieces are the same size now: how many are shaded in all?'; return; }
          B.forEach(function (b) { b.disabled = true; }); I.querySelector('.tile').disabled = true;
          M.textContent = 'You guessed ' + ['less than ½', 'between ½ and 1', 'more than 1'][guess] + (guess === 2 ? ', and it is.' : '. It is more than 1.');
          card.grade(ok, v[2] + '/' + v[3] + ' cups', s.why);
        };
        B = Array.prototype.slice.call(B); B.forEach(function (b, i) { b.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); if (i < 3) B[i + 1].focus(); else go(); } }; });
        I.querySelector('.tile').onclick = go;
      };
      t.$all('.ctx-g button', card.body).forEach(function (b) { b.onclick = function () {
        guess = +b.getAttribute('data-g'); t.$all('.ctx-c', card.body).forEach(function (c) { c.hidden = false; c.style.display = ''; });
        Q.textContent = 'These pieces are different sizes. Cut them until every piece is the same size.';
        I.innerHTML = '<button type="button" class="tile">They are the same size</button>';
        I.querySelector('button').onclick = function () {
          var a = 3 * k[0], c = 4 * k[1]; if (a !== c) { M.textContent = 'Not yet. A piece of the ' + (a < c ? 'top' : 'bottom') + ' bar is still wider.'; return; }
          D = a; M.textContent = ''; t.$all('.ctx-c', card.body).forEach(function (x) { x.style.display = 'none'; }); sum();
        };
      }; });
    }
  },
  {
    date: '2026-12-27', id: 'root', name: 'Square it up',
    what: 'A square patio or a cube box with only its area or volume. Pick the true equation, then hunt for the side on a number line: the two whole numbers it lies between, then the line zooms in to tenths, then which end comes closer. Squares and cubes that are whole numbers are found straight on the line.',
    graded: 'On the phone, every number made by the app. A wrong tap is multiplied out so you see if it is too big or too small. Picking 4 × s is named as the distance around.',
    subjects: 'Maths days on square roots, cube roots and irrational numbers (8.EE.A.2, 8.NS.A.2). Everyday use: the side of a room, a garden or a box from its size. No study has tested this exact card.',
    sample: { chip: 'Square it up', lesson: 'Square roots', diff: 'Hard',
      stem: 'A square dog pen must cover 30 m². How long is one side, to the nearest tenth?',
      hint: 'A square\'s area is side × side. Which number times itself gets there?',
      why: '5.4² = 29.16 and 5.5² = 30.25. 30.25 is nearer to 30, so the side is about 5.5 m.' },
    draw: function (card, s, t) {
      var all = true, miss = 0;
      var css = '.rtx-l{display:flex;margin:6px 0 2px}.rtx-l button{flex:1 1 0;min-width:0;height:52px;padding:0;border:1.5px solid var(--line);border-left-width:0;background:var(--card);color:var(--ink);font:600 15px var(--sans);cursor:pointer;position:relative}.rtx-l button:first-child{border-left-width:1.5px;border-radius:12px 0 0 12px}.rtx-l button:last-child{border-radius:0 12px 12px 0}.rtx-l button:empty::before{content:"";position:absolute;left:0;right:0;bottom:11px;height:2px;background:var(--blue);opacity:.45}.rtx-l button:disabled{cursor:default;opacity:.45}.rtx-l button.no{background:rgba(239,68,68,.16)}.rtx-m{position:relative;height:18px;font-size:11px;color:var(--muted)}.rtx-m span{position:absolute;transform:translateX(-50%)}.rtx-m span:first-child{transform:none}.rtx-m span:last-child{transform:translateX(-100%)}.rtx-o{display:flex;gap:8px;flex-wrap:wrap}.rtx-o button{flex:1 1 90px;min-height:50px}';
      card.body.innerHTML = '<style>' + css + '</style><p class="sub rtx-q">Which equation says that?</p><div class="rtx-in"></div><p class="sub rtx-n" role="status"></p>';
      var q = card.body.querySelector('.rtx-q'), box = card.body.querySelector('.rtx-in'), n = card.body.querySelector('.rtx-n');
      var row = function (list, fn) {
        box.innerHTML = '<div class="rtx-o">' + list.map(function (x, i) { return '<button type="button" class="tile" data-i="' + i + '">' + t.esc(x) + '</button>'; }).join('') + '</div>';
        t.$all('button', box).forEach(function (b) { b.onclick = function () { fn(+b.getAttribute('data-i')); }; });
      };
      var line = function (count, lab, right, say, next) {
        miss = 0;
        var h = '', m = '', i;
        for (i = 0; i < count; i++) h += '<button type="button" data-i="' + i + '" aria-label="between ' + lab(i) + ' and ' + lab(i + 1) + '"></button>';
        for (i = 0; i <= count; i++) m += '<span style="left:' + (i / count * 100) + '%">' + (count < 8 || i % 2 === 0 ? lab(i) : '') + '</span>';
        box.innerHTML = '<div class="rtx-l">' + h + '</div><div class="rtx-m" aria-hidden="true">' + m + '</div>';
        t.$all('.rtx-l button', box).forEach(function (b) {
          b.onclick = function () {
            var j = +b.getAttribute('data-i');
            if (j !== right) { all = false; b.disabled = true; b.classList.add('no'); n.textContent = say(j); if (++miss < 2) return; }
            next();
          };
        });
      };
      var sq = function (v) { return Math.round(v * v * 100) / 100; };
      var ends = function () {
        q.textContent = 'Which one comes closer to 30?'; n.textContent = '';
        row(['5.4  (5.4² = 29.16)', '5.5  (5.5² = 30.25)'], function (i) { card.grade(all && i === 1, i ? '5.5 m' : '5.4 m', s.why); });
      };
      var tenths = function () {
        q.textContent = 'Zoomed in: 5 to 6. Which tenth holds it?'; n.textContent = '5² = 25 and 6² = 36, so it is in between.';
        line(10, function (i) { return (50 + i) / 10; }, 4, function (j) { return j > 4 ? (50 + j) / 10 + '² = ' + sq((50 + j) / 10) + ', already past 30. Go lower.' : (51 + j) / 10 + '² = ' + sq((51 + j) / 10) + ', still short of 30. Go higher.'; }, ends);
      };
      row(['s² = 30', '4 × s = 30', '2 × s = 30'], function (i) {
        if (i) { all = false; n.textContent = i === 1 ? 'That is the distance around the square. The area is side × side.' : 'That is double the side, not side × side.'; }
        q.textContent = 'Between which two whole numbers is the side?';
        line(7, function (k) { return 2 + k; }, 3, function (j) { return j > 3 ? (2 + j) + '² = ' + sq(2 + j) + ', already past 30. Go lower.' : (3 + j) + '² = ' + sq(3 + j) + ', still short of 30. Go higher.'; }, tenths);
      });
    }
  },
  {
    date: '2026-12-27', id: 'packs', name: 'Make them match',
    what: 'Packs that have to come out even: add packs to two rows until the totals first meet, then work out the cost. Other days it is the other way round: share two kinds of things into equal bags, find the most bags with nothing left over, then fill in 48 + 36 = 12 × (__ + __).',
    graded: 'On the phone, every number made by the app. A match that is not the first one is told there is a sooner one; leftovers are shown.',
    subjects: 'Maths days on greatest common factor and least common multiple (6.NS.B.4). Everyday use: party packs, buses that leave together, making equal teams. No study has tested this exact card.',
    sample: { chip: 'Make them match', lesson: 'Least common multiple', diff: 'Medium',
      stem: 'Plates come in packs of 8 and cups in packs of 12. You need the same number of each, buying as few as you can.',
      hint: 'Watch the two totals. Add to whichever one is behind.',
      why: 'The counts first meet at 24: 3 packs of plates and 2 packs of cups. At $3 and $2 a pack that is 3 × 3 + 2 × 2 = $13.' },
    draw: function (card, s, t) {
      var size = [8, 12], n = [0, 0], all = true, tries = 0;
      var css = '.pkx-r{display:flex;align-items:center;gap:8px;margin:0 0 10px}.pkx-r b{font-variant-numeric:tabular-nums;min-width:2.4ch;text-align:right}.pkx-t{flex:1;min-width:0;display:flex;height:30px;border:1.5px dashed var(--line);border-radius:9px;overflow:hidden}.pkx-t span{flex:none;background:#3567e0;border-right:2px solid var(--card);color:#fff;font:600 11px/27px var(--sans);text-align:center;transition:width .2s cubic-bezier(.23,1,.32,1)}.pkx-r.c .pkx-t span{background:#6b7280}.pkx-r .tile{width:44px;min-width:44px;min-height:44px;padding:0;display:grid;place-items:center;font-size:20px}@media (prefers-reduced-motion:reduce){.pkx-t span{transition:none}}';
      var row = function (i, name) { return '<p class="sub" style="margin:0 0 4px">' + name + ', packs of ' + size[i] + '</p><div class="pkx-r' + (i ? ' c' : '') + '"><span class="pkx-t" id="pkx-k' + i + '"></span><b class="pkx-n' + i + '">0</b><button type="button" class="tile pkx-less" data-r="' + i + '" aria-label="Take away a pack of ' + name + '">−</button><button type="button" class="tile pkx-add" data-r="' + i + '" aria-label="Add a pack of ' + name + '">+</button></div>'; };
      card.body.innerHTML = '<style>' + css + '</style>' + row(0, 'Plates') + row(1, 'Cups') + '<button type="button" class="tile pkx-go">They match</button><div class="pkx-next"></div><p class="sub pkx-m" role="status"></p>';
      var m = card.body.querySelector('.pkx-m'), go = card.body.querySelector('.pkx-go'), nx = card.body.querySelector('.pkx-next'), K = t.$all('.pkx-t', card.body);
      var paint = function () {
        var scale = Math.max(n[0] * 8, n[1] * 12, 36);
        [0, 1].forEach(function (i) {
          while (K[i].children.length > n[i]) K[i].removeChild(K[i].lastChild);
          while (K[i].children.length < n[i]) K[i].appendChild(document.createElement('span'));
          Array.prototype.forEach.call(K[i].children, function (e) { e.style.width = size[i] / scale * 100 + '%'; e.textContent = size[i]; });
          card.body.querySelector('.pkx-n' + i).textContent = n[i] * size[i];
        });
        go.disabled = !(n[0] && n[1]);
      };
      t.$all('.pkx-add, .pkx-less', card.body).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-r'), v = n[i] + (b.classList.contains('pkx-add') ? 1 : -1); if (v < 0 || v > 9) return; n[i] = v; m.textContent = ''; paint(); }; });
      go.onclick = function () {
        var a = n[0] * 8, b = n[1] * 12;
        if (a !== b) { m.textContent = 'Not level yet: ' + a + ' and ' + b + '. Add to the shorter row.'; return; }
        if (a !== 24) { all = false; m.textContent = a + ' works, but they line up sooner. Find the first time.'; return; }
        go.hidden = true; go.style.display = 'none'; m.textContent = '';
        t.$all('.pkx-add, .pkx-less', card.body).forEach(function (x) { x.disabled = true; });
        nx.innerHTML = '<p class="sub">First match at 24. A pack of plates costs $3 and a pack of cups costs $2. What do you pay?</p><label class="label">$ <input class="input" inputmode="numeric" style="width:6em"></label> <button type="button" class="tile">Check</button>';
        var inp = nx.querySelector('input'), ck = nx.querySelector('button');
        var run = function () {
          var v = parseFloat(inp.value.replace(/[^\d.]/g, '')); if (isNaN(v)) return;
          if (v !== 13 && tries++ < 1) { m.textContent = 'Count the packs in each row, then pay for each pack.'; inp.select(); return; }
          card.grade(all && v === 13, '$' + inp.value, s.why);
        };
        ck.onclick = run; inp.onkeydown = function (e) { if (e.key === 'Enter') run(); }; inp.focus();
      };
      paint();
    }
  },
  {
    date: '2026-12-26', id: 'bar', name: 'Fill the bar',
    what: 'A percent story about something that already is a bar: a download, a book, a fund, a fish tank. Drag or tap both numbers and the ? to where they belong, work out the missing one, then the bar moves on and asks you a different kind.',
    graded: 'On the phone, every number made by the app. Named hints say only what your number is (that is the percent, that is the empty part, that is more than the whole), never how to work it out. While the percent is missing, the bar says it is not to scale.',
    subjects: 'Maths days on percents: finding the part, the percent or the whole (6.RP.A.3c). Everyday use: battery, downloads, goals, tickets sold. No method is taught, so it stays when your notes show a teacher\'s own.',
    sample: { chip: 'Fill the bar', lesson: 'Percents', diff: 'Medium',
      stem: 'Mia has read 84 pages, and her e-reader says 35%. How many pages are in the whole book?',
      hint: 'What would the bar say at the very end, when it is full? That is the whole.',
      why: '240 pages is the whole, the 100% end of the bar. 84 pages is the part, and it is 35% of the whole. Later, 180 pages is 75% of the same whole.' },
    draw: function (card, s, t) {
      var want = { p: '35%', a: '84 pages', w: '?' }, put = {}, chip = '', tries = 0, all = true, step = 0;
      var css = '.bfx{background:var(--raised);border:1px solid var(--line);border-radius:14px;padding:10px 16px 12px;margin:6px 0 12px}.bfx-in{--p:50;container-type:inline-size;position:relative}.bfx-r{position:relative;height:46px}.bfx-r.e{height:24px}.bfx-r.w{height:50px}' +
        '.bfx-t{position:relative;height:36px;border-radius:10px;overflow:hidden;background:var(--line)}.bfx-f{position:absolute;inset:0;background:#3567e0;transform-origin:0 50%;transform:scaleX(calc(var(--p)/100));transition:transform .6s cubic-bezier(.77,0,.175,1)}.bfx-in.open .bfx-f{opacity:.35}' +
        '.bfx-at{position:absolute;left:0;top:4px;transform:translateX(clamp(0px,calc(var(--p)*1cqw - 50%),calc(100cqw - 100%)));transition:transform .6s cubic-bezier(.77,0,.175,1)}.bfx-r.w .bfx-s{position:absolute;right:0;bottom:0}' +
        '.bfx-s{min-width:92px;min-height:38px;padding:0 9px;border:1.5px dashed var(--muted);border-radius:10px;background:var(--card);color:var(--ink);font:600 15px/1 var(--sans);white-space:nowrap;cursor:pointer}.bfx-s.want{border-color:var(--blue);border-style:solid}.bfx-s:disabled{border-color:transparent;background:none;min-width:0;opacity:1;cursor:default}' +
        '.bfx-n{position:absolute;left:0;top:2px;font-size:12px;color:var(--muted)}.bfx-h{position:absolute;right:0;top:0;font:600 15px/1.2 var(--sans);color:var(--ink)}.bfx-c{touch-action:none;user-select:none;-webkit-user-select:none}.bfx-c.on{border-color:var(--blue)!important;box-shadow:inset 0 0 0 1px var(--blue)}@media (prefers-reduced-motion:reduce){.bfx-f,.bfx-at{transition:none}}';
      var slot = function (k, l) { return '<button type="button" class="bfx-s" data-k="' + k + '" aria-label="' + l + '"></button>'; };
      card.body.innerHTML = '<style>' + css + '</style><p class="sub bfx-q">Put both numbers and the ? in place.</p><div class="bfx"><div class="bfx-in open"><div class="bfx-r e"><span class="bfx-n">Not to scale yet.</span><span class="bfx-h">100%</span></div>' +
        '<div class="bfx-r"><span class="bfx-at">' + slot('p', 'Percent, above the bar') + '</span></div><div class="bfx-t"><div class="bfx-f"></div></div><div class="bfx-r"><span class="bfx-at">' + slot('a', 'Pages so far, under the bar') + '</span></div><div class="bfx-r w">' + slot('w', 'Pages at the 100% end') + '</div></div></div>' +
        '<div class="bfx-w"><div style="display:flex;flex-wrap:wrap;gap:8px;min-height:50px" class="bfx-b">' + ['84 pages', '?', '35%'].map(function (c) { return '<button type="button" class="tile bfx-c" data-c="' + c + '">' + c + '</button>'; }).join('') + '</div><button type="button" class="tile bfx-go" hidden>Check</button></div><p class="sub bfx-m" role="status"></p>';
      var $ = function (c) { return card.body.querySelector('.bfx-' + c); }, S = function (k) { return card.body.querySelector('.bfx-s[data-k="' + k + '"]'); }, K = ['p', 'a', 'w'], box = $('in'), m = $('m'), q = $('q'), w = $('w');
      var paint = function () {
        var n = 0, used = {};
        K.forEach(function (k) { S(k).textContent = put[k] || ''; if (put[k]) { n++; used[put[k]] = 1; } S(k).classList.toggle('want', !!put[k] || !!chip); });
        t.$all('.bfx-c', card.body).forEach(function (b) { var c = b.getAttribute('data-c'); b.hidden = !!used[c]; b.style.display = used[c] ? 'none' : ''; b.classList.toggle('on', chip === c); });
        $('go').hidden = n < 3; $('b').style.display = n < 3 ? 'flex' : 'none';
      };
      var place = function (k, c) { K.forEach(function (x) { if (put[x] === c) delete put[x]; }); put[k] = c; chip = ''; paint(); };
      K.forEach(function (k) { S(k).onclick = function () { if (step) return; if (chip) place(k, chip); else if (put[k]) { delete put[k]; paint(); } }; });
      t.$all('.bfx-c', card.body).forEach(function (b) {
        var c = b.getAttribute('data-c'), d = null, moved = false;
        b.onpointerdown = function (e) { d = [e.clientX, e.clientY]; moved = false; try { b.setPointerCapture(e.pointerId); } catch (x) {} };
        b.onpointermove = function (e) { if (!d) return; var x = e.clientX - d[0], y = e.clientY - d[1]; if (!moved && x * x + y * y < 64) return; moved = true; b.style.transform = 'translate(' + x + 'px,' + y + 'px)'; b.style.position = 'relative'; b.style.zIndex = 5; };
        b.onpointerup = function (e) {
          if (!d) return; d = null; b.style.transform = ''; b.style.zIndex = ''; if (!moved) return;
          K.forEach(function (k) { var r = S(k).getBoundingClientRect(); if (moved && e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 8 && e.clientY < r.bottom + 8) place(k, c); });
        };
        b.onpointercancel = function () { d = null; b.style.transform = ''; };
        b.onclick = function () { if (moved) { moved = false; return; } chip = chip === c ? '' : c; paint(); };
      });
      var show = function (p, a, wh, at) { [['p', p], ['a', a], ['w', wh]].forEach(function (x) { S(x[0]).disabled = true; S(x[0]).textContent = x[1]; }); box.classList.toggle('open', at === null); box.style.setProperty('--p', at === null ? 50 : at); $('n').hidden = at !== null; $('n').style.display = at === null ? '' : 'none'; };
      $('go').onclick = function () {
        var bad = K.filter(function (k) { return put[k] !== want[k]; });
        if (bad.length && tries++ < 1) { m.textContent = put.p !== want.p ? 'The top of the bar is for the percent. Under it go the pages.' : 'The 100% end is the whole thing, all of it. Read the story again: is that number what there is so far, or all there is?'; bad.forEach(function (k) { delete put[k]; }); paint(); return; }
        if (bad.length) { all = false; m.textContent = 'The whole is what you are looking for, so the ? goes at the 100% end.'; } else m.textContent = '';
        step = 1; show('35%', '84 pages', '?', 35); q.textContent = 'That is the story on a bar. Now work out the ? any way you like.'; askNow();
      };
      var askNow = function () {
        tries = 0;
        w.innerHTML = '<label class="label">? = <input class="input" inputmode="decimal" style="width:6em"> pages</label> <button type="button" class="tile">Check</button>';
        var i = w.querySelector('input'), g = w.querySelector('button');
        var run = function () {
          var v = parseFloat(i.value.replace(/[^\d.]/g, '')), ans = step === 1 ? 240 : 180; if (isNaN(v)) return;
          if (v !== ans && tries++ < 1) { m.textContent = step === 1 ? (v <= 84 ? 'The whole has to be bigger than the part, 84 pages.' : 'Not yet. 84 pages only reaches 35%. How much is there at 100%?') : v === 75 ? '75 is the percent. The question asks how many pages.' : v === 60 ? 'That is the empty part of the bar. The question asks for the filled part.' : v > 240 ? 'That is more than the whole, 240 pages. The bar is not full.' : 'Not yet. Is 75% more or less than half of the bar?'; i.select(); return; }
          if (v !== ans) all = false; m.textContent = v === ans ? '' : 'It is ' + ans + ' pages.';
          if (step === 1) { step = 2; show('75%', '?', '240 pages', 75); q.textContent = 'Right: the whole book is 240 pages. The next day it says 75%. How many pages has she read by then?'; if (v !== ans) q.textContent = q.textContent.replace('Right: the', 'The'); askNow(); return; }
          show('75%', '180 pages', '240 pages', 75); w.innerHTML = ''; card.grade(all, '240 pages, then 180 pages', s.why);
        };
        g.onclick = run; i.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } }; i.focus({ preventScroll: true });
      };
      paint();
    }
  },
  {
    date: '2026-12-26', id: 'trig', name: 'Stand at the angle',
    what: 'A ladder, a ramp, a kite string or a zip line, drawn to its real angle. Stand at the marked angle and name two sides from there, pick the equation that is true (sin, cos or tan), then find the length. The angle can be at the top, so the same side changes its name.',
    graded: 'On the phone, every number made by the app. The three values are printed, so no calculator is needed, and a calculator answer counts too. Named: a side called by the wrong name, the ratio upside down, dividing instead of multiplying, the wrong ratio, rounding too much.',
    subjects: 'Geometry days on sine, cosine and tangent (HSG.SRT.C.6, HSG.SRT.C.8). Everyday use: how high a ladder reaches, how long a ramp or wire is. It teaches one way of working, so it is off when your notes show a teacher\'s own method.',
    sample: { chip: 'Stand at the angle', lesson: 'Sine, cosine and tangent', diff: 'Hard',
      stem: 'A ladder 6 m long leans on a wall. The angle between the ladder and the wall is 24\u00b0. How far is its foot from the wall?',
      hint: 'Stand at the marked angle. The hypotenuse is across from the square corner, the opposite side is across from you, and the adjacent side is the other one you touch.',
      why: 'From the 24\u00b0 angle, the 6 m side is the hypotenuse and x is the opposite. Sine is opposite over hypotenuse, so sin 24\u00b0 = x/6. That gives x = 6 \u00d7 0.407 = 2.4 m, to the nearest tenth.' },
    draw: function (card, s, t) {
      var at = 0, all = true, tries = 0, named = [0, 0], done = false, busy = false, N = ['Opposite', 'Adjacent', 'Hypotenuse'];
      var css = '.tgx-fig{background:var(--raised);border:1px solid var(--line);border-radius:14px;padding:6px;margin:6px 0 10px}.tgx-fig svg{display:block;width:100%;max-width:380px;margin:0 auto}.tgx-l{stroke:var(--ink);stroke-width:2.5;stroke-linecap:round}.tgx-l.on{stroke:var(--blue);stroke-width:5}.tgx-w{fill:var(--line);stroke:var(--muted);stroke-width:1;stroke-opacity:.5}.tgx-b{fill:none;stroke:var(--muted);stroke-width:1;stroke-opacity:.5}' +
        '.tgx-fig text{font:600 16px var(--sans);fill:var(--ink)}.tgx-fig text.r{font-weight:500;font-size:13px;fill:var(--blue-ink)}.tgx-fig text.b{fill:var(--blue-ink)}.tgx-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:7px}.tgx-g .tile{padding-left:4px;padding-right:4px;justify-content:center;text-align:center}.tgx-e{grid-template-columns:1fr 1fr}.tgx-fr{display:inline-grid;text-align:center;vertical-align:middle;line-height:1.2;margin-left:5px}.tgx-fr span:first-child{border-bottom:1.5px solid currentColor;padding:0 5px}';
      var fig = function () {
        var br = '', y; for (y = 25; y < 176; y += 15) br += 'M190 ' + y + 'h22M' + (((y - 25) / 15) % 2 ? 197 : 205) + ' ' + y + 'v' + Math.min(15, 176 - y);
        return '<svg viewBox="0 0 320 218" role="img" aria-label="A ladder leaning on a wall. The 24 degree angle is at the top, between the ladder and the wall. The ladder is 6 metres, the ground is x."><path class="tgx-b" d="M8 176H312"/><path class="tgx-w" d="M190 20h22v156h-22z"/><path class="tgx-b" d="' + br + '"/>' +
          '<path d="M190 44v28a28 28 0 0 1 -11.4 -2.4z" fill="var(--blue)" fill-opacity=".22" stroke="var(--blue)" stroke-width="2"/><path class="tgx-b" d="M179 165v11h0M179 165h11"/><path class="tgx-l" d="M190 176V44"/><path class="tgx-l' + (at === 0 ? ' on' : '') + '" d="M131.2 176L190 44"/><path class="tgx-l' + (at === 1 ? ' on' : '') + '" d="M131.2 176H190"/><circle cx="190" cy="44" r="5.5" fill="var(--blue)"/>' +
          '<path d="M164 46L184 62" stroke="var(--blue)" stroke-width="1.25"/><text class="b" x="147" y="48" text-anchor="middle">24\u00b0</text><text x="148" y="108" text-anchor="end">6 m</text>' + (named[0] ? '<text class="r" x="148" y="124" text-anchor="end">hypotenuse</text>' : '') + '<text class="b" x="160" y="195" text-anchor="middle">' + (done ? '2.4 m' : 'x') + '</text>' + (named[1] ? '<text class="r" x="160" y="211" text-anchor="middle">opposite</text>' : '') + '</svg>';
      };
      card.body.innerHTML = '<style>' + css + '</style><div class="tgx-fig"></div><p class="sub tgx-q">Stand at the 24\u00b0 angle. What is the 6 m side from there?</p><div class="tgx-in"></div><p class="sub tgx-m" role="status"></p>';
      var $ = function (c) { return card.body.querySelector('.tgx-' + c); }, F = $('fig'), q = $('q'), inn = $('in'), m = $('m');
      var eq = function (o) { return o[0] + ' 24\u00b0 = <span class="tgx-fr"><span>' + o[1] + '</span><span>' + o[2] + '</span></span>'; };
      var names = function () {
        F.innerHTML = fig();
        inn.innerHTML = '<div class="tgx-g">' + N.map(function (n) { return '<button type="button" class="tile">' + n + '</button>'; }).join('') + '</div>';
        t.$all('.tile', inn).forEach(function (b, i) { b.onclick = function () {
          if (busy) return; var right = at ? 0 : 2, ok = i === right; if (!ok) all = false;
          m.textContent = ok ? '' : at ? 'It is the opposite: across the triangle, and it does not touch the marked angle.' : 'It is the hypotenuse: straight across from the square corner, and always the longest.';
          named[at] = 1; busy = true; F.innerHTML = fig();
          setTimeout(function () { busy = false; if (!at) { at = 1; q.textContent = 'And what is the side marked x?'; names(); } else { at = 2; F.innerHTML = fig(); eqs(); } }, ok ? 350 : 1400);
        }; });
      };
      var eqs = function () {
        var O = [['cos', '<i>x</i>', '6'], ['sin', '6', '<i>x</i>'], ['sin', '<i>x</i>', '6'], ['tan', '<i>x</i>', '6']];
        q.textContent = 'Which equation is true for this triangle?';
        inn.innerHTML = '<div class="tgx-g tgx-e">' + O.map(function (o) { return '<button type="button" class="tile" style="display:block">' + eq(o) + '</button>'; }).join('') + '</div>';
        t.$all('.tile', inn).forEach(function (b, i) { b.onclick = function () {
          if (i !== 2) all = false; m.textContent = i === 2 ? '' : (i === 1 ? 'Right ratio, upside down. ' : 'You have the hypotenuse and the opposite. ') + 'Sine is opposite over hypotenuse.';
          q.textContent = 'Now find x, to the nearest tenth.';
          inn.innerHTML = '<p style="font-size:1.2rem;font-weight:600;margin:4px 0">' + eq(O[2]) + '</p><p class="sub">sin 24\u00b0 = 0.407 &nbsp; cos 24\u00b0 = 0.914 &nbsp; tan 24\u00b0 = 0.445</p><label class="label"><i>x</i> = <input class="input" inputmode="decimal" style="width:6em"> m</label> <button type="button" class="tile">Check</button>';
          var x = inn.querySelector('input'), g = inn.querySelector('button');
          var run = function () {
            var v = parseFloat(x.value.replace(/[^\d.]/g, '')), good = Math.abs(v - 2.44) < .0601; if (isNaN(v)) return;
            if (!good && tries++ < 1) { m.textContent = Math.abs(v - 14.74) < .07 ? 'That divides. Check: does your x over 6 give 0.407?' : v === 2 ? 'So close. Keep one decimal place: the nearest tenth.' : Math.abs(v - 5.48) < .07 || Math.abs(v - 2.67) < .07 ? 'That uses a different value. Your equation says sin.' : 'Not yet. Put your x back into the equation: does it make 0.407?'; x.select(); return; }
            if (!good) all = false; m.textContent = ''; done = true; at = 1; F.innerHTML = fig(); inn.innerHTML = ''; q.textContent = ''; card.grade(all, '2.4 m', s.why);
          };
          g.onclick = run; x.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } }; x.focus({ preventScroll: true });
        }; });
      };
      names();
    }
  },
  {
    date: '2026-12-25', id: 'order', name: 'What goes first?',
    what: 'A short story, like friends splitting a pizza bill. Pick the line of maths that says it, then work it out one step at a time: tap the operation to do next and type its value. The line gets shorter until one number is left.',
    graded: 'On the phone, every number made by the app. Any step that is right to do now counts, even if there are two. Tapping too early gets one named hint (brackets first, × and ÷ before + and −, left to right, square first); the second time shows it.',
    subjects: 'Maths days on the order of operations and numerical expressions (5.OA.A.1, 5.OA.A.2, 6.EE.A.2c). Everyday use: splitting a bill, coupons, change, pay by the hour. No method is taught, so it stays when your notes show a teacher\'s own.',
    sample: { chip: 'What goes first?', lesson: 'Order of operations', diff: 'Medium',
      stem: '3 pizzas cost $12 each, and delivery for the whole order is $6. 6 friends split the bill equally. What does each one pay?',
      hint: 'Brackets first, then powers, then \u00d7 and \u00f7 from left to right, then + and \u2212 from left to right.',
      why: '(3 \u00d7 12 + 6) \u00f7 6 says the story: 3 \u00d7 12 = 36, then 36 + 6 = 42, then 42 \u00f7 6 = 7. Each friend pays $7.' },
    draw: function (card, s, t) {
      var all = true, step = 0, tries = 0, on = false;
      var B = 'Not yet. The part in brackets comes first.', X = 'Not yet. \u00d7 and \u00f7 come before + and \u2212.';
      /* each line: its pieces ([operation, why not yet, or '' when it is time]), the part worked out, its value */
      var L = [
        { p: ['(', '3', ['\u00d7', ''], '12', ['+', X], '6', ')', ['\u00f7', B], '6'], part: '3 \u00d7 12', v: 36, past: '(<b>3 \u00d7 12</b> + 6) \u00f7 6' },
        { p: ['(', '36', ['+', ''], '6', ')', ['\u00f7', B], '6'], part: '36 + 6', v: 42, past: '(<b>36 + 6</b>) \u00f7 6' },
        { p: ['42', ['\u00f7', ''], '6'], part: '42 \u00f7 6', v: 7, past: '<b>42 \u00f7 6</b>' }
      ];
      var opts = [['3 \u00d7 (12 + 6) \u00f7 6', 'That pays for delivery with every pizza.'], ['(3 \u00d7 12 + 6) \u00f7 6', ''], ['3 \u00d7 12 + 6 \u00f7 6', 'Without brackets only the delivery is split.']];
      card.body.innerHTML = '<p class="sub oo-q">Which line says that story?</p><div class="oo-past" style="color:var(--muted);font-size:1.1rem;line-height:1.7"></div><div class="oo-in"><div class="opts">' +
        opts.map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '">' + o[0] + '</button>'; }).join('') + '</div></div><p class="sub oo-n" role="status"></p>';
      var $ = function (c) { return card.body.querySelector('.oo-' + c); }, q = $('q'), past = $('past'), inn = $('in'), n = $('n');
      var paint = function () {
        on = false; tries = 0;
        var l = L[step];
        q.textContent = step ? 'What comes next?' : 'Work it out one step at a time. Tap what to do first.';
        inn.innerHTML = '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:5px;font-size:1.4rem;font-weight:500;min-height:52px">' + l.p.map(function (x, i) {
          return typeof x === 'string' ? '<span' + (step && x === String(L[step - 1].v) ? ' style="color:var(--blue-ink)"' : '') + '>' + x + '</span>' : '<button type="button" class="tile oo-op" data-i="' + i + '" style="display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;font-size:1.3rem;padding:0 8px" aria-label="' + { '\u00d7': 'times', '\u00f7': 'divided by', '+': 'plus' }[x[0]] + '">' + x[0] + '</button>'; }).join('') + '</div><div class="oo-box"></div>';
        t.$all('.oo-op', inn).forEach(function (b) { b.onclick = function () { tap(l.p[+b.getAttribute('data-i')][1]); }; });
      };
      var tap = function (why) {
        if (on) return;
        var l = L[step];
        if (why) { if (tries++ < 1) { n.textContent = why; return; } all = false; n.textContent = why + ' It is ' + l.part + ' now.'; } else n.textContent = '';
        on = true; tries = 0;
        t.$all('.oo-op', inn).forEach(function (b) { b.disabled = true; });
        inn.querySelector('.oo-box').innerHTML = '<label class="label" style="margin-top:8px">' + l.part + ' = <input class="input" inputmode="decimal" style="width:5em"></label> <button type="button" class="tile">Check</button>';
        var box = inn.querySelector('input'), go = inn.querySelector('.oo-box button');
        var run = function () {
          if (!box.value.trim()) return;
          var good = Number(box.value.replace(/[$\s]/g, '')) === l.v;
          if (!good && tries++ < 1) { n.textContent = 'Not quite. Work out ' + l.part + ' again.'; box.select(); return; }
          if (!good) all = false;
          n.textContent = good ? '' : l.part + ' is ' + l.v + '.';
          past.innerHTML += '<div>' + l.past.replace('<b>', '<b style="color:var(--ink);text-decoration:underline;text-decoration-color:#3567e0;text-underline-offset:4px">') + '</div>';
          if (++step < L.length) { paint(); return; }
          q.textContent = 'One number left, so that is the answer.'; inn.innerHTML = '<p style="font-size:1.4rem;font-weight:600;margin:6px 0">= $7</p>';
          card.grade(all, '$7', s.why);
        };
        go.onclick = run; box.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } };
        box.focus({ preventScroll: true });
      };
      t.$all('.opt', inn).forEach(function (b) { b.onclick = function () {
        var o = opts[+b.getAttribute('data-i')];
        if (o[1]) { all = false; n.textContent = o[1] + ' It is ' + opts[1][0] + '.'; }
        paint();
      }; });
    }
  },
  {
    date: '2026-12-25', id: 'wrap', name: 'Wrap the box',
    what: 'A real box opens out flat in front of you. Tap every face the job covers (a present has 6, a fish tank with no lid has 5, four walls are 4), type the area of one face of each size, then the total. Fold it up again whenever you like.',
    graded: 'On the phone, every number made by the app. One named hint for each step: only the three faces you can see, a lid that is not there, sides added instead of multiplied, one face of each size, the space inside instead of the outside.',
    subjects: 'Maths days on surface area and nets (6.G.A.4, 7.G.B.6). Everyday use: wrapping paper, cardboard, paint, glass for a tank. It works from the flat shape, so it is off when your notes show a teacher\'s own method.',
    sample: { chip: 'Wrap the box', lesson: 'Surface area', diff: 'Medium',
      stem: 'You wrap a present in a box 11 inches long, 6 inches wide and 9 inches high. The paper covers all of it, with no overlap. How much paper is that?',
      hint: 'Fold the box up and unfold it again. Which faces are covered, and which of those are the same size?',
      why: 'It covers 6 faces: front and back are 11 \u00d7 9 = 99 each, left and right are 6 \u00d7 9 = 54 each, top and bottom are 11 \u00d7 6 = 66 each. 99 + 99 + 54 + 54 + 66 + 66 = 438 square inches.' },
    draw: function (card, s, t) {
      var F = ['front', 'back', 'left', 'right', 'top', 'bottom'], area = { front: 99, back: 99, left: 54, right: 54, top: 66, bottom: 66 }, sides = { front: [11, 9], right: [6, 9], top: [11, 6] };
      var ask = ['front', 'right', 'top'], at = -1, on = {}, tries = 0, all = true, touched = false;
      var cap = function (f) { return f.charAt(0).toUpperCase() + f.slice(1); };
      var face = function (f) { return '<button type="button" class="wbx-face" data-f="' + f + '" aria-pressed="false" aria-label="' + cap(f) + ' face"><span>' + cap(f) + '</span><span class="wbx-a"></span></button>'; };
      var dim = function (st, x) { return '<span class="wbx-dim" style="' + st + '">' + x + ' in</span>'; };
      var css = '.wbx-fig{background:var(--raised);border:1px solid var(--line);border-radius:14px;padding:26px 8px 26px 42px;margin:6px 0 10px;overflow:hidden}.wbx-net{container-type:inline-size;max-width:380px;margin:0 auto}' +
        '.wbx-plane{--u:calc(100cqw / 34);position:relative;height:calc(var(--u)*21);perspective:900px}.wbx-h{position:absolute;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.77,0,.175,1)}' +
        '.wbx-front{left:calc(var(--u)*6);top:calc(var(--u)*6);width:calc(var(--u)*11);height:calc(var(--u)*9)}.wbx-top,.wbx-bottom{left:0;width:100%;height:calc(var(--u)*6)}.wbx-left,.wbx-right{top:0;height:100%;width:calc(var(--u)*6)}' +
        '.wbx-top{bottom:100%;transform-origin:50% 100%}.wbx-bottom{top:100%;transform-origin:50% 0}.wbx-left{right:100%;transform-origin:100% 50%}.wbx-right{left:100%;transform-origin:0 50%}.wbx-back{top:0;left:100%;height:100%;width:calc(var(--u)*11);transform-origin:0 50%}' +
        '.is-folded .wbx-front{transform:translateX(calc(var(--u)*5.5)) rotateX(-24deg) rotateY(-34deg) translateZ(calc(var(--u)*3))}.is-folded .wbx-top{transform:rotateX(90deg)}.is-folded .wbx-bottom{transform:rotateX(-90deg)}.is-folded .wbx-left{transform:rotateY(-90deg)}.is-folded .wbx-right,.is-folded .wbx-back{transform:rotateY(90deg)}' +
        '.wbx-face{position:absolute;inset:-.75px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;border:1.5px solid var(--blue);border-radius:0;background:var(--card);color:var(--ink);font:600 12px/1.1 var(--sans);touch-action:manipulation}' +
        '.wbx-face.on{background:#3567e0;border-color:var(--raised);color:#fff}.wbx-face.ask{box-shadow:inset 0 0 0 3px var(--ink)}.wbx-face:disabled{cursor:default;opacity:1}.wbx-face:focus-visible{outline:3px solid var(--ink);outline-offset:-4px}.wbx-a{font-weight:500}.wbx-a:empty{display:none}' +
        '.wbx-dim{position:absolute;font:500 12px/1 var(--sans);color:var(--ink);white-space:nowrap;transition:opacity .2s ease .5s}.is-folded .wbx-dim{opacity:0;transition-delay:0s}@media (prefers-reduced-motion:reduce){.wbx-h,.wbx-dim{transition:none}}';
      card.body.innerHTML = '<style>' + css + '</style><p class="sub wbx-q">Tap every face that gets covered.</p><div class="wbx-fig"><div class="wbx-net"><div class="wbx-plane is-folded"><div class="wbx-h wbx-front">' + face('front') +
        '<div class="wbx-h wbx-top">' + face('top') + '</div><div class="wbx-h wbx-bottom">' + face('bottom') + '</div><div class="wbx-h wbx-left">' + face('left') + '</div><div class="wbx-h wbx-right">' + face('right') + '<div class="wbx-h wbx-back">' + face('back') + '</div></div></div>' +
        dim('left:calc(var(--u)*11.5);top:-6px;transform:translate(-50%,-100%)', 11) + dim('left:calc(var(--u)*6 - 6px);top:calc(var(--u)*3);transform:translate(-100%,-50%)', 6) + dim('left:-6px;top:calc(var(--u)*10.5);transform:translate(-100%,-50%)', 9) +
        dim('left:calc(var(--u)*3);top:calc(var(--u)*15 + 6px);transform:translateX(-50%)', 6) + dim('left:calc(var(--u)*28.5);top:calc(var(--u)*15 + 6px);transform:translateX(-50%)', 11) +
        '</div></div></div><div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:8px"><button type="button" class="tile wbx-fold">Unfold it</button><button type="button" class="tile wbx-check" disabled>Check faces</button></div><div class="wbx-in"></div><p class="sub wbx-n" role="status"></p>';
      var $ = function (c) { return card.body.querySelector('.wbx-' + c); }, el = function (f) { return card.body.querySelector('.wbx-face[data-f="' + f + '"]'); };
      var plane = $('plane'), q = $('q'), inn = $('in'), n = $('n'), fold = $('fold'), chk = $('check');
      var set = function (v) { plane.classList.toggle('is-folded', v); fold.textContent = v ? 'Unfold it' : 'Fold it up'; };
      fold.onclick = function () { touched = true; set(!plane.classList.contains('is-folded')); };
      setTimeout(function () { if (!touched) set(false); }, 650);
      F.forEach(function (f) { el(f).onclick = function () {
        on[f] = !on[f]; el(f).classList.toggle('on', on[f]); el(f).setAttribute('aria-pressed', on[f] ? 'true' : 'false');
        var c = F.filter(function (x) { return on[x]; }).length; chk.disabled = !c; chk.textContent = c ? 'Check ' + c + (c === 1 ? ' face' : ' faces') : 'Check faces';
      }; });
      chk.onclick = function () {
        if (F.some(function (f) { return !on[f]; })) {
          if (tries++ < 1) { n.textContent = 'Some are missing. A picture of a box shows three faces, but there are more round the back and underneath.'; return; }
          all = false; n.textContent = 'It covers all 6 faces.';
        } else n.textContent = '';
        F.forEach(function (f) { el(f).classList.add('on'); el(f).disabled = true; });
        chk.hidden = true; set(false); next();
      };
      var next = function () {
        at++; tries = 0;
        var f = ask[at];
        F.forEach(function (x) { el(x).classList.toggle('ask', x === f); });
        q.textContent = f ? 'Read the sides off the flat shape. What is the area of the ' + f + '?' : 'How much paper is that? Add up every blue face.';
        inn.innerHTML = '<label class="label">' + (f ? cap(f) : 'Total') + ' <input class="input" inputmode="decimal" style="width:6em"> sq in</label> <button type="button" class="tile">Check</button>';
        var box = inn.querySelector('input'), go = inn.querySelector('button');
        var run = function () {
          if (!box.value.trim()) return;
          var v = Number(box.value.replace(/[,\s]/g, '')), want = f ? area[f] : 438, good = v === want;
          if (!good && tries++ < 1) {
            n.textContent = f ? (v === sides[f][0] + sides[f][1] ? 'That adds the sides. Area is one side times the other.' : 'Its sides are ' + sides[f][0] + ' and ' + sides[f][1] + ' in.')
              : v === 219 ? 'That counts one face of each size. Which blue faces are still blank?' : v === 594 ? 'That is length \u00d7 width \u00d7 height: the space inside. This needs the flat faces outside.' : v === 26 ? 'That adds three edges. Add the areas of the faces.' : 'Not yet. There are 6 blue faces. Add the area of each one.';
            box.select(); return;
          }
          if (!good) all = false;
          n.textContent = good ? '' : 'It is ' + want + ' sq in.';
          if (f) { el(f).querySelector('.wbx-a').textContent = want; next(); return; }
          F.forEach(function (x) { el(x).querySelector('.wbx-a').textContent = area[x]; });
          inn.innerHTML = ''; q.textContent = ''; card.grade(all, '438 square inches', s.why);
        };
        go.onclick = run; box.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } };
        box.focus({ preventScroll: true });
      };
    }
  },
  {
    date: '2026-12-23', id: 'shadow', name: 'Shadow height',
    what: 'A post and a tree stand in the sun. First tap the part of the small triangle that matches what you do not know, then work out the missing length any way you like.',
    graded: 'On the phone, every number made by the app. A wrong side is a miss. The typed length gets one retry with a named hint: adding the same number of metres to both, or turning the ratio upside down.',
    subjects: 'Maths days on similar triangles and indirect measurement (8.G.A.5, HSG.SRT.B.5). Everyday use: finding the height of something too tall to measure. No method is taught, so it stays when your notes show a teacher\'s own.',
    sample: { chip: 'Shadow height', lesson: 'Similar triangles', diff: 'Medium',
      stem: 'At the same time of day, a 2 m post casts a 3 m shadow and a tree casts a 12 m shadow. How tall is the tree?',
      hint: 'The two triangles are the same shape: height goes with height, and shadow with shadow.',
      why: 'The two triangles are the same shape and the tree is 8 m. Check: the post is 2 m to 3 m of shadow, the tree 8 m to 12 m, the same ratio.' },
    draw: function (card, s, t) {
      var all = true, tries = 0;
      var line = function (on, x1, y1, x2, y2, ray) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (on ? '#3567e0' : ray ? '#8a93ad' : '#1a1d2e') + '" stroke-width="' + (on ? 5 : ray ? 1.75 : 2.5) + '"' + (ray ? ' stroke-dasharray="5 4"' : '') + ' stroke-linecap="round"/>'; };
      var lab = function (x, y, a, txt) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + a + '" font-size="13" fill="#1a1d2e">' + txt + '</text>'; };
      var fig = function (on, h) {
        var tri = function (x, w, ht) { return '<polygon points="' + x + ',142 ' + x + ',' + (142 - ht) + ' ' + (x + w) + ',142" fill="#eaf0fe"/>' + line(false, x, 142 - ht, x + w, 142, true) + line(on, x, 142, x, 142 - ht) + line(false, x, 142, x + w, 142); };
        return '<svg viewBox="0 0 320 180" style="display:block;width:100%;max-width:380px;margin:auto" role="img" aria-label="Two triangles of the same shape: a 2 metre post with a 3 metre shadow, and a tree with a 12 metre shadow"><line x1="4" x2="316" y1="142" y2="142" stroke="#c3cbe0"/>' +
          tri(40, 75, 50) + tri(160, 138, 92) + lab(34, 121, 'end', '2 m') + lab(77, 158, 'middle', '3 m') + lab(77, 176, 'middle', 'post') + lab(154, 100, 'end', h) + lab(229, 158, 'middle', '12 m') + lab(229, 176, 'middle', 'tree') + '</svg>';
      };
      card.body.innerHTML = '<div class="sd-f" style="background:#f7f9fe;border-radius:14px;padding:6px;margin:6px 0">' + fig(false, '?') + '</div><p class="sub sd-q">The tree\u2019s height is unknown. Which part of the small triangle matches it?</p><div class="sd-in"><div class="opts">' +
        ['Post (2 m)', 'Its shadow (3 m)', 'The sun\u2019s ray'].map(function (v, i) { return '<button type="button" class="opt" data-i="' + i + '">' + t.esc(v) + '</button>'; }).join('') + '</div></div><p class="sub sd-n" role="status"></p>';
      var f = card.body.querySelector('.sd-f'), q = card.body.querySelector('.sd-q'), inn = card.body.querySelector('.sd-in'), n = card.body.querySelector('.sd-n');
      t.$all('button', inn).forEach(function (b) { b.onclick = function () {
        if (+b.getAttribute('data-i') !== 0) { all = false; n.textContent = 'It matches the post: both stand straight up.'; }
        f.innerHTML = fig(true, '?');
        q.textContent = 'Now find the tree\u2019s height, any way you like.';
        inn.innerHTML = '<label class="label">Height <input class="input" inputmode="decimal" style="width:6em"> m</label> <button type="button" class="tile">Check</button>';
        var box = inn.querySelector('input'), go = inn.querySelector('button');
        var run = function () {
          if (!box.value.trim()) return;
          var v = Number(box.value.replace(/[m\s]/g, '')), good = v === 8;
          if (!good && tries++ < 1) { n.textContent = v === 11 ? 'That adds 9 m to both. Triangles of the same shape grow by times, not by plus.' : 'The big triangle has to be the same shape as the small one.'; box.select(); return; }
          if (!good) all = false;
          f.innerHTML = fig(true, '8 m'); inn.innerHTML = ''; q.textContent = ''; n.textContent = '';
          card.grade(all, '8 m', s.why);
        };
        go.onclick = run; box.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } };
        box.focus({ preventScroll: true });
      }; });
    }
  },
  {
    date: '2026-12-23', id: 'draw', name: 'Draw the line',
    what: 'A story with a start and a rate. Tap points on a grid to plot it (a line under the grid says what each tap means), place two that fit, and the line draws itself. Then say when it reaches a target.',
    graded: 'On the phone. Any two points that fit are right. Each point gets one retry with a named hint: starting from zero, going the wrong way, putting the start at 1. The typed number gets one retry too.',
    subjects: 'Maths days on graphing linear equations and slope-intercept form (8.F.B.4, HSA.CED.A.2). Everyday use: gym costs, savings, taxi fares, a burning candle. No method is taught, so it stays when your notes show a teacher\'s own.',
    sample: { chip: 'Draw the line', lesson: 'Graphing linear equations', diff: 'Medium',
      stem: 'A climbing gym charges $10 to join and then $5 for each visit.',
      hint: 'Where does it start, at 0 visits?',
      why: 'It starts at $10 and goes up $5 each visit: 10 + 5 \u00d7 6 = 40, so 6 visits.' },
    draw: function (card, s, t) {
      var pts = [], cur = null, all = true, tries = 0, X = function (x) { return 46 + x * 32; }, Y = function (y) { return 264 - y / 5 * 23; };
      var grid = function (line, done) {
        var o = '', i;
        for (i = 0; i <= 8; i++) o += '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="34" y2="264" stroke="#e1e6f2"/><text x="' + X(i) + '" y="280" text-anchor="middle" font-size="12.5" fill="#3d465f">' + i + '</text>';
        for (i = 0; i <= 10; i++) o += '<line x1="46" x2="302" y1="' + Y(i * 5) + '" y2="' + Y(i * 5) + '" stroke="#e1e6f2"/>' + (i % 2 ? '' : '<text x="39" y="' + (Y(i * 5) + 4) + '" text-anchor="end" font-size="12.5" fill="#3d465f">' + i * 5 + '</text>');
        o += '<path d="M46 34 V264 H302" fill="none" stroke="#5b6480" stroke-width="1.75"/><text x="4" y="18" font-size="12.5" font-weight="600" fill="#1a1d2e">Total ($)</text><text x="302" y="296" text-anchor="end" font-size="12.5" font-weight="600" fill="#1a1d2e">Visits</text>';
        if (line) o += '<line x1="46" x2="302" y1="' + Y(40) + '" y2="' + Y(40) + '" stroke="#1a1d2e" stroke-dasharray="6 4"/><line x1="' + X(0) + '" y1="' + Y(10) + '" x2="' + X(8) + '" y2="' + Y(50) + '" stroke="#3567e0" stroke-width="3"/>';
        if (done) o += '<circle cx="' + X(6) + '" cy="' + Y(40) + '" r="7" fill="#fff" stroke="#1a1d2e" stroke-width="2.5"/>';
        pts.forEach(function (p) { o += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="6.5" fill="#3567e0" stroke="#fff" stroke-width="2"/>'; });
        if (cur) o += '<circle cx="' + X(cur[0]) + '" cy="' + Y(cur[1]) + '" r="8" fill="rgba(53,103,224,.22)" stroke="#3567e0" stroke-width="2.25"/>';
        return o;
      };
      card.body.innerHTML = '<p class="sub ln-q">Put two points on the graph, any two that fit.</p><div style="background:#f7f9fe;border-radius:14px;padding:6px"><svg class="ln-s" viewBox="0 0 320 302" style="display:block;width:100%;max-width:400px;margin:auto;cursor:crosshair;touch-action:manipulation" tabindex="0" role="application" aria-label="Graph grid. Arrow keys move the point, Enter places it.">' + grid() + '</svg></div><div class="ln-in"><p class="sub ln-r" aria-live="polite">Tap a point on the grid.</p><button type="button" class="tile ln-go">Place point</button></div><p class="sub ln-n" role="status"></p>';
      var svg = card.body.querySelector('.ln-s'), q = card.body.querySelector('.ln-q'), inn = card.body.querySelector('.ln-in'), n = card.body.querySelector('.ln-n'), r = card.body.querySelector('.ln-r');
      var set = function (x, k) { if (pts.length > 1) return; cur = [Math.max(0, Math.min(8, x)), Math.max(0, Math.min(10, k)) * 5]; svg.innerHTML = grid(); r.textContent = 'At ' + cur[0] + (cur[0] === 1 ? ' visit: $' : ' visits: $') + cur[1]; };
      var place = function () {
        if (!cur || pts.length > 1) return;
        var x = cur[0], y = cur[1];
        if (pts.some(function (p) { return p[0] === x; })) { n.textContent = 'You already have a point at ' + x + '.'; return; }
        if (y !== 10 + 5 * x) {
          if (tries++ < 1) { n.textContent = y === 5 * x ? 'That starts from 0. The story already has $10 at 0 visits.' : (y === 10 && x === 1) ? '$10 is where it starts, at 0 visits, not at 1 visit.' : 'Not on the line: start with $10, then add $5 for each visit.'; cur = null; svg.innerHTML = grid(); return; }
          all = false; x = pts.some(function (p) { return p[0] === 0; }) ? 1 : 0; y = 10 + 5 * x; n.textContent = 'At ' + x + ' it is $' + y + '. That point is on the graph now.';
        } else n.textContent = '';
        pts.push([x, y]); cur = null; tries = 0; svg.innerHTML = grid();
        if (pts.length < 2) return;
        svg.innerHTML = grid(true); q.textContent = 'There is your line. After how many visits has it cost $40 altogether?';
        inn.innerHTML = '<label class="label">Visits <input class="input" inputmode="decimal" style="width:6em"></label> <button type="button" class="tile">Check</button>';
        var box = inn.querySelector('input'), go = inn.querySelector('button');
        var run = function () {
          if (!box.value.trim()) return;
          var good = Number(box.value) === 6;
          if (!good && tries++ < 1) { n.textContent = Number(box.value) === 8 ? 'That forgets the $10 it starts with.' : 'Follow the dashed line until it meets yours, then look down.'; box.select(); return; }
          if (!good) all = false;
          svg.innerHTML = grid(true, true); inn.innerHTML = ''; q.textContent = ''; n.textContent = '';
          card.grade(all, '6 visits', s.why);
        };
        go.onclick = run; box.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } };
        box.focus({ preventScroll: true });
      };
      svg.onclick = function (e) {
        var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(svg.getScreenCTM().inverse());
        var x = Math.round((p.x - 46) / 32), k = Math.round((264 - p.y) / 23);
        if (x < 0 || x > 8 || k < 0 || k > 10) return;
        if (cur && cur[0] === x && cur[1] === k * 5) place(); else set(x, k);
      };
      svg.onkeydown = function (e) {
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (d) { e.preventDefault(); set(cur ? cur[0] + d[0] : 0, cur ? cur[1] / 5 + d[1] : 0); }
        else if (e.key === 'Enter') { e.preventDefault(); place(); }
      };
      card.body.querySelector('.ln-go').onclick = place;
    }
  },
  {
    date: '2026-12-22', id: 'receipts', name: 'Two orders',
    what: 'Two receipts, two prices you do not know. First tap the equation that says what order 1 says. Then buy order 1 enough times that one item matches order 2 (the receipt changes), type the new total, take order 2 away, and type each price.',
    graded: 'On the phone, every number made by the app. Credit needs every step (one retry each, with a named hint). Named slips: the counts swapped or added together, the money not multiplied with the items, adding instead of taking away, the price of all of them given as the price of one.',
    subjects: 'Maths days on systems of equations and elimination (8.EE.C.8c, HSA.CED.A.3, HSA.REI.C.6). Everyday use: working out prices from two receipts. It shows one method, so it switches off when your notes show a teacher\'s own method.',
    sample: { chip: 'Two orders', lesson: 'Solving systems of equations', diff: 'Hard',
      stem: 'At a food truck you see two orders. What does one taco cost, and one lemonade?',
      hint: 'Buy the first order enough times that the tacos match, then take the second order away.',
      why: 'A taco is $4 and a lemonade is $2.' },
    draw: function (card, s, t) {
      s.why = 'Order 1 is 2t + 3l = 14. Twice: 4t + 6l = 28. Take away 4t + 1l = 18: 5l = 10, so l = 2. Then 2t + 6 = 14, so t = 4. A taco is $4 and a lemonade is $2. Check order 2: 4 \u00d7 4 + 2 = 18.';
      var slip = function (h, a, b, tot) { return '<div style="flex:1 1 140px;background:#fff;color:#1a1d2e;border:1px solid #d5dbec;border-bottom:2px dashed #c3cbe0;border-radius:10px;padding:8px 12px"><b style="font-size:13px;color:#566079">' + h + '</b><div>' + a + '</div><div>' + b + '</div><div style="border-top:1px solid #d5dbec;margin-top:4px;padding-top:4px;font-weight:700">Total ' + tot + '</div></div>'; };
      card.body.innerHTML = '<div class="rc-s" style="display:flex;flex-wrap:wrap;gap:8px">' + slip('Order 1', '2 tacos', '3 lemonades', '$14') + slip('Order 2', '4 tacos', '1 lemonade', '$18') + '</div><p class="sub rc-q"></p><div class="rc-in"></div><p class="sub rc-n" role="status"></p>';
      var q = card.body.querySelector('.rc-q'), inn = card.body.querySelector('.rc-in'), n = card.body.querySelector('.rc-n'), all = true, tries = 0;
      var choose = function (text, list, right, note, next) {
        q.textContent = text; tries = 0;
        inn.innerHTML = '<div class="opts">' + list.map(function (v, i) { return '<button type="button" class="opt" data-i="' + i + '">' + t.esc(v) + '</button>'; }).join('') + '</div>';
        t.$all('button', inn).forEach(function (b) { b.onclick = function () {
          if (+b.getAttribute('data-i') === right) { n.textContent = ''; next(); }
          else { all = false; b.disabled = true; n.textContent = note; }
        }; });
      };
      var type = function (text, lab, want, note, next) {
        q.textContent = text; tries = 0;
        inn.innerHTML = '<label class="label">' + t.esc(lab) + ' <input class="input" inputmode="decimal" style="width:6em"></label> <button type="button" class="tile">Check</button>';
        var box = inn.querySelector('input'), go = inn.querySelector('button');
        var run = function () {
          if (!box.value.trim()) return;
          var good = Number(box.value.replace(/[$\s]/g, '')) === want;
          if (!good && tries++ < 1) { n.textContent = note; box.select(); return; }
          if (!good) all = false;
          n.textContent = good ? '' : 'It is ' + want + '.'; next();
        };
        go.onclick = run; box.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } };
        box.focus({ preventScroll: true });
      };
      choose('Let t be one taco and l one lemonade. Which equation says what order 1 says?', ['3t + 2l = 14', '2t + 3l = 14', '5(t + l) = 14'], 1, 'Each price keeps its own count: 2 tacos, 3 lemonades.', function () {
        choose('How many times would you buy order 1 to get 4 tacos too?', ['2 times', '3 times', '4 times'], 0, 'Count the tacos you would get.', function () {
          card.body.querySelector('.rc-s').innerHTML = slip('Order 1, 2 times', '4 tacos', '6 lemonades', '?') + slip('Order 2', '4 tacos', '1 lemonade', '$18');
          type('What does order 1 bought twice cost?', 'New total $', 28, 'Multiply the money by 2 as well.', function () {
            card.body.querySelector('.rc-s').innerHTML = slip('Order 1, 2 times', '<s>4 tacos</s>', '6 lemonades', '$28') + slip('Order 2', '<s>4 tacos</s>', '1 lemonade', '$18');
            type('Take order 2 away. The tacos cancel, leaving 5 lemonades. How much money is left?', 'Money left $', 10, 'Subtract the two totals.', function () {
              type('What does one lemonade cost?', 'l = $', 2, 'Share $10 among 5.', function () {
                type('Back to order 1: 2t + 3 \u00d7 2 = 14. What does one taco cost?', 't = $', 4, 'Take away the lemonades, then share by 2.', function () {
                  inn.innerHTML = ''; q.textContent = ''; card.grade(all, 'taco $4, lemonade $2', s.why);
                });
              });
            });
          });
        });
      });
    }
  },
  {
    date: '2026-12-22', id: 'fits', name: 'How many fit?',
    what: 'Dividing by a fraction, shown as how many of something fit. Pick the calculation, then lay whole batches along a strip until no more fit. If some is left over, say what part of a BATCH it is (not of a cup), then type the total.',
    graded: 'On the phone, every number made by the app. A wrong calculation, or two wrong taps on the strip, counts as a miss. Named slips: divided the wrong way round, multiplied, the leftover named as part of a cup, the part left out.',
    subjects: 'Maths days on dividing fractions (6.NS.A.1). Everyday use: cooking servings, ribbon, drinks, pet food. It shows one way to think, so it switches off when your notes show a teacher\'s own method.',
    sample: { chip: 'How many fit?', lesson: 'Dividing fractions', diff: 'Medium',
      stem: 'One batch of muffins uses 3/8 cup of flour. You have 1 1/4 cups. How many batches can you make, counting part of a batch?',
      hint: 'Ask how many 3/8s fit in 1 1/4. What is left is a part of one batch.',
      why: '1 1/4 \u00f7 3/8: three whole batches fit, with 1/8 cup left. A batch needs 3/8 cup, so 1/8 cup is 1/3 of a batch. Answer: 3 1/3.' },
    draw: function (card, s, t) {
      var laid = 0, all = true, miss = 0;
      var strip = function (left) {
        var o = '<rect x="8" y="6" width="300" height="40" rx="4" fill="#fff" stroke="#8a93ad"/>', i;
        for (i = 1; i < 10; i++) o += '<line x1="' + (8 + i * 30) + '" x2="' + (8 + i * 30) + '" y1="' + (i === 8 ? 6 : 34) + '" y2="46" stroke="' + (i === 8 ? '#566079' : '#c3cbe0') + '"/>';
        for (i = 0; i < laid; i++) o += '<rect x="' + (8 + i * 90) + '" y="6" width="90" height="26" rx="3" fill="' + (i % 2 ? '#dde7ff' : '#c9d8ff') + '" stroke="#3567e0"/><text x="' + (53 + i * 90) + '" y="24" text-anchor="middle" font-size="14" fill="#1a2f66">' + (i + 1) + '</text>';
        if (left) o += '<rect x="278" y="6" width="30" height="26" rx="3" fill="#eaf0fd" stroke="#3567e0" stroke-width="2" stroke-dasharray="4 3"/>';
        o += '<text x="8" y="64" text-anchor="middle" font-size="14" fill="#3d4560">0</text><text x="248" y="64" text-anchor="middle" font-size="14" fill="#3d4560">1</text><text x="308" y="80" text-anchor="end" font-size="14" fill="#3d4560">1 1/4 cups in all</text>';
        return '<svg viewBox="0 0 316 84" style="display:block;width:100%;max-width:420px;margin:auto" role="img" aria-label="A strip of 1 and a quarter cups">' + o + '</svg>';
      };
      card.body.innerHTML = '<div class="fn-f" style="background:#f7f9fe;border-radius:14px;padding:6px;margin:6px 0" hidden></div><p class="sub fn-q">Which calculation answers this?</p><div class="fn-in"></div><p class="sub fn-n" role="status"></p>';
      var f = card.body.querySelector('.fn-f'), q = card.body.querySelector('.fn-q'), inn = card.body.querySelector('.fn-in'), n = card.body.querySelector('.fn-n');
      var type = function (text, wantN, wantD, note, next) {
        var tries = 0; q.textContent = text;
        inn.innerHTML = '<input class="input" style="width:8em" inputmode="text" aria-label="Type a number or fraction"> <button type="button" class="tile">Check</button>';
        var box = inn.querySelector('input'), go = inn.querySelector('button');
        var run = function () {
          var m = /^(?:(\d+) )?(\d+)\/(\d+)$|^(\d+)$/.exec(box.value.trim().replace(/\s+/g, ' '));
          if (!box.value.trim()) return;
          var good = !!m && (m[4] ? +m[4] * wantD === wantN : ((+m[1] || 0) * +m[3] + +m[2]) * wantD === wantN * +m[3]);
          if (!good && tries++ < 1) { n.textContent = note; box.select(); return; }
          if (!good) all = false;
          n.textContent = good ? '' : 'Not quite.'; next(box.value.trim());
        };
        go.onclick = run; box.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } };
        box.focus({ preventScroll: true });
      };
      var lay = function () {
        f.hidden = false; f.innerHTML = strip(false);
        q.textContent = 'Lay batches of 3/8 cup along the strip until no more whole ones fit.';
        inn.innerHTML = '<button type="button" class="tile a">Lay one batch</button> <button type="button" class="tile b">No more fit</button>';
        var wrong = function (msg) { if (++miss >= 2) all = false; n.textContent = msg; };
        inn.querySelector('.a').onclick = function () { if (laid >= 3) { wrong('Only 1/8 cup is left, and a batch needs 3/8 cup.'); return; } laid++; n.textContent = ''; f.innerHTML = strip(false); };
        inn.querySelector('.b').onclick = function () {
          if (laid < 3) { wrong('A whole batch still fits.'); return; }
          n.textContent = ''; f.innerHTML = strip(true);
          type('1/8 cup is left (dashed). What part of a batch is that?', 1, 3, 'That is a part of a batch, not of a cup. A batch is 3/8 cup.', function () {
            type('So how many batches altogether?', 10, 3, 'Three whole batches, plus the part.', function (v) { inn.innerHTML = ''; q.textContent = ''; card.grade(all, v, s.why); });
          });
        };
      };
      inn.innerHTML = '<div class="opts"><button type="button" class="opt" data-k="flip">3/8 \u00f7 1 1/4</button><button type="button" class="opt" data-k="ok">1 1/4 \u00f7 3/8</button><button type="button" class="opt" data-k="times">1 1/4 \u00d7 3/8</button></div>';
      t.$all('button', inn).forEach(function (b) { b.onclick = function () {
        var k = b.getAttribute('data-k'); if (k !== 'ok') all = false;
        n.textContent = k === 'ok' ? '' : 'It is 1 1/4 \u00f7 3/8: how many 3/8s fit in 1 1/4.'; lay();
      }; });
    }
  },
  {
    date: '2026-12-21', id: 'net', name: 'Above and below zero',
    what: 'A real reading below zero that changes three times: a cold day, a drone under a cliff top, an overdrawn account, a game score. A number line draws each reading as you type it (a minus key sits beside the box, because a phone number pad has none). Last you type how far apart the START and the END are. They sit on opposite sides of zero, so you add the two pieces; the distance is never one of the changes in the story.',
    graded: 'On the phone, every number made by the app. Credit needs every step (one retry each, with a named hint). Named slips: going down when it should go up, adding the two sizes without noticing one is below zero, dropping the minus, falling from the start again, taking the signs off the distance (9 - 6 instead of 9 + 6).',
    subjects: 'Maths days on integers, negative numbers, absolute value and the number line (6.NS.C.5, 7.NS.A.1c). Everyday use: weather, money owed, elevation, scores. Numbers only, so it stays when a teacher\'s own method is set.',
    sample: { chip: 'Above and below zero', lesson: 'Adding and subtracting integers', diff: 'Medium',
      stem: 'Maya has overspent, so her account shows -$9. She deposits $12, pays a $6 bill, then deposits $11 more. How many dollars better off is she at the end than at the start?',
      hint: 'Rising goes up the number line, falling goes down, and zero is not the end of it. The two readings are on opposite sides of zero.',
      why: 'Up 12 from -9 goes through zero: -9 + 12 = 3. Down 6: 3 - 6 = -3. Up 11: -3 + 11 = 8. From -9 up to zero is 9, and from zero up to 8 is 8, so 9 + 8 = 17 dollars. It is not 8 - 9: that drops the signs, and the two pieces are on opposite sides of zero.' },
    draw: function (card, s, t) {
      var R = [-9, 3, -3, 8], NM = ['Start', 'Deposit', 'Bill', 'Deposit 2'], Q = ['after the first deposit', 'after the bill', 'after the second deposit'], got = 0;
      var Y = function (v) { return 12 + (11 - v) / 28 * 196; };
      var fmt = function (n) { return (n < 0 ? '\u2212' : '') + '$' + Math.abs(n); };
      var fig = function (k, gap) {
        var o = '<line x1="120" x2="120" y1="8" y2="212" stroke="#8a93ad" stroke-width="2"/><line x1="30" x2="210" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="#1a1d2e" stroke-width="2" stroke-dasharray="5 4"/><text x="24" y="' + (Y(0) + 4) + '" text-anchor="end" font-size="13" fill="#566079">$0</text>';
        if (gap) o += '<line x1="100" x2="100" y1="' + Y(8) + '" y2="' + Y(-9) + '" stroke="#3567e0" stroke-width="3" stroke-linecap="round"/>';
        for (var i = 0; i <= k; i++) o += '<circle cx="120" cy="' + Y(R[i]) + '" r="7" fill="#3567e0" stroke="#fff" stroke-width="2"/><text x="136" y="' + (Y(R[i]) + 4) + '" font-size="13" font-weight="500" fill="#1a1d2e">' + t.esc(NM[i] + ': ' + fmt(R[i])) + '</text>';
        return '<div style="background:#f7f9fe;border-radius:14px;padding:8px;margin:6px 0"><svg viewBox="0 0 320 220" style="display:block;width:100%;max-width:340px;margin:auto" role="img" aria-label="A vertical number line with zero marked">' + o + '</svg></div>';
      };
      var box = function (i, lab) { return '<p><label>' + lab + ' <button type="button" class="tile nt-m" data-i="' + i + '" aria-label="Minus sign" style="min-height:40px;min-width:40px;padding:0 10px;justify-content:center">\u2212</button> <input class="input nt-i" data-i="' + i + '" inputmode="text" style="width:5em"></label></p>'; };
      card.body.innerHTML = '<div class="nt-fig">' + fig(0, false) + '</div>' +
        box(1, 'Reading ' + Q[0] + '?') + box(2, 'Reading ' + Q[1] + '?') + box(3, 'Reading ' + Q[2] + '?') +
        '<p><label>How many dollars better off at the end than at the start? <input class="input nt-g" inputmode="decimal" style="width:5em"></label></p>';
      var num = function (v) { v = String(v).replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\s$,]/g, ''); return /^[+-]?\d+$/.test(v) ? Number(v) : NaN; };
      var ins = t.$all('.nt-i', card.body), g = t.$('.nt-g', card.body);
      var ready = function () { card.ready(ins.every(function (x) { return x.value.trim(); }) && !!g.value.trim()); };
      t.$all('.nt-m', card.body).forEach(function (b) { b.addEventListener('click', function () { var x = ins[+b.getAttribute('data-i') - 1]; x.value = /^[\u2212-]/.test(x.value) ? x.value.replace(/^[\u2212-]/, '') : '\u2212' + x.value; x.focus(); ready(); }); });
      ins.concat([g]).forEach(function (x) { x.addEventListener('input', ready); });
      card.needsCheck(function () {
        var vals = ins.map(function (x) { return num(x.value); }), gap = num(g.value), ok = vals[0] === 3 && vals[1] === -3 && vals[2] === 8 && gap === 17;
        t.$('.nt-fig', card.body).innerHTML = fig(3, true);
        card.grade(ok, '3, \u22123, 8; 17 dollars', (gap === -1 ? 'You took the signs off. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-21', id: 'prop', name: 'Does it scale?',
    what: 'A price list or log as a table: apples by the pound, photo prints, gas, a runner, bowling, a taxi, a climbing gym, a skating rink, a phone plan. Half are proportional, half hide a fixed fee. You divide every row to get the cost for ONE, say whether that stays the same, and then predict a bigger number. If a fee is hiding, you find what each extra one adds and the fee paid once, and the prediction uses both. Scaling one row up is the tempting mistake, and it is named.',
    graded: 'On the phone, every number made by the app. Credit needs the three divisions (one retry), the same-or-changes tap, and each number after it (one retry each). Named slips: the cost for one used as the rate, the whole first row used as the fee, scaling one row up so the fee is paid again and again, leaving the fee out.',
    subjects: 'Maths days on proportional relationships, ratio tables, constant of proportionality and non-proportional relationships (7.RP.A.2a, 8.F.A.3). Everyday use: any price with a joining fee or a start charge. It teaches one check (cost for one in every row), so a teacher\'s own method switches it off.',
    sample: { chip: 'Does it scale?', lesson: 'Proportional relationships', diff: 'Medium',
      stem: 'A skating rink lists its prices. Look at the table. How much for 12 hours? (2 hours $16, 4 hours $26, 5 hours $31)',
      hint: 'Divide each row to get the cost for ONE. If that number changes, a fee is hiding in the table.',
      why: 'For ONE: $16 \u00F7 2 = $8; $26 \u00F7 4 = $6.50; $31 \u00F7 5 = $6.20. It changes, so it is not proportional: a fixed $6 is paid once. Each extra one adds $5, so the rule is $5 \u00D7 (how many) + $6. For 12: $5 \u00D7 12 + $6 = $66. Scaling up one row would pay the fixed $6 again for every one.' },
    draw: function (card, s, t) {
      var X = [2, 4, 5], Y = [16, 26, 31], sameSel = null;
      var rows = X.map(function (x, i) { return '<tr><td style="padding:6px">' + x + '</td><td style="padding:6px">$' + Y[i] + '</td><td style="padding:6px"><input class="input pr-r" inputmode="decimal" style="width:4.5em" aria-label="Cost for one, row ' + (i + 1) + '"></td></tr>'; }).join('');
      card.body.innerHTML = '<div style="background:#f7f9fe;color:#1a1d2e;border-radius:14px;padding:10px;margin:6px 0"><table style="border-collapse:collapse;width:100%;max-width:340px;font-variant-numeric:tabular-nums"><caption style="text-align:left;font-size:13px;color:#566079">Part of the list</caption><thead><tr style="text-align:left;font-size:13px;color:#566079"><th style="padding:6px">Hours</th><th style="padding:6px">Cost</th><th style="padding:6px">Cost for ONE</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="sub">Divide each cost by its number. Is the cost for ONE the same in every row?</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="tile pr-s" data-v="1" aria-pressed="false" style="min-height:48px;justify-content:center;text-align:center">The same in every row</button><button type="button" class="tile pr-s" data-v="0" aria-pressed="false" style="min-height:48px;justify-content:center;text-align:center">It changes</button></div>' +
        '<p><label>If it changes, each extra hour adds $<input class="input pr-k" inputmode="decimal" style="width:4em"></label></p>' +
        '<p><label>The fixed amount paid once: $<input class="input pr-b" inputmode="decimal" style="width:4em"></label></p>' +
        '<p><label>How much for 12 hours? $<input class="input pr-a" inputmode="decimal" style="width:5em"></label></p>';
      var rs = t.$all('.pr-r', card.body), k = t.$('.pr-k', card.body), b = t.$('.pr-b', card.body), a = t.$('.pr-a', card.body);
      var ready = function () { card.ready(rs.every(function (x) { return x.value.trim(); }) && sameSel !== null && !!k.value.trim() && !!b.value.trim() && !!a.value.trim()); };
      t.$all('.pr-s', card.body).forEach(function (x) { x.addEventListener('click', function () { if (card.done) return; sameSel = x.getAttribute('data-v') === '1'; t.$all('.pr-s', card.body).forEach(function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); y.style.borderColor = y === x ? '#3567e0' : ''; }); ready(); }); });
      rs.concat([k, b, a]).forEach(function (x) { x.addEventListener('input', ready); });
      card.needsCheck(function () {
        var n = function (x) { return Number(x.value.replace(/[^0-9.]/g, '')); }, want = [8, 6.5, 6.2];
        var ok = rs.every(function (x, i) { return Math.abs(n(x) - want[i]) < 1e-9; }) && sameSel === false && n(k) === 5 && n(b) === 6 && n(a) === 66;
        card.grade(ok, '$8, $6.50, $6.20; it changes; $5 each, $6 once; $66', (n(a) === 96 || n(a) === 74.4 ? 'You scaled up one row, so the fixed amount was paid again and again. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-20', id: 'sides', name: 'Find the sides',
    what: 'A real rug, patio, garden bed or dog run that is a few feet longer than it is wide, with its area given. You pick the equation the story gives (area, not the distance around), pick the version with 0 on one side, then turn a dial through pairs of numbers that multiply to the last number. An area box fills in as you turn; you do the adding until the two middle boxes make the middle term. Then you tap what makes each bracket 0, and keep the answer a real side can be. The working builds up line by line, like on paper.',
    graded: 'On the phone, every number made by the app. Credit needs every step (the taps are one go; the dial, the zeros and the sides get one retry). Named slips: the perimeter or adding the sides, plus instead of minus, the right pair with the wrong signs, a zero with the bracket\'s own sign, a negative side.',
    subjects: 'Algebra 1 days on factoring x² + bx + c, solving quadratics by factoring and quadratic word problems (HSA.SSE.B.3a, HSA.REI.B.4b, HSA.CED.A.1 and A.3). Not on the formula, completing the square, graphing, or a not 1. Everyday use: rugs, rooms, gardens, anything rectangular with a known area.',
    sample: { chip: 'Find the sides', lesson: 'Factoring quadratics', diff: 'Hard',
      stem: 'A rug is 3 ft longer than it is wide. It covers 40 square feet of floor. How long is each side?',
      hint: 'Call the shorter side w. The other side is w + 3, and the two multiply to the area.',
      why: 'Area is width times length, so w(w + 3) = 40. Take 40 from both sides: w² + 3w − 40 = 0. 8 and −5 multiply to −40 and add to 3, so (w + 8)(w − 5) = 0. A product is 0 only when one bracket is 0: w = −8 or w = 5. A width cannot be negative, so the rug is 5 ft by 8 ft. Check: 5 × 8 = 40.' },
    draw: function (card, s, t) {
      var P = [[40, -1], [-40, 1], [20, -2], [-20, 2], [10, -4], [-10, 4], [8, -5], [-8, 5]], i = 0, eq = null, zero = null;
      var num = function (n) { return (n < 0 ? '−' : '') + Math.abs(n); };
      var tiles = function (cls, list) { return '<div style="display:grid;gap:8px;margin:6px 0 12px">' + list.map(function (x, k) { return '<button type="button" class="tile ' + cls + '" data-i="' + k + '" aria-pressed="false" style="min-height:46px;justify-content:flex-start;text-align:left">' + t.esc(x) + '</button>'; }).join('') + '</div>'; };
      card.body.innerHTML = '<div style="background:#f7f9fe;border-radius:14px;padding:8px;margin:6px 0"><svg class="fs-box" viewBox="0 0 320 168" style="display:block;width:100%;max-width:340px;margin:auto" role="img" aria-label="Area box"></svg></div>' +
        '<p class="sub">Call the width w. Which equation says what the story says?</p>' + tiles('fs-e', ['2w + 2(w + 3) = 40', 'w(w + 3) = 40', 'w + (w + 3) = 40']) +
        '<p class="sub">Which has 0 on one side?</p>' + tiles('fs-z', ['w² + 3w + 40 = 0', 'w² + 3w = 0', 'w² + 3w − 40 = 0']) +
        '<p class="sub">Every pair multiplies to −40. Turn to the one that adds to 3.</p>' +
        '<div style="display:grid;grid-template-columns:52px 1fr 52px;gap:8px;align-items:center;text-align:center;max-width:380px"><button type="button" class="tile fs-d" data-d="-1" aria-label="Pair before" style="min-height:48px;justify-content:center">←</button><b class="fs-p" aria-live="polite"></b><button type="button" class="tile fs-d" data-d="1" aria-label="Next pair" style="min-height:48px;justify-content:center">→</button></div>' +
        '<p><label>Width <input class="input fs-w" inputmode="decimal" style="width:4.5em"> ft</label> &nbsp; <label>Length <input class="input fs-l" inputmode="decimal" style="width:4.5em"> ft</label></p>';
      var paint = function () {
        var p = P[i], c = function (x, y, w, h, txt, mid) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (mid ? '#dfe8fd' : '#fff') + '" stroke="#8a93ad" stroke-width="1.5"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 5) + '" font-size="16" text-anchor="middle" fill="#1a1d2e">' + txt + '</text>'; };
        var e = function (x, y, a, txt) { return '<text x="' + x + '" y="' + y + '" font-size="16" font-weight="600" text-anchor="' + a + '" fill="#2452bd">' + txt + '</text>'; };
        t.$('.fs-box', card.body).innerHTML = e(130, 20, 'middle', 'w') + e(228, 20, 'middle', (p[0] < 0 ? '− ' : '+ ') + Math.abs(p[0])) + e(62, 67, 'end', 'w') + e(62, 133, 'end', (p[1] < 0 ? '− ' : '+ ') + Math.abs(p[1])) +
          c(74, 30, 112, 64, 'w²') + c(186, 30, 84, 64, num(p[0]) + 'w', 1) + c(74, 94, 112, 66, num(p[1]) + 'w', 1) + c(186, 94, 84, 66, '−40');
        t.$('.fs-p', card.body).textContent = num(p[0]) + ' and ' + num(p[1]);
      };
      var ready = function () { card.ready(eq !== null && zero !== null && !!t.$('.fs-w', card.body).value.trim() && !!t.$('.fs-l', card.body).value.trim()); };
      var pick = function (cls, set) { t.$all('.' + cls, card.body).forEach(function (b) { b.addEventListener('click', function () { if (card.done) return; set(+b.getAttribute('data-i')); t.$all('.' + cls, card.body).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); o.classList.toggle('sel', o === b); }); ready(); }); }); };
      pick('fs-e', function (k) { eq = k; }); pick('fs-z', function (k) { zero = k; });
      t.$all('.fs-d', card.body).forEach(function (b) { b.addEventListener('click', function () { if (card.done) return; i = (i + +b.getAttribute('data-d') + P.length) % P.length; paint(); }); });
      t.$all('input', card.body).forEach(function (x) { x.addEventListener('input', ready); });
      paint();
      card.needsCheck(function () {
        var n = function (c) { return Number(t.$(c, card.body).value.replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, '')); }, w = n('.fs-w'), l = n('.fs-l'), pr = P[i][0] + P[i][1];
        var lead = eq === 0 ? 'That first equation is the distance around, not the area. ' : eq === 2 ? 'Area multiplies the sides; it does not add them. ' : zero === 0 ? 'Taking 40 from both sides leaves minus 40. ' : zero === 1 ? 'The 40 cannot vanish. ' : pr === -3 ? 'Right pair, wrong signs: they add to −3. ' : pr !== 3 ? 'That pair adds to ' + num(pr) + ', not 3. ' : w < 0 || l < 0 ? 'A side cannot be negative. ' : '';
        card.grade(eq === 1 && zero === 2 && pr === 3 && w === 5 && l === 8, 'w(w + 3) = 40, (w + 8)(w − 5) = 0, so 5 ft by 8 ft', lead + s.why);
      });
    }
  },
  {
    date: '2026-12-20', id: 'cans', name: 'Two cans',
    what: 'Two cylinders drawn to scale: a tall thin one and a short wide one (soup cans, candles, vases, rainwater tanks, popcorn tubs). You guess first which holds more; the guess is never marked, and is shown again beside the answer. Then you halve each distance across for the radius, work out each volume as a number times π (radius × radius × height), and the cans fill as you get them. Last you tap which holds more and type how much more with 3.14. A dashed line rises inside the winner to show how far the other one would fill it.',
    graded: 'On the phone, every number made by the app; 3.14 and a calculator\'s π both count, to the nearest whole. One retry on each step. Named slips: the distance across used as the radius, the radius not squared, 2 × radius × height, forgetting π, giving all of the bigger one, adding the two.',
    subjects: 'Grade 8 maths days on the volume of cylinders, or of cylinders, cones and spheres together (8.G.C.9, resting on 7.G.B.4). Not on surface area or cone-only lessons. Everyday use: which can or tank holds more, buying by size.',
    sample: { chip: 'Two cans', lesson: 'Volume of cylinders', diff: 'Medium',
      stem: 'Two cans of soup cost the same. The tall one is 6 cm across and 12 cm high. The wide one is 10 cm across and 5 cm high. Which holds more soup?',
      hint: 'Halve the distance across to get the radius. Volume is π × radius × radius × height.',
      why: 'The tall can: radius 6 ÷ 2 = 3, so π × 3 × 3 × 12 = 108π. The wide can: radius 10 ÷ 2 = 5, so π × 5 × 5 × 5 = 125π. The wide can holds 125π − 108π = 17π more, and 3.14 × 17 = 53.38 cubic centimetres. The radius is multiplied in twice and the height only once, so being wider counts for more than being taller here.' },
    draw: function (card, s, t) {
      var guess = null, more = null, G = 160, k = 118 / 12;
      var can = function (cx, r, h, d, name, cls) {
        var w = r * k, H = h * k, ry = Math.max(4, w * .26), top = G - H, tx = function (x, y, a, v, c) { return '<text x="' + x + '" y="' + y + '" font-size="14" text-anchor="' + a + '" fill="' + (c || '#1a1d2e') + '">' + v + '</text>'; };
        return '<rect x="' + (cx - w) + '" y="' + top + '" width="' + 2 * w + '" height="' + H + '" fill="#fff" stroke="#8a93ad" stroke-width="1.5"/>' +
          '<rect class="' + cls + '" x="' + (cx - w) + '" y="' + top + '" width="' + 2 * w + '" height="' + H + '" fill="#c9d8fb" style="transform-origin:' + cx + 'px ' + G + 'px;transform:scaleY(0)' + (t.reduced ? '' : ';transition:transform .5s cubic-bezier(.23,1,.32,1)') + '"/>' +
          '<ellipse cx="' + cx + '" cy="' + G + '" rx="' + w + '" ry="' + ry + '" fill="#c9d8fb" stroke="#8a93ad" stroke-width="1.5"/><ellipse cx="' + cx + '" cy="' + top + '" rx="' + w + '" ry="' + ry + '" fill="#eef2fb" stroke="#8a93ad" stroke-width="1.5"/>' +
          '<line x1="' + (cx - w) + '" y1="' + top + '" x2="' + (cx + w) + '" y2="' + top + '" stroke="#2452bd" stroke-width="2"/>' +
          tx(cx, top - ry - 6, 'middle', d + ' cm') + tx(cx < 160 ? cx - w - 6 : cx + w + 6, top + H / 2 + 5, cx < 160 ? 'end' : 'start', h + ' cm') + tx(cx, G + ry + 18, 'middle', name, '#4b5470');
      };
      var lv = G - 108 / 25 * k;
      card.body.innerHTML = '<div style="background:#f7f9fe;border-radius:14px;padding:8px;margin:6px 0"><svg viewBox="0 0 320 200" style="display:block;width:100%;max-width:340px;margin:auto" role="img" aria-label="Two cylinders drawn to scale. The tall can is 6 cm across and 12 cm high. The wide can is 10 cm across and 5 cm high.">' +
        can(100, 3, 12, 6, 'tall can', 'cn-f') + can(212, 5, 5, 10, 'wide can', 'cn-f') +
        '<line class="cn-l" x1="' + (212 - 5 * k) + '" y1="' + lv + '" x2="' + (212 + 5 * k) + '" y2="' + lv + '" stroke="#1a1d2e" stroke-width="2.5" stroke-dasharray="6 4" opacity="0"/></svg></div>' +
        '<p class="sub">First a guess, no working yet: which holds more?</p><div class="opts cn-g" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">' + ['Tall one', 'Wide one', 'The same'].map(function (x, i) { return '<button type="button" class="tile" data-g="' + i + '" aria-pressed="false" style="min-height:46px;justify-content:center;text-align:center">' + x + '</button>'; }).join('') + '</div>' +
        '<p><label>Radius, tall <input class="input cn-r0" inputmode="decimal" style="width:3.5em"> cm</label> &nbsp; <label>Radius, wide <input class="input cn-r1" inputmode="decimal" style="width:3.5em"> cm</label></p>' +
        '<p><label>Volume, tall <input class="input cn-v0" inputmode="decimal" style="width:4em"> π cm³</label> &nbsp; <label>Volume, wide <input class="input cn-v1" inputmode="decimal" style="width:4em"> π cm³</label></p>' +
        '<p class="sub">Which holds more, and how much more? Use 3.14 for π.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + ['Tall can', 'Wide can'].map(function (x, i) { return '<button type="button" class="tile" data-m="' + i + '" aria-pressed="false" style="min-height:46px;justify-content:center;text-align:center">' + x + '</button>'; }).join('') + '</div>' +
        '<p><label>More by <input class="input cn-d" inputmode="decimal" style="width:5em"> cm³</label></p>';
      var val = function (c) { return Number(t.$(c, card.body).value.replace(/[^0-9.]/g, '')); };
      var ready = function () { card.ready(guess !== null && more !== null && ['.cn-r0', '.cn-r1', '.cn-v0', '.cn-v1', '.cn-d'].every(function (c) { return !!t.$(c, card.body).value.trim(); })); };
      var group = function (attr, set) { t.$all('[' + attr + ']', card.body).forEach(function (b) { b.addEventListener('click', function () { if (card.done) return; set(+b.getAttribute(attr)); t.$all('[' + attr + ']', card.body).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); o.classList.toggle('sel', o === b); }); ready(); }); }); };
      group('data-g', function (i) { guess = i; }); group('data-m', function (i) { more = i; });
      t.$all('input', card.body).forEach(function (x) { x.addEventListener('input', ready); });
      card.needsCheck(function () {
        var r0 = val('.cn-r0'), r1 = val('.cn-r1'), v0 = val('.cn-v0'), v1 = val('.cn-v1'), d = val('.cn-d');
        t.$all('.cn-f', card.body).forEach(function (f) { f.style.transform = 'scaleY(1)'; });
        t.$('.cn-l', card.body).setAttribute('opacity', '1');
        var okD = d >= 17 * 3.14 - .51 && d <= 17 * Math.PI + .51;
        var lead = (guess === 1 ? 'Your guess was right. ' : guess === 2 ? 'You guessed they hold the same. ' : 'You guessed the tall can. ') +
          (r0 === 6 || r1 === 10 ? 'The radius is half the distance across. ' : v0 === 432 || v1 === 500 ? 'You used the distance across instead of the radius. ' : v0 === 36 || v1 === 25 ? 'The radius has to be multiplied by itself. ' : d === 17 ? 'Multiply by 3.14 too. ' : '');
        card.grade(r0 === 3 && r1 === 5 && v0 === 108 && v1 === 125 && more === 1 && okD, '108π and 125π; the wide can holds 17π, about 53 cm³, more', lead + s.why + ' The dashed line shows how far the tall can would fill the wide one.');
      });
    }
  },
  {
    date: '2026-12-19', id: 'plan', name: 'Read the plan',
    what: 'A plan of a backyard, a park, a garden or a cafe drawn on a grid, where the side of one square stands for a real length. You count squares and type the real width and height, then type the real area (both sides grow, so the area grows twice over; one square lights up to show how much it really covers). Last you draw: make a pool, a skate area or a greenhouse of a given real size on the plan with plus and minus buttons, and watch it grow.',
    graded: 'On the phone, every number made by the app. Credit needs the sides, the area and the drawing (one retry each). Named slips: typing the squares on the paper, scaling the area in one direction only, giving the distance around, drawing the wrong size.',
    subjects: 'Maths days on scale drawings, scale factor, blueprints and floor plans (7.G.A.1). Everyday use: floor plans, maps, garden and room plans.',
    sample: { chip: 'Read the plan', lesson: 'Scale drawings', diff: 'Medium',
      stem: 'On this plan of a garden, the side of one square is really 4 feet. How much ground does the real lawn cover?',
      hint: 'Count the squares along each side, then turn BOTH sides into real lengths before you multiply.',
      why: 'The lawn is 3 squares by 2 squares. 3 × 4 = 12 ft and 2 × 4 = 8 ft, so the real area is 12 × 8 = 96 ft². Each square is 4 × 4 = 16 ft², so 6 squares × 4 = 24 is too small: it stretches only one direction. To draw the greenhouse, go back the other way: 16 ÷ 4 = 4 squares and 12 ÷ 4 = 3 squares.' },
    draw: function (card, s, t) {
      var C = 30, g = '', i, a = 1, b = 1, touched = false;
      for (i = 0; i <= 10; i++) g += '<line x1="' + (10 + i * C) + '" y1="8" x2="' + (10 + i * C) + '" y2="248"/>';
      for (i = 0; i <= 8; i++) g += '<line x1="10" y1="' + (8 + i * C) + '" x2="310" y2="' + (8 + i * C) + '"/>';
      var step = function (k, name) {
        return '<div role="group" aria-label="' + name + '"><span class="sub">' + name + '</span><div style="display:grid;grid-template-columns:46px 1fr 46px;align-items:center;text-align:center">' +
          '<button type="button" class="tile" data-k="' + k + '" data-d="-1" aria-label="' + name + ', one less" style="min-height:46px;padding:0;justify-content:center;text-align:center">−</button><b class="pl-n' + k + '" aria-live="polite">1</b><button type="button" class="tile" data-k="' + k + '" data-d="1" aria-label="' + name + ', one more" style="min-height:46px;padding:0;justify-content:center;text-align:center">+</button></div></div>';
      };
      card.body.innerHTML = '<div style="background:#f7f9fe;border-radius:14px;padding:8px;margin:6px 0"><svg viewBox="0 0 320 256" style="display:block;width:100%;max-width:360px;margin:auto" role="img" aria-label="A plan on a grid. The lawn is 3 squares wide and 2 squares tall.">' +
        '<rect x="40" y="38" width="90" height="60" fill="#c9d8fb" stroke="#3567e0" stroke-width="2"/><rect x="250" y="38" width="60" height="90" fill="#e7eaf1" stroke="#8a93ad"/>' +
        '<rect class="pl-c" x="40" y="38" width="30" height="30" fill="#3567e0" opacity="0"/><g stroke="#cfd8eb">' + g + '</g>' +
        '<text x="85" y="88" font-size="13" text-anchor="middle" fill="#1a1d2e">lawn</text><text x="280" y="88" font-size="12" text-anchor="middle" fill="#1a1d2e">shed</text>' +
        '<rect class="pl-i" x="40" y="158" width="30" height="30" fill="#1a1d2e" fill-opacity=".1" stroke="#1a1d2e" stroke-width="2"/></svg></div>' +
        '<p><label>Real width <input class="input pl-w" inputmode="decimal" style="width:4.5em"> ft</label> &nbsp; <label>Real height <input class="input pl-h" inputmode="decimal" style="width:4.5em"> ft</label></p>' +
        '<p><label>Real area <input class="input pl-a" inputmode="decimal" style="width:5em"> ft²</label></p>' +
        '<p class="sub">Now draw on the plan: a greenhouse that is really 16 ft wide and 12 ft tall.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' + step('a', 'Squares wide') + step('b', 'Squares tall') + '</div>';
      var ready = function () { card.ready(touched && ['.pl-w', '.pl-h', '.pl-a'].every(function (c) { return !!t.$(c, card.body).value.trim(); })); };
      t.$all('input', card.body).forEach(function (x) { x.addEventListener('input', ready); });
      t.$all('[data-k]', card.body).forEach(function (x) {
        x.addEventListener('click', function () {
          if (card.done) return;
          var d = +x.getAttribute('data-d'), r = t.$('.pl-i', card.body);
          if (x.getAttribute('data-k') === 'a') a = Math.max(1, Math.min(7, a + d)); else b = Math.max(1, Math.min(3, b + d));
          touched = true; r.setAttribute('width', a * C); r.setAttribute('height', b * C);
          t.$('.pl-na', card.body).textContent = a; t.$('.pl-nb', card.body).textContent = b; ready();
        });
      });
      card.needsCheck(function () {
        var n = function (c) { return Number(t.$(c, card.body).value.replace(/[^0-9.]/g, '')); }, ar = n('.pl-a');
        t.$('.pl-c', card.body).setAttribute('opacity', '1');
        card.grade(n('.pl-w') === 12 && n('.pl-h') === 8 && ar === 96 && a === 4 && b === 3, '12 ft by 8 ft, 96 ft², greenhouse 4 by 3 squares', (ar === 24 ? 'You stretched the area in one direction only. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-19', id: 'sci', name: 'Slide the point',
    what: 'A real very big or very small number: the way to the Moon, people on Earth, a hair, a blood cell, a virus. You slide the decimal point (arrows, a drag, or the keyboard) and it leaves a little curve for every hop, until the front number is from 1 up to 10. Then you type the power of ten and say if it is positive or negative. Last, you work out how many times as big one thing is as another.',
    graded: 'On the phone, with the facts and the answers stored in the app. Sliding is never marked wrong. Credit needs the power and the last answer (one retry each). Named slips: the wrong sign, counting zeros and not hops, subtracting the powers but forgetting the front numbers.',
    subjects: 'Maths days on scientific notation, powers of ten, very large and very small numbers (8.EE.A.3, 8.EE.A.4). Everyday use: space, germs, populations, reading numbers in science and the news.',
    sample: { chip: 'Slide the point', lesson: 'Scientific notation', diff: 'Medium',
      stem: 'The Moon is about 384,000 km away.',
      hint: 'Stop when one digit that is not 0 is in front of the point. Count the hops. Bigger than 10 means a positive power, smaller than 1 a negative one.',
      why: 'The point slides 5 places to the left to give a front number of 3.84. The number is bigger than 10, so the power is positive: 3.84 × 10⁵. To compare, divide the front numbers and subtract the powers: 3.84 ÷ 1.28 = 3, and 5 − 4 = 1. So it is 3 × 10¹ = 30.' },
    draw: function (card, s, t) {
      var D = '384000', pos = 6, neg = null, i, dig = '', arcs = '';
      for (i = 0; i < 6; i++) { dig += '<text class="si-d" x="' + (26 + 28 * i) + '" y="34" font-size="24" font-weight="600" text-anchor="middle" fill="#1a1d2e">' + D.charAt(i) + '</text>'; arcs += '<path class="si-a" d="M' + (15 + 28 * i) + ' 46 Q' + (26 + 28 * i) + ' 60 ' + (37 + 28 * i) + ' 46" fill="none" stroke="#3567e0" stroke-width="2" stroke-linecap="round" opacity="0"/>'; }
      card.body.innerHTML = '<div style="background:#f7f9fe;border-radius:14px;padding:10px;margin:6px 0"><svg class="si-s" viewBox="0 0 192 62" style="display:block;width:100%;max-width:260px;margin:auto;touch-action:pan-y;cursor:ew-resize" role="img" aria-label="The digits 3 8 4 0 0 0 with a decimal point you can move">' + dig + arcs +
        '<circle class="si-p" cx="0" cy="34" r="4.5" fill="#3567e0" style="transform:translateX(180px)' + (t.reduced ? '' : ';transition:transform .18s cubic-bezier(.23,1,.32,1)') + '"/></svg></div>' +
        '<p class="sub">Slide the blue point until the front number is at least 1 and less than 10.</p>' +
        '<div style="display:grid;grid-template-columns:52px 1fr 52px;gap:8px;align-items:center;text-align:center"><button type="button" class="tile" data-m="-1" aria-label="Move the point left" style="min-height:48px;padding:0;justify-content:center;text-align:center">←</button><div><span class="sub">Front number</span><br><b class="si-f" aria-live="polite">384000</b></div><button type="button" class="tile" data-m="1" aria-label="Move the point right" style="min-height:48px;padding:0;justify-content:center;text-align:center">→</button></div>' +
        '<p class="sub">Count the hops. Is the power positive or negative?</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="tile" data-s="0" aria-pressed="false" style="min-height:48px;justify-content:center;text-align:center">Positive</button><button type="button" class="tile" data-s="1" aria-pressed="false" style="min-height:48px;justify-content:center;text-align:center">Negative</button></div>' +
        '<p><label>Power of ten <input class="input si-e" inputmode="numeric" style="width:4em"></label></p>' +
        '<p><label>The Earth is about 1.28 × 10⁴ km across. How many Earths, side by side, would reach the Moon? <input class="input si-n" inputmode="decimal" style="width:5em"></label></p>';
      var set = function (p) {
        if (card.done) return;
        pos = Math.max(0, Math.min(6, p));
        t.$('.si-p', card.body).style.transform = 'translateX(' + (12 + 28 * pos) + 'px)';
        t.$all('.si-a', card.body).forEach(function (x, k) { x.setAttribute('opacity', k >= pos ? 1 : 0); });
        t.$all('.si-d', card.body).forEach(function (x, k) { x.setAttribute('fill', k >= pos && k > 2 ? '#a9b2c8' : '#1a1d2e'); });
        var tail = D.slice(pos).replace(/0+$/, '');
        t.$('.si-f', card.body).textContent = (D.slice(0, pos) || '0') + (tail ? '.' + tail : ''); ready();
      };
      var ready = function () { card.ready(pos < 6 && neg !== null && !!t.$('.si-e', card.body).value.trim() && !!t.$('.si-n', card.body).value.trim()); };
      t.$all('[data-m]', card.body).forEach(function (x) { x.addEventListener('click', function () { set(pos + +x.getAttribute('data-m')); }); });
      t.$all('[data-s]', card.body).forEach(function (x) { x.addEventListener('click', function () { if (card.done) return; neg = x.getAttribute('data-s') === '1'; t.$all('[data-s]', card.body).forEach(function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); y.style.borderColor = y === x ? '#3567e0' : ''; }); ready(); }); });
      t.$all('input', card.body).forEach(function (x) { x.addEventListener('input', ready); });
      var svg = t.$('.si-s', card.body), down = false, at = function (e) { var r = svg.getBoundingClientRect(); set(Math.round(((e.clientX - r.left) / r.width * 192 - 12) / 28)); };
      svg.addEventListener('pointerdown', function (e) { down = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} at(e); });
      svg.addEventListener('pointermove', function (e) { if (down) at(e); });
      ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { down = false; }); });
      card.needsCheck(function () {
        var e = Number(t.$('.si-e', card.body).value.replace(/[^0-9]/g, '')), n = Number(t.$('.si-n', card.body).value.replace(/[^0-9.]/g, ''));
        card.grade(pos === 1 && !neg && e === 5 && n === 30, '3.84 × 10⁵, 30 Earths', (neg && e === 5 ? 'The number is bigger than 10, so the power is positive. ' : n === 10 ? 'You subtracted the powers but left out the front numbers. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-18', id: 'grow', name: 'Grow or shrink',
    what: 'The same percent change again and again: savings with interest, a town growing, followers gained each week, a car losing value, medicine leaving the body. A bar for each year starts with only the first filled in. You pick the rule (multiply by the same number each time, or one of three look-alikes), type the amount after n steps (the bars then fill to scale), then type how much it changed in the LAST step, which is not the first step\'s change.',
    graded: 'On the phone, every amount made by the app and always a whole number. Credit needs the rule, the final amount and the last change right first time (one retry each). Named slips: adding the same amount each time (a straight line), stopping one step early, using only one step, giving the first step\'s change.',
    subjects: 'Maths days on exponential growth and decay, compound growth and half-life (HSF.LE.A.1, 7.RP.A.3). Everyday use: savings, population, followers, a car or phone losing value, medicine in the blood.',
    sample: { chip: 'Grow or shrink', lesson: 'Exponential growth and decay', diff: 'Medium',
      stem: 'Mia puts $1000 in an account that grows 10% every year. She never adds or takes out money. What is in it after 3 years?',
      hint: 'Each year multiplies by the same number. Find that number, then multiply again for every year.',
      why: 'Each year multiplies by 1.1 (it gains 10% of what is there NOW, not of the start). $1000 × 1.1 = $1100; $1100 × 1.1 = $1210; $1210 × 1.1 = $1331. The first year changed by $100, but the last changed by $121, because there was more to grow from. Adding $100 every year would give $1300, which is wrong.' },
    draw: function (card, s, t) {
      card.body.innerHTML = '<p><label>Which rule fits? <select class="input gr-r"><option value="">Pick one</option><option value="a">Add 10% of the start each year</option><option value="m">Multiply by 1.1 each year</option><option value="p">Multiply by 0.1 each year</option><option value="n">Add 10 each year</option></select></label></p>' +
        '<p><label>Amount after 3 years: $ <input class="input gr-a" inputmode="decimal" style="width:6em"></label></p>' +
        '<p><label>The first year it changed by $100. How much did it change in the LAST year? $ <input class="input gr-b" inputmode="decimal" style="width:6em"></label></p>';
      var on = function () { card.ready(!!t.$('.gr-r', card.body).value && !!t.$('.gr-a', card.body).value.trim() && !!t.$('.gr-b', card.body).value.trim()); };
      t.$all('input,select', card.body).forEach(function (i) { i.addEventListener('input', on); i.addEventListener('change', on); });
      card.needsCheck(function () {
        var n = function (c) { return Number(t.$(c, card.body).value.replace(/[^0-9.]/g, '')); };
        var r = t.$('.gr-r', card.body).value, a = n('.gr-a'), b = n('.gr-b');
        card.grade(r === 'm' && a === 1331 && b === 121, 'Multiply by 1.1, $1331, last change $121', (a === 1300 ? 'You added the same amount every year. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-18', id: 'cover', name: 'Cover it',
    what: 'Paint, tiles, sod or wrapping paper. A drawn rectangle shows the wall, floor or lawn (with a window or patio cut out where there is one). You type the area, then the exact division by what one can or roll covers, then the whole number the story needs: buying enough means round UP, but "how many whole gifts can you wrap" means round DOWN.',
    graded: 'On the phone, every number made by the app: the division always has at most 2 decimals, and rounding to the nearest is never the right whole number. Credit needs all three right first time (one retry each). Named slips: not taking the window or patio away, one coat instead of two, rounding to the nearest, rounding the wrong way.',
    subjects: 'Maths days on coverage, painting, flooring, tiling and rounding in context (7.G.B.6, 7.EE.B.3, MP.4: does the answer make sense). Everyday use: how much paint or tile to buy, how many plants fit.',
    sample: { chip: 'Cover it', lesson: 'Rounding in context', diff: 'Medium',
      stem: 'A wall is 12 ft wide and 9 ft tall. It has a window 3 ft by 4 ft that will not be painted. You will paint 2 coats. One can covers 60 square feet. How many cans do you buy?',
      hint: 'Find the area, divide by what one covers, then ask: can you buy part of a can?',
      why: '12 × 9 = 108, minus 3 × 4 = 12, leaves 96 square feet. Two coats need 96 × 2 = 192. 192 ÷ 60 = 3.2. You cannot buy part of a can, and the part left over still has to be covered: round UP to 4 cans. Rounding to the nearest (3) would leave you short.' },
    draw: function (card, s, t) {
      card.body.innerHTML = '<div class="panel" style="padding:10px;margin-top:8px;text-align:center"><svg viewBox="0 0 320 120" style="width:100%;max-width:300px;height:auto" role="img" aria-label="A 12 foot by 9 foot wall with a 3 by 4 foot window"><rect x="70" y="20" width="180" height="90" rx="4" fill="#e3ecff" stroke="#3567e0" stroke-width="2"/><rect x="200" y="28" width="40" height="44" rx="3" fill="#fff" stroke="#1a1d2e" stroke-dasharray="5 4"/><text x="160" y="14" text-anchor="middle" font-size="12" fill="#1a1d2e">12 ft</text><text x="62" y="68" text-anchor="end" font-size="12" fill="#1a1d2e">9 ft</text></svg></div>' +
        '<p><label>Area to paint, one coat (sq ft): <input class="input cv-a" inputmode="decimal" style="width:6em"></label></p>' +
        '<p><label>Two coats, divided by 60 (exact decimal): <input class="input cv-b" inputmode="decimal" style="width:6em"></label></p>' +
        '<p><label>Cans you buy (a whole number): <input class="input cv-c" inputmode="numeric" style="width:6em"></label></p>';
      var on = function () { card.ready(['.cv-a', '.cv-b', '.cv-c'].every(function (c) { return !!t.$(c, card.body).value.trim(); })); };
      t.$all('input', card.body).forEach(function (i) { i.addEventListener('input', on); });
      card.needsCheck(function () {
        var n = function (c) { return Number(t.$(c, card.body).value.replace(/[^0-9.]/g, '')); };
        var a = n('.cv-a'), b = n('.cv-b'), c = n('.cv-c');
        card.grade(a === 96 && Math.abs(b - 3.2) < 1e-9 && c === 4, '96 sq ft, 3.2, so 4 cans', (c === 3 ? 'Rounding to the nearest is a trap here. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-18', id: 'chance', name: 'What are the chances?',
    what: 'A bag of marbles (or a jar of beads) drawn as dots. You tap every one that wins (for "NOT blue" that is everything but blue), type the chance as a fraction with the winners on top and ALL of them underneath, then predict how many wins to expect in a number of tries when each pick is put back.',
    graded: 'On the phone, from the dots the app drew, so the taps, the fraction and the prediction always agree. Lowest terms or not, any equal fraction counts. Credit needs the taps, the fraction and the prediction right first time (one retry each). Named slips: winners against losers (5/7 instead of 5/12), the fraction upside down, using the whole number of tries.',
    subjects: 'Maths days on probability of simple events (7.SP.C.5, 7.SP.C.6, 7.SP.C.7). Everyday use: raffles, games, weather chances, a free-throw shooter.',
    sample: { chip: 'What are the chances?', lesson: 'Probability of simple events', diff: 'Medium',
      stem: 'A bag holds 12 marbles: 3 black, 4 white, 5 blue. You pick one without looking, then put it back. You win if it is blue.',
      hint: 'The chance is the winners out of ALL of them. Then multiply by the number of tries.',
      why: '5 of the 12 marbles win. The chance is 5/12: winners over ALL the marbles, not over the losers (that would be 5/7). In 60 tries, expect about 60 × 5/12 = 25 wins. It is "about": real tries wobble around that number, and the more tries, the closer the share gets to 5/12.' },
    draw: function (card, s, t) {
      var cols = ['black', 'white', 'blue', 'white', 'blue', 'black', 'blue', 'white', 'blue', 'black', 'white', 'blue'], fill = { black: '#1a1d2e', white: '#fff', blue: '#3567e0' };
      card.body.innerHTML = '<div class="panel ch-bag" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:12px;margin-top:8px">' + cols.map(function (c, i) {
        return '<button type="button" class="ch-d" data-c="' + c + '" aria-pressed="false" aria-label="' + c + ' marble ' + (i + 1) + '" style="width:40px;height:40px;border-radius:50%;border:2px solid #8d97b3;padding:0;cursor:pointer;background:' + fill[c] + '"></button>'; }).join('') + '</div>' +
        '<p class="sub">Tap every marble that wins.</p>' +
        '<p><label>Chance of winning: <input class="input ch-t" inputmode="numeric" style="width:4em"> / <input class="input ch-u" inputmode="numeric" style="width:4em"></label></p>' +
        '<p><label>In 60 picks (put back each time), about how many wins? <input class="input ch-n" inputmode="numeric" style="width:5em"></label></p>';
      t.$all('.ch-d', card.body).forEach(function (b) {
        b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.outline = on ? '3px solid #3567e0' : 'none'; b.style.outlineOffset = '2px'; ready(); });
      });
      var ready = function () { card.ready(t.$all('.ch-d[aria-pressed="true"]', card.body).length > 0 && ['.ch-t', '.ch-u', '.ch-n'].every(function (c) { return !!t.$(c, card.body).value.trim(); })); };
      t.$all('input', card.body).forEach(function (i) { i.addEventListener('input', ready); });
      card.needsCheck(function () {
        var n = function (c) { return Number(t.$(c, card.body).value.replace(/[^0-9.]/g, '')); };
        var picks = t.$all('.ch-d[aria-pressed="true"]', card.body), tapsOk = picks.length === 5 && picks.every(function (b) { return b.getAttribute('data-c') === 'blue'; });
        var a = n('.ch-t'), b = n('.ch-u'), e = n('.ch-n');
        card.grade(tapsOk && a * 12 === b * 5 && e === 25, 'Blue marbles, 5/12, about 25 wins', (a === 5 && b === 7 ? 'That compares winners with losers. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-17', id: 'twice', name: 'Up, then down',
    what: 'Two percent changes in a row: a price marked up then put on sale, a sale plus a coupon, a rent that rises two years running. Three bars show Start, After the first change and After the second, growing to scale as you answer. You type the amount after change 1, the final amount (the second percent comes off the NEW amount), then the overall percent change from the start.',
    graded: 'On the phone, every amount made by the app, and the amounts and the overall percent always come out whole. Credit needs all three right first time (one retry each). Named slips: adding the two percents, taking the second percent off the start, stopping after the first change, the wrong sign.',
    subjects: 'Maths days on percents, discounts, sales, mark-ups and increase or decrease (7.RP.A.3). Everyday use: sale plus coupon, a price that rises then drops.',
    sample: { chip: 'Up, then down', lesson: 'Discounts and sales', diff: 'Medium',
      stem: 'A store marks a jacket up 25% from $200. Later it puts the jacket on sale for 20% off the new price.',
      hint: 'Work out the first change. The second change is a percent of the NEW amount, not of the start.',
      why: 'First change: $200 × 1.25 = $250. The second change starts from THAT amount: $250 × 0.8 = $200. Together that is × 1, so the overall change is 0% (back where it started), not +5%. Percents of different amounts cannot just be added.' },
    draw: function (card, s, t) {
      card.body.innerHTML = '<div class="panel" style="padding:8px 10px;margin-top:8px"><span style="display:flex;justify-content:space-between"><span class="sub">Start</span><b>$200</b></span><div style="height:12px;margin-top:6px;border-radius:4px;background:#b9ccf7;width:80%"></div></div>' +
        '<p><label>After the mark-up (+25%) it costs $ <input class="input tw-a" inputmode="decimal" style="width:5em"></label></p>' +
        '<p><label>After the sale (−20% of THAT) it costs $ <input class="input tw-b" inputmode="decimal" style="width:5em"></label></p>' +
        '<p><label>Overall change from the start (+ up, − down, or 0): <input class="input tw-c" style="width:5em"> %</label></p>';
      var on = function () { card.ready(!!t.$('.tw-a', card.body).value.trim() && !!t.$('.tw-b', card.body).value.trim() && !!t.$('.tw-c', card.body).value.trim()); };
      t.$all('input', card.body).forEach(function (i) { i.addEventListener('input', on); });
      card.needsCheck(function () {
        var n = function (c) { return Number(t.$(c, card.body).value.replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, '')); };
        var a = n('.tw-a'), b = n('.tw-b'), c = n('.tw-c');
        card.grade(a === 250 && b === 200 && c === 0, '$250, then $200, overall 0%', (c === 5 ? 'You added the two percents. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-17', id: 'slope', name: 'Steepness',
    what: 'A line graph from real life (a bike ride, a savings jar, a draining tank, a phone battery) with two points A and B marked. You type the rise (up is positive, down is negative; its dashed leg lights up), the run (the other leg lights up), the slope = rise ÷ run, then pick the sentence that says what the slope means.',
    graded: 'On the phone, every graph made by the app, with whole-number rise, run and slope. Credit needs all four right first time (one retry on each number). Named slips: swapping rise and run, run ÷ rise, a wrong sign on a falling line, giving the height at B instead of the rate.',
    subjects: 'Maths days on slope, rate of change and unit rates on graphs (8.EE.B.5, 8.F.B.4). Everyday use: speed from a distance graph, savings per week, a draining tank.',
    sample: { chip: 'Steepness', lesson: 'Slope and rate of change', diff: 'Medium',
      stem: 'A graph shows how far Maya has biked. A is at (2, 20) hours and miles, B is at (4, 40). Find the slope of the line.',
      hint: 'Slope is rise ÷ run: up or down, divided by across.',
      why: 'From A (2, 20) to B (4, 40): the rise is 40 − 20 = 20 and the run is 4 − 2 = 2. Slope = rise ÷ run = 20 ÷ 2 = 10. Each 1 hour adds 10 miles.' },
    draw: function (card, s, t) {
      var svg = '<svg viewBox="0 0 320 200" style="width:100%;max-width:360px;display:block;margin:6px auto;background:#f7f9fe;border-radius:12px" role="img" aria-label="Line graph with points A at 2, 20 and B at 4, 40">' +
        '<line x1="40" y1="170" x2="300" y2="170" stroke="#1a1d2e" stroke-width="1.5"/><line x1="40" y1="170" x2="40" y2="15" stroke="#1a1d2e" stroke-width="1.5"/>' +
        '<line x1="40" y1="170" x2="170" y2="10" stroke="#3567e0" stroke-width="3" stroke-linecap="round"/>' +
        '<line class="sl-v" x1="170" y1="90" x2="170" y2="10" stroke="#1a1d2e" stroke-width="2" stroke-dasharray="5 4" opacity="0"/><line class="sl-h" x1="105" y1="90" x2="170" y2="90" stroke="#1a1d2e" stroke-width="2" stroke-dasharray="5 4" opacity="0"/>' +
        '<circle cx="105" cy="90" r="5.5" fill="#3567e0" stroke="#fff" stroke-width="2"/><circle cx="170" cy="10" r="5.5" fill="#3567e0" stroke="#fff" stroke-width="2"/>' +
        '<text x="114" y="107" font-size="12" font-weight="600" fill="#1a1d2e">A (2, 20)</text><text x="180" y="16" font-size="12" font-weight="600" fill="#1a1d2e">B (4, 40)</text>' +
        '<text x="170" y="190" font-size="11" text-anchor="middle" fill="#2a3350">Hours</text><text x="40" y="11" font-size="11" fill="#2a3350">Miles</text></svg>';
      var opts = [['Each 1 hour adds 10 miles', true], ['Each 10 hours adds 1 mile', false], ['At B it is 40 miles', false]], pick = null;
      card.body.innerHTML = svg + '<p><label>Rise <input class="input sl-a" inputmode="decimal" style="width:5em"></label> &nbsp; <label>Run <input class="input sl-b" inputmode="decimal" style="width:5em"></label></p>' +
        '<p><label>Slope = rise ÷ run = <input class="input sl-c" inputmode="decimal" style="width:5em"></label></p><p class="sub">What does the slope mean?</p><div class="sl-o" style="display:grid;gap:8px">' +
        opts.map(function (o, i) { return '<button type="button" class="tile" data-o="' + i + '" style="min-height:48px;padding:0 10px;text-align:left">' + t.esc(o[0]) + '</button>'; }).join('') + '</div>';
      var on = function () { card.ready(!!t.$('.sl-a', card.body).value.trim() && !!t.$('.sl-b', card.body).value.trim() && !!t.$('.sl-c', card.body).value.trim() && pick !== null); };
      t.$('.sl-a', card.body).addEventListener('input', function () { t.$('.sl-v', card.body).setAttribute('opacity', '1'); on(); });
      t.$('.sl-b', card.body).addEventListener('input', function () { t.$('.sl-h', card.body).setAttribute('opacity', '1'); on(); });
      t.$('.sl-c', card.body).addEventListener('input', on);
      t.$all('.sl-o [data-o]', card.body).forEach(function (b) { b.addEventListener('click', function () { pick = +b.getAttribute('data-o'); t.$all('.sl-o [data-o]', card.body).forEach(function (x) { x.style.borderColor = x === b ? '#3567e0' : ''; }); on(); }); });
      card.needsCheck(function () {
        var n = function (c) { return Number(t.$(c, card.body).value.replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, '')); };
        card.grade(n('.sl-a') === 20 && n('.sl-b') === 2 && n('.sl-c') === 10 && pick === 0, 'rise 20, run 2, slope 10: each hour adds 10 miles', s.why);
      });
    }
  },
  {
    date: '2026-12-16', id: 'circle', name: 'Around or inside',
    what: 'A round thing from real life (a pizza, a bike wheel, a pond, a rug) with ONE length marked, sometimes the radius and sometimes the diameter. First you decide if the story wants the distance around the edge or the space inside, and the edge or the inside lights up blue. Then you pick the working from four and type the answer.',
    graded: 'On the phone, every number made by the app. 3.14 and a calculator’s π both count. Credit needs all three steps. Named slips: using the diameter for area, using the radius for circumference, mixing up area and circumference, leaving out π.',
    subjects: 'Maths days on circles, circumference or the area of a circle (7.G.B.4). Everyday use: pizzas, wheels, rugs, fences, sprinklers.',
    sample: { chip: 'Around or inside', lesson: 'Circles: circumference and area', diff: 'Medium',
      stem: 'A pizza is 12 in across. How much pizza is there to put toppings on?',
      hint: 'Around the edge is π × diameter. The space inside is π × radius × radius. The radius is half the diameter.',
      why: 'The story wants the space inside, the area: π × r × r. The radius is 12 ÷ 2 = 6 in, so 3.14 × 6 × 6 = 113.04 in².' },
    draw: function (card, s, t) {
      var ok1 = null, ok2 = null, tile = function (attr, label) { return '<button type="button" class="tile" ' + attr + ' style="min-height:48px;padding:6px 10px;font-size:.95rem;white-space:normal">' + t.esc(label) + '</button>'; };
      var mark = function (sel, right, b) { t.$all(sel, card.body).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-v') === right) x.style.borderColor = '#1f9d6b'; else if (x === b) x.style.borderColor = '#d64545'; }); };
      card.body.innerHTML = '<div style="background:#f7f9fe;border-radius:14px;padding:6px;margin:6px 0"><svg viewBox="0 0 320 190" style="display:block;width:100%;max-width:320px;margin:auto" role="img" aria-label="A circle with 12 in marked straight across">' +
        '<circle class="ci-in" cx="160" cy="95" r="78" fill="#4a7cf6" fill-opacity="0" style="' + (t.reduced ? '' : 'transition:fill-opacity .3s cubic-bezier(.23,1,.32,1)') + '"/><circle cx="160" cy="95" r="78" fill="none" stroke="#1a1d2e" stroke-width="2"/>' +
        '<line x1="82" y1="95" x2="238" y2="95" stroke="#1a1d2e" stroke-width="1.6"/><circle cx="82" cy="95" r="4" fill="#1a1d2e"/><circle cx="238" cy="95" r="4" fill="#1a1d2e"/><text x="160" y="83" text-anchor="middle" font-size="14" fill="#1a1d2e">12 in</text></svg></div>' +
        '<p class="sub ci-l">First: what does the story want to know?</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + tile('data-a data-v="edge"', 'The distance around the edge') + tile('data-a data-v="in"', 'The space inside') + '</div><div class="ci-2" hidden></div>';
      t.$all('[data-a]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (ok1 !== null) return;
          ok1 = b.getAttribute('data-v') === 'in';
          mark('[data-a]', 'in', b);
          t.$('.ci-in', card.body).setAttribute('fill-opacity', '0.3');
          t.$('.ci-l', card.body).textContent = (ok1 ? 'Yes. ' : 'Not quite. ') + 'It is the space inside: the blue part, the area. Use 3.14 for π. Which working gives it?';
          var two = t.$('.ci-2', card.body); two.hidden = false;
          two.innerHTML = '<div style="display:grid;gap:8px;margin-top:8px">' + [['dd', '3.14 × 12 × 12'], ['ok', '3.14 × 6 × 6'], ['edge', '3.14 × 12'], ['r', '3.14 × 6']].map(function (o) { return tile('data-b data-v="' + o[0] + '"', o[1]); }).join('') + '</div><div class="ci-3" hidden></div>';
          t.$all('[data-b]', two).forEach(function (w) {
            w.addEventListener('click', function () {
              if (ok2 !== null) return;
              ok2 = w.getAttribute('data-v') === 'ok';
              mark('[data-b]', 'ok', w);
              var v = w.getAttribute('data-v');
              var say = { ok: 'Yes.', dd: 'That squares the diameter. Area uses the RADIUS, half of 12.', edge: 'That is the distance around the edge. The space inside is π × r × r.', r: 'The radius is only there once. Area is π × r × r.' }[v];
              var three = t.$('.ci-3', two); three.hidden = false;
              three.innerHTML = '<p class="sub">' + t.esc(say + ' Now work out 3.14 × 6 × 6.') + '</p><p><label>= <input class="input ci-ans" inputmode="decimal" style="width:6.5em"> in²</label></p>';
              t.$('.ci-ans', three).addEventListener('input', function (e) { card.ready(!!e.target.value.trim()); });
            });
          });
        });
      });
      card.needsCheck(function () {
        var n = Number(t.$('.ci-ans', card.body).value.replace(/[^0-9.]/g, ''));
        card.grade(ok1 && ok2 && (Math.abs(n - 113.04) < 0.051 || Math.abs(n - Math.PI * 36) < 0.051), '3.14 × 6 × 6 = 113.04 in²', s.why);
      });
    }
  },
  {
    date: '2026-12-16', id: 'change', name: 'How big a change',
    what: 'A price, a rent or a club went up or down. Two bars show before and after, to scale. You tap the bar that counts as 100%, type how much it changed (the change lights up as blue stripes on the bar), then type the percent.',
    graded: 'On the phone, every number made by the app, and the percent always comes out whole. Credit needs the right bar, the change and the percent. Named slips: dividing by the new amount, giving the new amount as a percent of the old one, typing the change itself.',
    subjects: 'Maths days on percent change, increase or decrease (7.RP.A.3). Everyday use: prices, rent, sales, scores.',
    sample: { chip: 'How big a change', lesson: 'Percent change: increase and decrease', diff: 'Medium',
      stem: 'A concert ticket was $40 last year. This year it is $50. By what percent did the price go up?',
      hint: 'Find the change first. Then divide it by the amount you STARTED with.',
      why: 'It went from $40 to $50, a change of $10. Compare the change with where it started: 10 ÷ 40 = 0.25, which is 25%. It is an increase of 25%.' },
    draw: function (card, s, t) {
      var ok1 = null;
      var bar = function (v, lab, val, w, seg) { return '<button type="button" class="tile pc-b" data-v="' + v + '" style="display:block;width:100%;text-align:left;padding:10px 12px;margin-top:8px;height:auto"><span style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:.85rem">' + lab + '</span><b style="font-size:1.15rem">' + val + '</b></span><span style="display:block;position:relative;height:14px;margin-top:6px"><span style="position:absolute;top:0;bottom:0;left:0;width:' + w + '%;border-radius:4px;background:#8fabef"></span>' + (seg ? '<span class="pc-s" style="position:absolute;top:0;bottom:0;left:80%;width:20%;border-radius:4px;background:repeating-linear-gradient(-45deg,#3567e0 0 5px,#6f97f2 5px 10px);opacity:0;transform:scaleX(0);transform-origin:left center;' + (t.reduced ? '' : 'transition:transform .3s cubic-bezier(.23,1,.32,1),opacity .15s ease') + '"></span>' : '') + '</span></button>'; };
      card.body.innerHTML = bar('old', 'Last year', '$40', 80, false) + bar('new', 'This year', '$50', 100, true) + '<p class="sub pc-l">A percent is always a percent of something. Tap the amount that counts as 100%.</p><div class="pc-2" hidden></div>';
      t.$all('.pc-b', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (ok1 !== null) return;
          ok1 = b.getAttribute('data-v') === 'old';
          t.$all('.pc-b', card.body).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-v') === 'old') x.style.borderColor = '#1f9d6b'; else if (x === b) x.style.borderColor = '#d64545'; });
          t.$('.pc-l', card.body).textContent = (ok1 ? 'Yes. ' : 'Not that one. ') + 'A change is measured from where it started, so $40 is the 100%.';
          var two = t.$('.pc-2', card.body); two.hidden = false;
          two.innerHTML = '<p><label>It went up by $ <input class="input pc-d" inputmode="decimal" style="width:5em"></label></p><p><label>That is an increase of <input class="input pc-p" inputmode="decimal" style="width:5em"> %</label></p>';
          var d = t.$('.pc-d', two), p = t.$('.pc-p', two);
          var on = function () {
            var hit = Number(d.value) === 10, seg = t.$('.pc-s', card.body);
            seg.style.opacity = hit ? '1' : '0'; seg.style.transform = hit ? 'scaleX(1)' : 'scaleX(0)';
            card.ready(!!d.value.trim() && !!p.value.trim());
          };
          d.addEventListener('input', on); p.addEventListener('input', on);
        });
      });
      card.needsCheck(function () {
        var d = Number(t.$('.pc-d', card.body).value.replace(/[^0-9.]/g, '')), p = Number(t.$('.pc-p', card.body).value.replace(/[^0-9.]/g, ''));
        card.grade(ok1 && d === 10 && p === 25, 'up $10, which is 25% of $40', (p === 20 ? 'You divided by the new amount, 50. Divide by the amount it started at, 40. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-15', id: 'best', name: 'Best buy',
    what: 'Two sizes of the same thing at a shop. You pick the working that gives the price for ONE (price ÷ amount), type the price for one of each pack in cents, then pick the better buy and type how much you save on the amount you need. The bigger pack costs more in all, and it is not always the better buy.',
    graded: 'On the phone, every price made by the app and checked by plugging in. Credit needs the right working, both prices, the right pack and the right saving. Named slips: price × amount, amount ÷ price, typing the whole price, typing the saving on just one, giving cents when dollars were asked.',
    subjects: 'Maths days on unit price, unit rates or comparing prices (6.RP.A.2, 6.RP.A.3b). Everyday use: groceries and supplies.',
    sample: { chip: 'Best buy', lesson: 'Unit price and best buy', diff: 'Medium',
      stem: 'A shop sells juice two ways: the 12 oz bottle for $3.60, or the 20 oz bottle for $5.00. Which is the better buy? You will need 60 oz in all.',
      hint: 'Find the price for ONE ounce of each. The smaller price for one is the better buy.',
      why: '$3.60 ÷ 12 = 30¢ an ounce and $5.00 ÷ 20 = 25¢ an ounce. The 20 oz bottle is the better buy, 5¢ less per ounce. For 60 oz: 5 × 60 = 300¢ = $3 saved.' },
    draw: function (card, s, t) {
      var step = 0, ok1 = null, pick = null, tile = function (attr, label) { return '<button type="button" class="tile" ' + attr + ' style="min-height:48px;padding:0 10px;font-size:1rem">' + t.esc(label) + '</button>'; };
      card.body.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0"><div class="panel" style="text-align:center;padding:8px">12 oz bottle<br><b style="font-size:1.4rem">$3.60</b></div><div class="panel" style="text-align:center;padding:8px">20 oz bottle<br><b style="font-size:1.4rem">$5.00</b></div></div>' +
        '<p class="sub bb-l">Compare the price for ONE. Which working gives it for the 12 oz bottle?</p><div class="bb-w" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        ['3.60 × 12', '3.60 − 12', '12 ÷ 3.60', '3.60 ÷ 12'].map(function (w, i) { return tile('data-w="' + i + '"', '$' + w); }).join('') + '</div><div class="bb-2" hidden></div>';
      t.$all('.bb-w [data-w]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (ok1 !== null) return;
          ok1 = b.getAttribute('data-w') === '3';
          t.$all('.bb-w [data-w]', card.body).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-w') === '3') x.style.borderColor = '#1f9d6b'; else if (x === b) x.style.borderColor = '#d64545'; });
          t.$('.bb-l', card.body).textContent = ok1 ? 'Yes: price ÷ amount. Work out both, in cents.' : 'The price for one is price ÷ amount. Work out both, in cents.';
          var two = t.$('.bb-2', card.body); two.hidden = false;
          two.innerHTML = '<p><label>12 oz bottle <input class="input bb-a" inputmode="numeric" style="width:4.5em"> ¢ per oz</label></p><p><label>20 oz bottle <input class="input bb-b" inputmode="numeric" style="width:4.5em"> ¢ per oz</label></p>' +
            '<p class="sub">Which is the better buy, and how much do you save on 60 oz?</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + tile('data-p="0"', '12 oz bottle') + tile('data-p="1"', '20 oz bottle') + '</div><p><label>You save $ <input class="input bb-s" inputmode="decimal" style="width:5em"></label></p>';
          var on = function () { card.ready(pick !== null && !!t.$('.bb-a', two).value && !!t.$('.bb-b', two).value && !!t.$('.bb-s', two).value); };
          t.$all('input', two).forEach(function (i) { i.addEventListener('input', on); });
          t.$all('[data-p]', two).forEach(function (x) { x.addEventListener('click', function () { pick = +x.getAttribute('data-p'); t.$all('[data-p]', two).forEach(function (y) { y.style.borderColor = y === x ? '#3567e0' : ''; y.setAttribute('aria-pressed', String(y === x)); }); on(); }); });
        });
      });
      card.needsCheck(function () {
        var a = Number(t.$('.bb-a', card.body).value.replace(/[^0-9.]/g, '')), b = Number(t.$('.bb-b', card.body).value.replace(/[^0-9.]/g, '')), v = Number(t.$('.bb-s', card.body).value.replace(/[^0-9.]/g, ''));
        card.grade(ok1 && a === 30 && b === 25 && pick === 1 && v === 3, '30¢ and 25¢ an ounce; the 20 oz bottle saves $3', s.why);
      });
    }
  },
  {
    date: '2026-12-15', id: 'box', name: 'Fill the box',
    what: 'A box drawn with its length and width (a planter, tank, pool or shipping box). First one layer on the floor: type its area, and the layer turns blue. Then stack the layers: type the volume and pick the unit (length, square or cubic). Some cards give the volume and ask how tall the box is, so you divide by one layer.',
    graded: 'On the phone, every number made by the app. Credit needs the layer right first time, the number and the unit. Named slips: adding the sides, the distance round the floor, giving one layer instead of all of them, square units for a volume, cubed units for a height.',
    subjects: 'Maths days on volume of rectangular prisms (6.G.A.2, 7.G.B.6). Everyday use: soil, water, concrete, packing. Not cylinders or cones.',
    sample: { chip: 'Fill the box', lesson: 'Volume of rectangular prisms', diff: 'Medium',
      stem: 'A planter box is 6 ft long, 3 ft wide and 2 ft deep. How many cubic feet of soil fill it to the top?',
      hint: 'One layer on the floor is length × width. Then count the layers.',
      why: 'One layer on the floor is 6 × 3 = 18 ft². The box is 2 layers high, so 18 × 2 = 36 ft³. Volume counts cubes, so the unit is cubed.' },
    draw: function (card, s, t) {
      var baseOk = false, unit = null, tile = function (attr, label) { return '<button type="button" class="tile" ' + attr + ' style="min-height:48px;padding:0 10px;font-size:1rem">' + t.esc(label) + '</button>'; };
      var fig = '<svg viewBox="0 0 320 150" style="width:100%;max-width:340px" role="img" aria-label="A box 6 feet long, 3 feet wide and 2 feet high"><polygon points="70,60 230,60 230,120 70,120" fill="#e6edfc" stroke="#1a1d2e" stroke-width="2"/><polygon points="70,60 230,60 260,35 100,35" fill="#f4f7ff" stroke="#1a1d2e" stroke-width="2"/><polygon points="230,60 260,35 260,95 230,120" fill="#d3dffa" stroke="#1a1d2e" stroke-width="2"/><g class="bx-fl" style="opacity:0;transition:opacity .35s"><polygon points="70,90 230,90 230,120 70,120" fill="#4a7cf6" fill-opacity=".45"/><polygon points="230,90 260,65 260,95 230,120" fill="#4a7cf6" fill-opacity=".45"/></g><text x="150" y="140" text-anchor="middle" font-size="13" fill="#1a1d2e">6 ft</text><text x="62" y="94" text-anchor="end" font-size="13" fill="#1a1d2e">2 ft</text><text x="270" y="110" font-size="13" fill="#1a1d2e">3 ft</text></svg>';
      card.body.innerHTML = '<div class="panel" style="background:#f7f9fe;text-align:center;padding:6px">' + fig + '</div><p class="sub">Picture the floor covered with cubes, one layer. How many square feet does one layer cover?</p>' +
        '<p><input class="input bx-b" inputmode="numeric" style="width:5em"> ft² ' + tile('data-c="1"', 'Check layer') + '</p><p class="sub bx-n" role="status"></p><div class="bx-2" hidden></div>';
      t.$('[data-c]', card.body).addEventListener('click', function () {
        if (baseOk) return;
        var v = Number(t.$('.bx-b', card.body).value.trim());
        if (v === 6 + 3) { t.$('.bx-n', card.body).textContent = 'Adding gives a distance along two sides. The cubes cover a rectangle: length × width.'; return; }
        if (v !== 18) { t.$('.bx-n', card.body).textContent = 'Not yet. A layer is a rectangle, so its area is length × width.'; return; }
        baseOk = true; this.hidden = true; t.$('.bx-b', card.body).disabled = true; t.$('.bx-n', card.body).textContent = '';
        t.$('.bx-fl', card.body).style.opacity = reducedOr(t);
        var two = t.$('.bx-2', card.body); two.hidden = false;
        two.innerHTML = '<p class="sub">The blue slab is one layer. The box is 2 layers high. How much does it hold? Type the number, then pick the unit.</p><p><label>Volume = <input class="input bx-v" inputmode="numeric" style="width:5em"></label></p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' +
          ['ft', 'ft²', 'ft³'].map(function (u, i) { return tile('data-u="' + i + '"', u); }).join('') + '</div>';
        var on = function () { card.ready(unit !== null && !!t.$('.bx-v', two).value); };
        t.$('.bx-v', two).addEventListener('input', on);
        t.$all('[data-u]', two).forEach(function (x) { x.addEventListener('click', function () { unit = +x.getAttribute('data-u'); t.$all('[data-u]', two).forEach(function (y) { y.style.borderColor = y === x ? '#3567e0' : ''; y.setAttribute('aria-pressed', String(y === x)); }); on(); }); });
      });
      function reducedOr(tt) { return '1'; }
      card.needsCheck(function () {
        card.grade(baseOk && Number(t.$('.bx-v', card.body).value.trim()) === 36 && unit === 2, '36 ft³', s.why);
      });
    }
  },
  {
    date: '2026-12-14', id: 'angles', name: 'Angle equation',
    what: 'A drawing with one angle written as an expression like (3x + 10)°. First you say how the angles fit together (a straight line is 180°, a square corner is 90°, opposite angles are equal, a triangle is 180°). Then you build the equation from tiles, solve for x, and put x back to get the angle.',
    graded: 'On the phone, every number made by the app. Any order of the right equation is accepted. It names the slips: the wrong total (90 instead of 180) and giving x when the angle was asked.',
    subjects: 'Maths days about angle relationships (grade 7: 7.G.B.5; triangle angles 8.G.A.5). Everyday use: corners, roofs, ramps, crossing streets.',
    sample: { chip: 'Angle equation', lesson: 'Angle relationships', diff: 'Medium',
      stem: 'These two angles sit on a straight line. Find x, then the size of the angle marked (3x + 10)°.',
      hint: 'A straight line is 180°.',
      why: 'Angles on a straight line add to 180°. So 3x + 10 + 137 = 180, x = 11, and the angle is 43°.' },
    draw: function (card, s, t) {
      var esc = t.esc, relOk = null, eqOk = null, placed = [], tries = 0, built = false;
      var tiles = ['3x', '+', '10', '137', '−', '=', '90', '180'];
      var tile = function (attr, label) { return '<button type="button" class="tile" ' + attr + ' style="min-height:48px;min-width:40px;font-size:1rem">' + esc(label) + '</button>'; };
      card.body.innerHTML = '<svg viewBox="0 0 320 165" style="width:100%;max-width:360px;display:block;margin:0 auto;color:inherit" role="img" aria-label="A straight line with a ray. One side is (3x + 10) degrees, the other 137 degrees.">' +
        '<path d="M20 150H300M160 150L72 68" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M190 150A30 30 0 0 0 138 130" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M144 135A22 22 0 0 0 138 150" fill="none" stroke="#3567e0" stroke-width="3"/>' +
        '<text x="200" y="112" fill="currentColor" font-size="14">137°</text><text x="122" y="140" text-anchor="end" fill="#3567e0" font-size="14" font-weight="600">(3x + 10)°</text></svg>' +
        '<p class="sub an-let">First: what do these angles make together?</p><div class="an-rel" style="display:grid;gap:8px">' +
        tile('data-r="180"', 'They add to 180°') + tile('data-r="90"', 'They add to 90°') + tile('data-r="eq"', 'They are equal') + '</div>' +
        '<div class="an-b" hidden style="margin-top:12px"><div class="panel an-line" style="min-height:60px;display:flex;flex-wrap:wrap;gap:4px;padding:6px;margin-bottom:8px"></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' + tiles.map(function (v, i) { return tile('data-i="' + i + '"', v); }).join('') + '</div>' +
        '<p class="sub an-n" role="status">Tap tiles to build it. Tap a placed tile to take it back.</p><button type="button" class="tile an-c" style="padding:10px 16px">Check equation</button></div>' +
        '<div class="an-s" style="margin-top:12px"></div>';
      var line = t.$('.an-line', card.body);
      var paint = function () {
        line.innerHTML = placed.map(function (i, k) { return tile('data-k="' + k + '"', tiles[i]); }).join('');
        t.$all('button', line).forEach(function (b) { b.disabled = built; b.onclick = function () { placed.splice(+b.getAttribute('data-k'), 1); paint(); }; });
      };
      t.$all('.an-rel button', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (relOk !== null) return;
          relOk = b.getAttribute('data-r') === '180';
          t.$all('.an-rel button', card.body).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-r') === '180') x.style.borderColor = '#1f9d6b'; else if (x === b) x.style.borderColor = '#d64545'; });
          t.$('.an-let', card.body).textContent = (relOk ? 'Yes: ' : 'Not quite: ') + 'a straight line is 180°. Write that as an equation.';
          t.$('.an-b', card.body).hidden = false;
        });
      });
      t.$all('.an-b [data-i]', card.body).forEach(function (b) { b.addEventListener('click', function () { if (!built && placed.length < 11) { placed.push(+b.getAttribute('data-i')); paint(); } }); });
      t.$('.an-c', card.body).addEventListener('click', function () {
        if (built || placed.length < 3) return;
        var said = placed.map(function (i) { return tiles[i]; }).join(' ');
        var forms = ['3x + 10 + 137 = 180', '3x + 10 = 180 − 137', '137 + 3x + 10 = 180', '180 = 3x + 10 + 137', '180 − 137 = 3x + 10', '180 = 137 + 3x + 10', '10 + 3x + 137 = 180'];
        var ok = forms.indexOf(said) >= 0;
        if (!ok && ++tries < 2) { t.$('.an-n', card.body).textContent = 'Add the angles on the line and set that equal to 180.'; return; }
        built = true; eqOk = ok && tries === 0; paint(); this.hidden = true;
        line.style.borderColor = ok ? '#1f9d6b' : '#d64545';
        if (!ok) line.textContent = '3x + 10 + 137 = 180';
        t.$('.an-s', card.body).innerHTML = '<p class="sub">Now solve it, then find the angle.</p><p><label>x = <input class="input an-x" inputmode="numeric" style="width:5em"></label></p><p><label>Angle = <input class="input an-a" inputmode="numeric" style="width:5em">°</label></p>';
        var x = t.$('.an-x', card.body), a = t.$('.an-a', card.body);
        var on = function () { card.ready(!!(x.value.trim() && a.value.trim())); };
        x.addEventListener('input', on); a.addEventListener('input', on); x.focus({ preventScroll: true });
      });
      card.needsCheck(function () {
        var x = Number(t.$('.an-x', card.body).value.trim()), a = Number(t.$('.an-a', card.body).value.trim());
        card.grade(relOk && eqOk && x === 11 && a === 43, 'x = 11, angle = 43°', (a === 11 ? 'That is x, not the angle. ' : '') + s.why);
      });
    }
  },
  {
    date: '2026-12-14', id: 'even', name: 'Same cost',
    what: 'Two plans with a start fee and a monthly rate. You try numbers of months with + and − and watch both costs, find where they cost the same, write that as an equation from tiles, then say which plan is cheaper for a longer stay and how much you save. A graph of the two lines appears after you answer.',
    graded: 'On the phone, every number made by the app. Credit needs the equation right first time, the right plan and the right saving. Trying numbers first follows research that students solve story problems well with that strategy (Koedinger & Nathan 2004).',
    subjects: 'Maths days about break-even, variables on both sides or comparing two plans (grade 8: 8.EE.C.8a and c; 7.EE.B.4a). Everyday use: gym fees, phone plans, rentals.',
    sample: { chip: 'Same cost', lesson: 'Variables on both sides', diff: 'Medium',
      stem: 'Gym A: $20 to join, then $10 a month. Gym B: $50 to join, then $5 a month.',
      hint: 'Each gym costs its joining fee plus its rate times the months.',
      why: '20 + 10x = 50 + 5x gives x = 6: after 6 months both cost $80. For 10 months Gym B is $100 and Gym A is $120, so Gym B saves $20.' },
    draw: function (card, s, t) {
      var esc = t.esc, n = 1, found = false, built = false, eqOk = null, placed = [], tries = 0, pick = null;
      var tiles = ['20', '10x', '50', '5x', '+', '−', '='];
      var tile = function (attr, label) { return '<button type="button" class="tile" ' + attr + ' style="min-height:48px;min-width:44px;font-size:1rem">' + esc(label) + '</button>'; };
      card.body.innerHTML = '<p class="sub">Try numbers of months. Where do the two cost the same?</p>' +
        '<div style="display:flex;gap:12px;align-items:center;justify-content:center">' + tile('data-d="-1" aria-label="One month fewer"', '−') + '<b class="sm-n" style="min-width:6em;text-align:center">1 month</b>' + tile('data-d="1" aria-label="One month more"', '+') + '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0"><div class="panel" style="text-align:center;padding:8px">Gym A<br><b class="sm-a" style="font-size:1.4rem">$30</b></div><div class="panel" style="text-align:center;padding:8px">Gym B<br><b class="sm-b" style="font-size:1.4rem">$55</b></div></div>' +
        '<p class="sub sm-t" role="status"></p><button type="button" class="tile sm-same" style="padding:10px 16px">They cost the same here</button>' +
        '<div class="sm-build" hidden style="margin-top:12px"><div class="panel sm-line" style="min-height:60px;display:flex;flex-wrap:wrap;gap:4px;padding:6px;margin-bottom:8px"></div><div style="display:flex;flex-wrap:wrap;gap:8px">' +
        tiles.map(function (v, i) { return tile('data-i="' + i + '"', v); }).join('') + '</div><p class="sub sm-bn" role="status">x is the number of months.</p><button type="button" class="tile sm-c" style="padding:10px 16px">Check equation</button></div>' +
        '<div class="sm-dec" style="margin-top:12px"></div>';
      var line = t.$('.sm-line', card.body);
      var paint = function () {
        line.innerHTML = placed.map(function (i, k) { return tile('data-k="' + k + '"', tiles[i]); }).join('');
        t.$all('button', line).forEach(function (b) { b.disabled = built; b.onclick = function () { placed.splice(+b.getAttribute('data-k'), 1); paint(); }; });
      };
      t.$all('[data-d]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (found) return;
          n = Math.max(1, Math.min(15, n + +b.getAttribute('data-d')));
          t.$('.sm-n', card.body).textContent = n + (n === 1 ? ' month' : ' months');
          t.$('.sm-a', card.body).textContent = '$' + (20 + 10 * n);
          t.$('.sm-b', card.body).textContent = '$' + (50 + 5 * n);
          t.$('.sm-t', card.body).textContent = '';
        });
      });
      t.$('.sm-same', card.body).addEventListener('click', function () {
        var a = 20 + 10 * n, b = 50 + 5 * n;
        if (a !== b) { t.$('.sm-t', card.body).textContent = 'Not yet: ' + (a < b ? 'Gym A' : 'Gym B') + ' costs less here, by $' + Math.abs(a - b) + '.'; return; }
        found = true; this.hidden = true;
        t.$('.sm-t', card.body).textContent = 'Both cost $80. Now write the equation that says so.';
        t.$('.sm-build', card.body).hidden = false;
      });
      t.$all('.sm-build [data-i]', card.body).forEach(function (b) { b.addEventListener('click', function () { if (!built && placed.length < 9) { placed.push(+b.getAttribute('data-i')); paint(); } }); });
      t.$('.sm-c', card.body).addEventListener('click', function () {
        if (built || placed.length < 3) return;
        var sides = placed.map(function (i) { return tiles[i]; }).join(' ').split(' = ');
        var A = ['20 + 10x', '10x + 20'], B = ['50 + 5x', '5x + 50'];
        var ok = sides.length === 2 && ((A.indexOf(sides[0]) >= 0 && B.indexOf(sides[1]) >= 0) || (B.indexOf(sides[0]) >= 0 && A.indexOf(sides[1]) >= 0));
        if (!ok && ++tries < 2) { t.$('.sm-bn', card.body).textContent = 'Each side is ONE gym: its joining fee plus its own rate times x.'; return; }
        built = true; eqOk = ok && tries === 0; paint(); this.hidden = true;
        line.style.borderColor = ok ? '#1f9d6b' : '#d64545';
        if (!ok) line.textContent = '20 + 10x = 50 + 5x';
        t.$('.sm-dec', card.body).innerHTML = '<p class="sub">You will stay 10 months. Which costs less, and how much do you save?</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + tile('data-p="0"', 'Gym A') + tile('data-p="1"', 'Gym B') + '</div><p><label>You save $ <input class="input sm-s" inputmode="numeric" style="width:5em"></label></p>';
        var inp = t.$('.sm-s', card.body), on = function () { card.ready(pick !== null && !!inp.value.trim()); };
        inp.addEventListener('input', on);
        t.$all('.sm-dec [data-p]', card.body).forEach(function (x) {
          x.addEventListener('click', function () { pick = +x.getAttribute('data-p'); t.$all('.sm-dec [data-p]', card.body).forEach(function (y) { y.style.borderColor = y === x ? '#3567e0' : ''; y.setAttribute('aria-pressed', String(y === x)); }); on(); });
        });
      });
      card.needsCheck(function () {
        var v = Number(t.$('.sm-s', card.body).value.trim());
        card.grade(eqOk && pick === 1 && v === 20, 'Gym B saves $20', s.why);
      });
    }
  },
  {
    date: '2026-12-13', id: 'interest', name: 'Simple interest',
    what: 'A savings or loan story with three numbers in it. You match each number to its job in the formula (the money you start with, the rate each year, the time), pick the working that has the percent as a decimal AND the time in years, then type the interest (or the total you hold or owe).',
    graded: 'On the phone, every number made by the app, whole dollars only, so the key is exact. Full credit needs all three numbers placed right first time, the right working, and the right amount. It names the classic slips: using 5 instead of 0.05, using months where the rate is per year, leaving out the time, and giving only the interest when the question asks for the total.',
    subjects: 'Maths days about simple interest, loans or savings (grade 7: 7.RP.A.3). Everyday use: savings accounts, loans, credit cards. Not compound interest.',
    sample: { chip: 'Simple interest', lesson: 'Simple interest', diff: 'Medium',
      stem: 'You put $400 in a savings account that pays 5% simple interest a year. How much interest do you earn in 18 months?',
      hint: 'Interest = principal × rate × time. Write the rate as a decimal and the time in years.',
      why: 'Interest = P × r × t = 400 × 0.05 × 1.5 = 30 dollars.', answer: 30 },
    draw: function (card, s, t) {
      var esc = t.esc, picked = 0, wrong = 0, workOk = null;
      var vals = [['The money you start with', '$400'], ['The rate each year', '5%'], ['The time', '18 months']];
      var tile = function (attr, label) { return '<button type="button" class="tile" ' + attr + ' style="min-height:48px;font-size:1rem">' + esc(label) + '</button>'; };
      var rows = vals.map(function (v, ri) {
        var order = [0, 1, 2].map(function (c) { return (c + ri) % 3; });
        return '<div class="in-r" data-r="' + ri + '"><p class="sub" style="margin:8px 0 4px">' + esc(v[0]) + '</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' +
          order.map(function (ci) { return tile('data-r="' + ri + '" data-c="' + ci + '"', vals[ci][1]); }).join('') + '</div></div>';
      }).join('');
      var opts = ['400 × 0.05 × 1.5', '400 × 5 × 1.5', '400 × 0.05 × 18', '400 + 0.05 + 1.5'];
      card.body.innerHTML = '<p class="sub">Interest = P × r × t. First, which number is which?</p>' + rows +
        '<div class="in-e" hidden style="margin-top:12px"><p class="sub">Now the rate must be a decimal and the time must be in YEARS. Which working does that?</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        opts.map(function (o, i) { return tile('data-i="' + i + '"', o); }).join('') + '</div></div><div class="in-a" style="margin-top:12px"></div>';
      t.$all('.in-r button', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          var r = +b.getAttribute('data-r'), c = +b.getAttribute('data-c'), row = b.parentNode;
          if (row.getAttribute('data-done')) return;
          if (r === c) { row.setAttribute('data-done', '1'); picked++; t.$all('button', row).forEach(function (x) { x.disabled = true; }); b.style.borderColor = '#1f9d6b'; }
          else { wrong++; b.disabled = true; b.style.borderColor = '#d64545'; }
          if (picked === 3) t.$('.in-e', card.body).hidden = false;
        });
      });
      t.$all('.in-e [data-i]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (workOk !== null) return;
          var i = +b.getAttribute('data-i'); workOk = i === 0;
          t.$all('.in-e button', card.body).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-i') === '0') x.style.borderColor = '#1f9d6b'; else if (x === b) x.style.borderColor = '#d64545'; });
          var why = workOk ? 'Yes.' : i === 1 ? '5% is 0.05 as a decimal.' : i === 2 ? 'The rate is per YEAR, so 18 months must be 1.5 years.' : 'Interest is multiplied, not added.';
          t.$('.in-a', card.body).innerHTML = '<p class="sub">' + esc(why) + ' Now work it out.</p><label>Interest = $ <input class="input" inputmode="decimal" style="width:5em"></label>';
          var inp = t.$('.in-a input', card.body); inp.addEventListener('input', function () { card.ready(!!inp.value.trim()); }); inp.focus({ preventScroll: true });
        });
      });
      card.needsCheck(function () {
        var v = Number(t.$('.in-a input', card.body).value.trim());
        var lead = v === 600 ? 'The 5% must be 0.05 before you multiply. ' : v === 720 ? 'The rate is per year, so use 1.5 years, not 18 months. ' : '';
        card.grade(wrong === 0 && workOk && v === s.answer, '400 × 0.05 × 1.5 = $30', lead + s.why);
      });
    }
  },
  {
    date: '2026-12-13', id: 'avg', name: 'Hit the average',
    what: 'Your scores so far are shown as tiles with one empty "?" tile. First you type the total points you need in ALL the scores (the goal times how many, counting the new one). Then you type the score you need next (the total minus what you already have).',
    graded: 'On the phone, every number made by the app. Credit needs the total right first time and then the score. It names the slips: counting only the scores you have (leaving out the new one), typing the total as if it were the score, and typing the goal itself.',
    subjects: 'Maths days about the mean or average (grade 6: 6.SP.A.3, 6.SP.B.5c; also 7.EE.B.4a). Everyday use: grades, game scores, race times. Not average speed or moving averages.',
    sample: { chip: 'Hit the average', lesson: 'Mean and average', diff: 'Medium',
      stem: 'Your scores on your first three tests are 82, 90 and 76. What score do you need on the next test to bring your average to 85?',
      hint: 'First find the total points you need for ALL the tests, then take away what you already have.',
      why: 'An average is the total divided by how many. With the next test there are 4, so you need 85 × 4 = 340 in all. You have 82 + 90 + 76 = 248, so you need 340 − 248 = 92.', answer: 92 },
    draw: function (card, s, t) {
      var esc = t.esc, slips = 0, totalOk = false;
      var tiles = [82, 90, 76].map(function (v) { return '<span style="min-width:52px;padding:8px 12px;border:1.5px solid var(--border,#d9e0f0);border-radius:12px;font-weight:600;text-align:center">' + v + '</span>'; }).join('') +
        '<span style="min-width:52px;padding:8px 12px;border:1.5px dashed #3567e0;border-radius:12px;font-weight:600;color:#3567e0;text-align:center">?</span>';
      card.body.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' + tiles + '</div>' +
        '<p class="sub">The average of 4 scores is their total ÷ 4. To average 85, how many points do you need in ALL 4 (the new one too)?</p>' +
        '<label>In all = <input class="input av-t" inputmode="numeric" style="width:5em"></label> <button type="button" class="tile av-tb" style="padding:8px 14px">Check total</button>' +
        '<p class="sub av-n" role="status"></p><div class="av-a" style="margin-top:8px"></div>';
      t.$('.av-tb', card.body).addEventListener('click', function () {
        var inp = t.$('.av-t', card.body), v = Number(inp.value.trim());
        if (!inp.value.trim() || totalOk) return;
        if (v === 340) {
          totalOk = true; inp.disabled = true; this.hidden = true; t.$('.av-n', card.body).textContent = '';
          t.$('.av-a', card.body).innerHTML = '<p class="sub">Yes: 85 × 4 = 340. You already have 82 + 90 + 76 = 248. What do you need on the next test?</p><label>Next test = <input class="input av-x" inputmode="numeric" style="width:5em"></label>';
          var x = t.$('.av-x', card.body); x.addEventListener('input', function () { card.ready(!!x.value.trim()); }); x.focus({ preventScroll: true });
        } else {
          slips++;
          t.$('.av-n', card.body).textContent = v === 255 ? 'That counts only the 3 scores you have. The new test counts too: 4 in all.' : v === 248 ? 'That is the points you already have. How many do you need ALL together?' : 'Not yet. Total = average × how many scores, counting the new one.';
        }
      });
      card.needsCheck(function () {
        var v = Number(t.$('.av-x', card.body).value.trim());
        var lead = v === 340 ? 'That is the total for all 4. Take away the 248 you already have. ' : v === 85 ? 'The average is not the score: you are below it so far, so you need more than 85. ' : '';
        card.grade(slips === 0 && v === s.answer, '85 × 4 − 248 = 92', lead + s.why);
      });
    }
  },
  {
    date: '2026-12-12', id: 'split', name: 'Split the shape',
    what: 'An L-shaped room, yard or patio drawn to scale, with four sides marked. You choose where to cut it into two rectangles (down or across), type the one side that is not marked (whole side minus the part you know), then the area of each piece and the total.',
    graded: 'On the phone, every number made by the app, so the key is exact. Full credit needs the missing side right first time and all three areas. It names the classic slips: typing a side already marked, adding instead of subtracting, adding the sides (the perimeter), using the whole box with the corner still in, and counting the overlap twice.',
    subjects: 'Maths days about the area of composite or irregular figures (grade 6: 6.G.A.1; grade 7: 7.G.B.6). Everyday use: flooring, carpet, new grass, paving. A plain "area and perimeter" day keeps Get it alone.',
    sample: { chip: 'Split the shape', lesson: 'Area of composite figures', diff: 'Medium',
      stem: 'An L-shaped patio is being paved. How many square feet of paving stones cover it?',
      hint: 'Cut it into two rectangles. One side of one piece is not marked: take it from the whole side.',
      why: 'Cut down: the short piece is 9 − 4 = 5 ft wide. Pieces: 4 × 12 = 48 and 5 × 10 = 50. Total: 48 + 50 = 98 square feet. (Cutting across gives 4 × 2 = 8 and 9 × 10 = 90, also 98.)',
      W: 9, H: 12, tw: 4, ch: 2, rh: 10, answer: 98 },
    draw: function (card, s, t) {
      var esc = t.esc, cut = null, sideOk = false, tries = 0, step = 0;
      var k = 13, ox = 40, oy = 26, X = function (v) { return ox + v * k; }, Y = function (v) { return oy + v * k; };
      function svg(filled) {
        var lab = function (x, y, a, txt, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + a + '" font-size="13" fill="' + (c || '#1a1d2e') + '">' + esc(txt) + '</text>'; };
        var pcs = '';
        if (cut) {
          var A = cut === 'v' ? [0, 0, s.tw, s.H] : [0, 0, s.tw, s.ch], B = cut === 'v' ? [s.tw, s.ch, s.W - s.tw, s.rh] : [0, s.ch, s.W, s.rh];
          pcs = '<rect x="' + X(A[0]) + '" y="' + Y(A[1]) + '" width="' + A[2] * k + '" height="' + A[3] * k + '" fill="#dfe8fd"/><rect x="' + X(B[0]) + '" y="' + Y(B[1]) + '" width="' + B[2] * k + '" height="' + B[3] * k + '" fill="#c9d8fb"/>' +
            lab(X(A[0] + A[2] / 2), Y(A[1] + A[3] / 2) + 5, 'middle', 'A', '#3567e0') + lab(X(B[0] + B[2] / 2), Y(B[1] + B[3] / 2) + 5, 'middle', 'B', '#3567e0');
        }
        var cv = cut === 'h' ? '' : '<line x1="' + X(s.tw) + '" y1="' + Y(s.ch) + '" x2="' + X(s.tw) + '" y2="' + Y(s.H) + '" stroke="' + (cut === 'v' ? '#3567e0' : '#8a93ad') + '" stroke-width="2.5"' + (cut === 'v' ? '' : ' stroke-dasharray="5 5"') + '/>';
        var ch = cut === 'v' ? '' : '<line x1="' + X(0) + '" y1="' + Y(s.ch) + '" x2="' + X(s.tw) + '" y2="' + Y(s.ch) + '" stroke="' + (cut === 'h' ? '#3567e0' : '#8a93ad') + '" stroke-width="2.5"' + (cut === 'h' ? '' : ' stroke-dasharray="5 5"') + '/>';
        var note = filled ? (cut === 'v' ? lab(X(s.tw + (s.W - s.tw) / 2), Y(s.ch) - 7, 'middle', (s.W - s.tw) + ' ft', '#3567e0') : lab(X(s.tw) + 7, Y(s.ch / 2) + 4, 'start', s.ch + ' ft', '#3567e0')) : '';
        return '<svg viewBox="0 0 ' + (X(s.W) + 40) + ' ' + (Y(s.H) + 30) + '" style="width:100%;max-width:260px;display:block;margin:auto" role="img" aria-label="An L-shaped patio. Bottom 9 ft, left 12 ft, top 4 ft, right 10 ft. The corner cut out is not marked.">' + pcs +
          '<path d="M' + X(0) + ' ' + Y(0) + 'H' + X(s.tw) + 'V' + Y(s.ch) + 'H' + X(s.W) + 'V' + Y(s.H) + 'H' + X(0) + 'Z" fill="none" stroke="#1a1d2e" stroke-width="2.5"/>' + cv + ch +
          lab(X(s.W / 2), Y(s.H) + 20, 'middle', s.W + ' ft') + lab(X(0) - 7, Y(s.H / 2) + 4, 'end', s.H + ' ft') + lab(X(s.tw / 2), Y(0) - 8, 'middle', s.tw + ' ft') + lab(X(s.W) + 7, Y(s.ch + s.rh / 2) + 4, 'start', s.rh + ' ft') + note + '</svg>';
      }
      var tile = function (attr, label) { return '<button type="button" class="tile" ' + attr + ' style="min-height:48px;font-size:1rem">' + label + '</button>'; };
      card.body.innerHTML = '<div class="sp-f" style="background:#f7f9fe;border:1px solid #e3e9f7;border-radius:14px;padding:6px;margin-bottom:10px">' + svg() + '</div>' +
        '<p class="sub sp-l">Split it into two rectangles. Where do you cut?</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + tile('data-c="v"', 'Cut down') + tile('data-c="h"', 'Cut across') + '</div>' +
        '<div class="sp-s" style="margin-top:12px"></div><div class="sp-a" style="margin-top:12px"></div>';
      function paint(f) { t.$('.sp-f', card.body).innerHTML = svg(f); }
      function inputs() { return t.$all('.sp-a input', card.body); }
      t.$all('[data-c]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (cut) return;
          cut = b.getAttribute('data-c'); paint(); step = 1;
          t.$all('[data-c]', card.body).forEach(function (x) { x.disabled = true; x.style.borderColor = x === b ? '#3567e0' : ''; });
          t.$('.sp-l', card.body).textContent = 'Two rectangles, A and B. Either cut works.';
          var which = cut === 'v' ? 'wide is piece B' : 'tall is piece A';
          t.$('.sp-s', card.body).innerHTML = '<label>One side is not marked. How ' + which + '? <input class="input sp-m" inputmode="numeric" style="width:5em"> ft</label><p class="sub sp-n"></p>';
          var m = t.$('.sp-m', card.body); m.addEventListener('input', function () { card.ready(!!m.value.trim()); }); m.focus({ preventScroll: true });
        });
      });
      card.needsCheck(function () {
        var miss = cut === 'v' ? s.W - s.tw : s.ch, whole = cut === 'v' ? s.W : s.H, part = cut === 'v' ? s.tw : s.rh;
        if (step === 1) {
          var v = Number(t.$('.sp-m', card.body).value.trim());
          if (v !== miss && ++tries < 2) {
            t.$('.sp-n', card.body).textContent = v === whole || v === part ? 'That side is already marked. Take ' + part + ' away from the whole ' + whole + '.' : v === whole + part ? 'Adding gives more than the whole side. Subtract: ' + whole + ' − ' + part + '.' : 'Not yet. The whole side is ' + whole + ' ft; how much is left once ' + part + ' ft is taken off?';
            return;
          }
          sideOk = v === miss && tries === 0; step = 2; paint(true);
          var m = t.$('.sp-m', card.body); m.disabled = true; m.value = miss;
          t.$('.sp-n', card.body).textContent = (v === miss ? 'Yes: ' : 'It is ') + whole + ' − ' + part + ' = ' + miss + ' ft.';
          var P = cut === 'v' ? [[s.tw, s.H], [miss, s.rh]] : [[s.tw, miss], [s.W, s.rh]];
          var row = function (n, d) { return '<label style="display:block;margin:6px 0"><b style="color:#3567e0">' + n + '</b> ' + d + ' = <input class="input" inputmode="numeric" style="width:5em"> sq ft</label>'; };
          t.$('.sp-a', card.body).innerHTML = '<p class="sub">Now each piece, then the whole patio.</p>' + row('A', P[0][0] + ' × ' + P[0][1]) + row('B', P[1][0] + ' × ' + P[1][1]) + row('A + B', '');
          s._P = P;
          inputs().forEach(function (i) { i.addEventListener('input', function () { card.ready(inputs().every(function (x) { return x.value.trim(); })); }); });
          card.ready(false); inputs()[0].focus({ preventScroll: true });
          return;
        }
        var vals = inputs().map(function (i) { return Number(i.value.trim()); }), P2 = s._P;
        var ok = sideOk && vals[0] === P2[0][0] * P2[0][1] && vals[1] === P2[1][0] * P2[1][1] && vals[2] === s.answer;
        var lead = vals[2] === 2 * (s.W + s.H) ? 'That adds the sides: the distance around (the perimeter), not the floor inside. ' : vals[2] === s.W * s.H ? 'That is the whole 9 × 12 box, with the cut-out corner still in it. ' : '';
        card.grade(ok, '98 square feet', lead + s.why);
      });
    }
  },
  {
    date: '2026-12-12', id: 'pythag', name: 'Right triangle',
    what: 'A real story with a square corner in it (a ladder against a wall, a TV screen, a path across a field, a ramp, a kite string), drawn as a right triangle. You tap the side that is the hypotenuse, pick the working that finds the side asked for (add the squares for the long side, subtract for a short one, both under a square root), then type the length.',
    graded: 'On the phone, three parts. Every story uses whole-number triangles (3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29, scaled), so the key is exact and made by the app. It names the classic slips: forgetting the square root, adding the squares when a shorter side is asked, and adding the sides themselves.',
    subjects: 'Maths days about the Pythagorean theorem or right triangles (grade 8: 8.G.B.7). Not on trigonometry, distance-formula or square-root days.',
    sample: { chip: 'Right triangle', lesson: 'The Pythagorean theorem', diff: 'Medium',
      stem: 'A 13-foot ladder leans against a wall. Its foot is 5 feet from the wall. How high up the wall does it reach?',
      hint: 'The hypotenuse is across from the square corner. Add the squares to find it; subtract to find a shorter side.',
      why: 'The ladder (13 ft) is the hypotenuse, so it is the one you subtract from: 13² − 5² = 169 − 25 = 144, and √144 = 12 ft.',
      answer: 12 },
    draw: function (card, s, t) {
      var esc = t.esc, step = 0, hypOk = false, eqOk = false;
      function svg(lit, done) {
        var lab = function (x, y, a, txt, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + a + '" font-size="13" fill="' + (c || '#1a1d2e') + '">' + esc(txt) + '</text>'; };
        var side = function (on, x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (on ? '#3567e0' : '#1a1d2e') + '" stroke-width="' + (on ? 4.5 : 2.5) + '" stroke-linecap="round"/>'; };
        return '<svg viewBox="0 0 230 190" style="width:100%;max-width:260px;display:block;margin:auto" role="img" aria-label="A right triangle. Ground 5 ft, wall unknown, ladder 13 ft. The square corner is between the ground and the wall.">' +
          side(false, 70, 160, 120, 160) + side(false, 70, 160, 70, 40) + side(lit, 70, 40, 120, 160) + '<path d="M70 146h14v14" fill="none" stroke="#1a1d2e" stroke-width="1.5"/>' +
          lab(95, 178, 'middle', 'ground: 5 ft') + lab(62, 96, 'end', 'wall') + lab(62, 112, 'end', done ? '12 ft' : '?', done ? '#3567e0' : '') + lab(102, 92, 'start', 'ladder: 13 ft', lit ? '#3567e0' : '') + '</svg>';
      }
      var tile = function (attr, label) { return '<button type="button" class="tile" ' + attr + ' style="min-height:48px;font-size:1rem">' + label + '</button>'; };
      var opts = [['√(13² − 5²)', 1], ['√(13² + 5²)', 0], ['13 + 5', 0], ['13² − 5²', 0]];
      card.body.innerHTML = '<div class="pt-f" style="background:#f7f9fe;border:1px solid #e3e9f7;border-radius:14px;padding:6px;margin-bottom:10px">' + svg() + '</div>' +
        '<p class="sub pt-l">Which side is the hypotenuse?</p>' +
        '<div class="pt-s" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + tile('data-k="g"', 'The ground') + tile('data-k="w"', 'The wall') + tile('data-k="c"', 'The ladder') + '</div>' +
        '<div class="pt-e" hidden style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">' + opts.map(function (o, i) { return tile('data-i="' + i + '"', esc(o[0])); }).join('') + '</div>' +
        '<div class="pt-a" style="margin-top:12px"></div>';
      t.$all('.pt-s [data-k]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (step) return;
          hypOk = b.getAttribute('data-k') === 'c'; step = 1;
          t.$all('.pt-s button', card.body).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === 'c') x.style.borderColor = '#1f9d6b'; else if (x === b) x.style.borderColor = '#d64545'; });
          t.$('.pt-f', card.body).innerHTML = svg(true);
          t.$('.pt-l', card.body).textContent = (hypOk ? 'Yes. ' : 'It is the ladder: the longest side, across from the square corner. ') + 'You want a shorter side. Which works it out?';
          t.$('.pt-e', card.body).hidden = false;
        });
      });
      t.$all('.pt-e [data-i]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (step !== 1) return;
          var i = +b.getAttribute('data-i'); eqOk = i === 0; step = 2;
          t.$all('.pt-e button', card.body).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-i') === '0') x.style.borderColor = '#1f9d6b'; else if (x === b) x.style.borderColor = '#d64545'; });
          var why = eqOk ? 'Yes.' : i === 3 ? 'Close, but that is the side squared; it still needs the square root. It is √(13² − 5²).' : i === 2 ? 'Not the sides themselves: their squares. It is √(13² − 5²).' : 'The ladder is the biggest square, so the wall is 13² MINUS 5². It is √(13² − 5²).';
          t.$('.pt-a', card.body).innerHTML = '<p class="sub">' + esc(why) + ' Now work it out.</p><label>wall = <input class="input" inputmode="decimal" style="width:5em"> ft</label>';
          var inp = t.$('.pt-a input', card.body); inp.addEventListener('input', function () { card.ready(!!inp.value.trim()); }); inp.focus({ preventScroll: true });
        });
      });
      card.needsCheck(function () {
        var v = Number(t.$('.pt-a input', card.body).value.trim());
        if (v === s.answer) t.$('.pt-f', card.body).innerHTML = svg(true, true);
        var lead = v === 144 ? 'That is the side squared. Take the square root: √144 = 12. ' : Math.abs(v - 13.9) < 0.06 ? 'That adds the squares, which gives a side longer than the ladder. A shorter side means subtract. ' : '';
        card.grade(hypOk && eqOk && v === s.answer, '√(13² − 5²) = 12 ft', lead + s.why);
      });
    }
  },
  {
    date: '2026-12-11', id: 'shade', name: 'Shade the answer',
    what: 'A real story that needs an inequality (rides you can afford, weeks to save up, a tank draining, a phone battery running down). You pick the sign the story\'s words call for, mark every answer on a number line (where the dot goes, open or closed, which way), then say the answer as a whole number of things.',
    graded: 'On the phone, three parts: the sign, the line, and the whole number. Every number is made by the app. It names the two classic slips: forgetting to flip the sign when you divide by a negative, and giving the boundary number when "less than" leaves it out.',
    subjects: 'Maths days about inequalities (grade 7: 7.EE.B.4b; grade 6: 6.EE.B.8). Not on systems, compound, absolute-value or quadratic inequality days.',
    sample: { chip: 'Shade the answer', lesson: 'Solving inequalities', diff: 'Medium',
      stem: 'A tank holds 100 liters and drains 10 liters each minute. We wait until it holds less than 20 liters.',
      hint: 'Solve it like an equation. If you divide by a negative, flip the sign.',
      why: '100 − 10x < 20. Take away 100: −10x < −80. Divide by −10, and the sign flips: x > 8. The dot is open: 8 itself does not count. So the fewest whole minutes is 9.',
      lhs: '100 − 10x', r: 20, sign: '<', b: 8, ticks: [7, 8, 9, 10, 11, 12, 13], closed: false, right: true, answer: 9, unit: 'minutes',
      q2: 'What is the fewest whole minutes to wait?' },
    draw: function (card, s, t) {
      var esc = t.esc, step = 0, signOk = false, lineOk = false, L = { at: null, closed: null, right: null };
      var btn = function (cls, attr, label) { return '<button type="button" class="tile ' + cls + '" ' + attr + ' style="min-height:46px;font-size:1rem">' + label + '</button>'; };
      card.body.innerHTML = '<p class="sub">Let x be the number of ' + esc(s.unit) + '. Which sign fits the story?</p>' +
        '<p style="text-align:center;font-size:1.3rem;margin:6px 0 10px">' + esc(s.lhs) + ' <b class="sh-g" style="display:inline-block;min-width:40px;border:1.5px dashed currentColor;border-radius:10px;padding:2px 8px">?</b> ' + s.r + '</p>' +
        '<div class="sh-s" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' + ['≤', '≥', '<', '>'].map(function (g) { return btn('', 'data-s="' + g + '"', g); }).join('') + '</div>' +
        '<div class="sh-l" hidden style="margin-top:12px"><p class="sub sh-let"></p>' +
        '<div style="position:relative;padding-top:26px"><div style="position:absolute;left:0;right:0;top:20px;height:2px;background:currentColor"></div>' +
        '<div class="sh-ray" style="position:absolute;top:17px;height:8px;border-radius:4px;background:#3567e0;opacity:0;transition:left .3s,width .3s,opacity .2s"></div>' +
        '<div class="sh-dot" style="position:absolute;top:11px;width:20px;height:20px;margin-left:-10px;border-radius:50%;border:3px solid #3567e0;box-sizing:border-box;opacity:0;transition:left .3s cubic-bezier(.22,1,.36,1)"></div>' +
        '<div style="display:grid;grid-template-columns:repeat(7,1fr)">' + s.ticks.map(function (v, i) { return '<button type="button" class="sh-t" data-i="' + i + '" style="min-height:46px;margin-top:-26px;padding-top:30px;border:0;background:none;color:inherit;font:inherit;cursor:pointer">' + v + '</button>'; }).join('') + '</div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin-top:8px">' + btn('sh-c', 'data-c="1"', 'Closed dot') + btn('sh-c', 'data-c="0"', 'Open dot') + btn('sh-w', 'data-w="0"', '← Smaller') + btn('sh-w', 'data-w="1"', 'Bigger →') + '</div>' +
        '<p class="sub sh-n"></p></div><div class="sh-a"></div>';
      function paint() {
        var dot = t.$('.sh-dot', card.body), ray = t.$('.sh-ray', card.body);
        if (L.at != null) {
          var p = (L.at + 0.5) / 7 * 100;
          dot.style.left = p + '%'; dot.style.opacity = 1; dot.style.background = L.closed ? '#3567e0' : 'transparent';
          if (L.right != null) { ray.style.opacity = 1; ray.style.left = (L.right ? p : 0) + '%'; ray.style.width = (L.right ? 100 - p : p) + '%'; }
        }
        t.$all('.sh-c', card.body).forEach(function (b) { b.setAttribute('aria-pressed', String(L.closed != null && (b.getAttribute('data-c') === '1') === L.closed)); b.style.borderColor = b.getAttribute('aria-pressed') === 'true' ? '#3567e0' : ''; });
        t.$all('.sh-w', card.body).forEach(function (b) { b.setAttribute('aria-pressed', String(L.right != null && (b.getAttribute('data-w') === '1') === L.right)); b.style.borderColor = b.getAttribute('aria-pressed') === 'true' ? '#3567e0' : ''; });
        card.ready(step === 1 ? L.at != null && L.closed != null && L.right != null : step === 2 ? !!(t.$('.sh-a input', card.body) || {}).value : false);
      }
      t.$all('.sh-s [data-s]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (step) return;
          signOk = b.getAttribute('data-s') === s.sign; step = 1;
          t.$all('.sh-s button', card.body).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-s') === s.sign) x.style.borderColor = '#1f9d6b'; else if (x === b) x.style.borderColor = '#d64545'; });
          t.$('.sh-g', card.body).textContent = s.sign;
          t.$('.sh-let', card.body).textContent = (signOk ? 'Yes. ' : 'The story says "less than", so the sign is <. ') + 'Now solve it, and mark every x that works.';
          t.$('.sh-l', card.body).hidden = false; paint();
        });
      });
      t.$all('.sh-t', card.body).forEach(function (b) { b.addEventListener('click', function () { if (step === 1) { L.at = +b.getAttribute('data-i'); paint(); } }); });
      t.$all('.sh-c', card.body).forEach(function (b) { b.addEventListener('click', function () { if (step === 1 && L.at != null) { L.closed = b.getAttribute('data-c') === '1'; paint(); } }); });
      t.$all('.sh-w', card.body).forEach(function (b) { b.addEventListener('click', function () { if (step === 1 && L.at != null) { L.right = b.getAttribute('data-w') === '1'; paint(); } }); });
      card.needsCheck(function () {
        if (step === 1) {
          var say = [];
          if (s.ticks[L.at] !== s.b) say.push('The dot goes where ' + s.lhs + ' is exactly ' + s.r + ': at ' + s.b + '.');
          if (L.right !== s.right) say.push('You divide by −10, a negative, so the sign flips: x > 8.');
          if (L.closed !== s.closed) say.push('8 itself does not work, so the dot is open.');
          lineOk = !say.length; step = 2;
          L = { at: s.ticks.indexOf(s.b), closed: s.closed, right: s.right };
          t.$('.sh-n', card.body).textContent = lineOk ? 'That is x > 8.' : 'Not quite. ' + say.join(' ');
          t.$all('.sh-l button', card.body).forEach(function (x) { x.disabled = true; });
          t.$('.sh-a', card.body).innerHTML = '<label>' + esc(s.q2) + ' <input class="input" inputmode="numeric" style="width:5em"> ' + esc(s.unit) + '</label>';
          var inp = t.$('.sh-a input', card.body); inp.addEventListener('input', paint); paint(); inp.focus({ preventScroll: true });
          return;
        }
        var v = Number(t.$('.sh-a input', card.body).value.trim());
        card.grade(signOk && lineOk && v === s.answer, 'x > 8, so 9 minutes',
          (v === s.b ? '8 itself does not count: > leaves equal out. ' : '') + s.why);
      });
      paint();
    }
  },
  {
    date: '2026-12-11', id: 'convertunits', name: 'Convert the units',
    what: 'A real amount to change into other units (miles to feet, ounces to pounds, gallons to cups, weeks to hours, km per hour to meters per minute, dollars per pound to cents per ounce). You tap conversion fractions into a chain and turn each one over until the units you do not want cross out, then work out the number.',
    graded: 'On the phone: the chain is right when the units left over are the ones asked for. One fraction in the bank is from a different measure. A wrong chain names the unit that did not cancel; a second try is allowed but only a first-try chain counts. Every number is made by the app and comes out whole.',
    subjects: 'Maths days about converting units, measurement, the metric or customary system, dimensional analysis (grade 6: 6.RP.A.3d; high school: N-Q.A.1). Science uses the same method.',
    sample: { chip: 'Convert the units', lesson: 'Converting units', diff: 'Medium',
      stem: 'A train travels 72 kilometers per hour. How many meters per minute is that?',
      hint: 'Turn each fraction so the unit you want gone is across from itself.',
      why: 'Each fraction is two equal amounts, so it equals 1. 72 km per h × 1000 m / 1 km × 1 h / 60 min. The units cancel and leave m per min. Then 72 × 1000 ÷ 60 = 1200.',
      start: [72, 'km', 'h'], target: 'm per min', answer: 1200,
      bank: [{ id: 'a', top: [1, 'km'], bot: [1000, 'm'] }, { id: 'b', top: [1, 'h'], bot: [60, 'min'] }, { id: 'c', top: [60, 's'], bot: [1, 'min'] }],
      want: { a: 'flip', b: 'keep' } },
    draw: function (card, s, t) {
      var esc = t.esc, slots = [null, null], tries = 0, setOk = false, solving = false;
      var fr = function (top, bot, gone) {
        var u = function (n, k) { return n + ' <span style="' + (gone[k] ? 'text-decoration:line-through;text-decoration-color:#3567e0;text-decoration-thickness:2px;opacity:.6' : '') + '">' + esc(k) + '</span>'; };
        return '<span style="display:inline-grid;justify-items:center;line-height:1.25;vertical-align:middle"><span>' + u(top[0], top[1]) + '</span><span style="width:100%;height:2px;background:currentColor"></span><span>' + u(bot[0], bot[1]) + '</span></span>';
      };
      function parts(sl) { var b = s.bank.filter(function (x) { return x.id === sl.id; })[0]; return sl.up ? { top: b.top, bot: b.bot } : { top: b.bot, bot: b.top }; }
      function net() {
        var n = {}; var add = function (k, d) { n[k] = (n[k] || 0) + d; if (!n[k]) delete n[k]; };
        add(s.start[1], 1); add(s.start[2], -1);
        slots.forEach(function (sl) { if (sl) { var p = parts(sl); add(p.top[1], 1); add(p.bot[1], -1); } });
        return n;
      }
      card.body.innerHTML = '<p class="sub">Each fraction is two equal amounts, so it equals 1. Tap them into the chain; tap one in the chain to turn it over.</p>' +
        '<div class="cu-c" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;min-height:70px;border:1.5px dashed currentColor;border-radius:14px;padding:8px;margin:6px 0 10px"></div>' +
        '<div class="cu-b" style="display:flex;flex-wrap:wrap;gap:8px">' + s.bank.map(function (b) { return '<button type="button" class="tile" data-id="' + b.id + '" style="min-height:60px;padding:4px 12px">' + fr(b.top, b.bot, {}) + '</button>'; }).join('') + '</div>' +
        '<p class="sub cu-n">A unit on top and the same unit underneath cancel.</p><div class="cu-x"></div>';
      function paint() {
        var n = net(), gone = {};
        [s.start[1], s.start[2], 'km', 'm', 'h', 'min', 's'].forEach(function (k) { if (n[k] === undefined) gone[k] = 1; });
        var html = fr([s.start[0], s.start[1]], [1, s.start[2]], gone);
        slots.forEach(function (sl, i) {
          html += ' × ';
          if (!sl) { html += '<span style="display:inline-block;min-width:64px;min-height:50px;border:1.5px dashed currentColor;border-radius:10px;opacity:.5"></span>'; return; }
          var p = parts(sl);
          html += '<button type="button" class="tile cu-s" data-i="' + i + '" style="min-height:56px;padding:4px 10px"' + (solving ? ' disabled' : '') + '>' + fr(p.top, p.bot, gone) + '</button>';
        });
        t.$('.cu-c', card.body).innerHTML = html + ' = ? ' + esc(s.target);
        t.$all('.cu-s', card.body).forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-i'); if (!solving) { slots[i] = { id: slots[i].id, up: !slots[i].up }; paint(); } }); });
        t.$all('.cu-b [data-id]', card.body).forEach(function (b) { b.disabled = solving || slots.indexOf(null) < 0 || slots.some(function (x) { return x && x.id === b.getAttribute('data-id'); }); });
        card.ready(solving ? !!(t.$('.cu-x input', card.body) || {}).value : slots.indexOf(null) < 0);
      }
      t.$all('.cu-b [data-id]', card.body).forEach(function (b) { b.addEventListener('click', function () { var i = slots.indexOf(null); if (i >= 0 && !solving) { slots[i] = { id: b.getAttribute('data-id'), up: true }; paint(); } }); });
      function right() { var n = net(); var k = Object.keys(n); return k.length === 2 && n.m === 1 && n.min === -1; }
      card.needsCheck(function () {
        if (!solving) {
          if (right()) setOk = tries === 0;
          else if (++tries < 2) {
            var n = net(), left = Object.keys(n).filter(function (k) { return !((k === 'm' && n[k] === 1) || (k === 'min' && n[k] === -1)); }).map(function (k) { return k + (n[k] > 0 ? ' is still on top' : ' is still on the bottom'); });
            t.$('.cu-n', card.body).textContent = 'Not yet. ' + left.join(', and ') + '. Turn a fraction over, or use another one.';
            slots = [null, null]; paint(); return;
          } else slots = [{ id: 'a', up: false }, { id: 'b', up: true }];
          solving = true; paint();
          t.$('.cu-n', card.body).textContent = (setOk ? 'The units left are the ones asked for.' : 'Here is a chain that works.') + ' Multiply by the top numbers, divide by the bottom ones.';
          t.$('.cu-x', card.body).innerHTML = '<label>72 × 1000 ÷ 60 = <input class="input" inputmode="decimal" style="width:6em"> m per min</label>';
          var inp = t.$('.cu-x input', card.body); inp.addEventListener('input', paint); paint(); inp.focus({ preventScroll: true });
          return;
        }
        var v = Number(t.$('.cu-x input', card.body).value.trim().replace(/,/g, ''));
        card.grade(setOk && v === s.answer, '1200 m per min', s.why);
      });
      paint();
    }
  },
  {
    date: '2026-12-10', id: 'ratiosetup', name: 'Set up the proportion',
    what: 'A real story where two amounts grow together (a recipe, a map scale, a price per pound, a steady speed). You put the numbers and x into a frame whose rows are named by unit, so like units sit across, then you solve for x.',
    graded: 'On the phone: the setup is checked by rows and columns (either side first is fine), two tries, then you solve. Every number is made by the app. If you add instead of multiply (the most common mistake), the card says so.',
    subjects: 'Maths days about ratios, proportions, unit rates, scale or recipes (grade 7: 7.RP.A.2c, 7.RP.A.3; grade 6: 6.RP.A.3b)',
    sample: { chip: 'Set up the proportion', lesson: 'Ratios and proportions', diff: 'Medium',
      stem: 'A recipe uses 6 cups of flour for 4 loaves. How many cups for 10 loaves?',
      hint: 'Put like units across: cups of flour on top, loaves underneath.',
      why: 'Like units go across: 6 / 4 = x / 10. Cross-multiply: 4x = 6 × 10, so x = 15.',
      top: 'cups of flour', bot: 'loaves', chips: ['6', '4', '10', 'x'], key: ['6', '4', 'x', '10'], answer: 15, additive: 12 },
    draw: function (card, s, t) {
      var esc = t.esc, slots = [null, null, null, null], tries = 0, setOk = false, solving = false;
      var box = function (i) { return '<button type="button" class="tile rq-s" data-i="' + i + '" style="height:52px;min-width:60px;font-size:1.2rem;border-style:dashed"></button>'; };
      card.body.innerHTML = '<p class="sub">Put like units across. Each number goes in the next empty box.</p>' +
        '<div style="display:grid;grid-template-columns:max-content 60px 24px 60px;grid-template-rows:auto 2px auto;gap:6px 10px;align-items:center;justify-content:center;margin:8px 0 12px">' +
        '<span class="sub" style="grid-area:1/1;text-align:right;margin:0">' + esc(s.top) + '</span><span style="grid-area:1/2">' + box(0) + '</span>' +
        '<span style="grid-area:1/3/4/4;text-align:center;font-size:1.3rem">=</span><span style="grid-area:1/4">' + box(2) + '</span>' +
        '<span style="grid-area:2/2;height:2px;background:currentColor"></span><span style="grid-area:2/4;height:2px;background:currentColor"></span>' +
        '<span class="sub" style="grid-area:3/1;text-align:right;margin:0">' + esc(s.bot) + '</span><span style="grid-area:3/2">' + box(1) + '</span><span style="grid-area:3/4">' + box(3) + '</span></div>' +
        '<div class="rq-b" style="display:flex;gap:8px;flex-wrap:wrap">' + s.chips.map(function (c) { return '<button type="button" class="tile" data-c="' + esc(c) + '" style="min-width:52px;min-height:48px;font-size:1.15rem">' + esc(c) + '</button>'; }).join('') + '</div>' +
        '<p class="sub rq-n">Tap a box to take its number back. Then Check.</p><div class="rq-x"></div>';
      function paint() {
        t.$all('.rq-s', card.body).forEach(function (b) { var c = slots[+b.getAttribute('data-i')]; b.textContent = c || ''; b.style.borderStyle = c ? 'solid' : 'dashed'; b.disabled = solving; });
        t.$all('.rq-b [data-c]', card.body).forEach(function (b) { b.disabled = solving || slots.indexOf(b.getAttribute('data-c')) >= 0; });
        card.ready(solving ? !!(t.$('.rq-x input', card.body) || {}).value : slots.indexOf(null) < 0);
      }
      t.$all('.rq-b [data-c]', card.body).forEach(function (b) { b.addEventListener('click', function () { var i = slots.indexOf(null); if (i >= 0 && !solving) { slots[i] = b.getAttribute('data-c'); paint(); } }); });
      t.$all('.rq-s', card.body).forEach(function (b) { b.addEventListener('click', function () { if (!solving) { slots[+b.getAttribute('data-i')] = null; paint(); } }); });
      function right() { var k = s.key, a = slots.join(), r1 = k.join(), r2 = [k[2], k[3], k[0], k[1]].join(); return a === r1 || a === r2; }
      card.needsCheck(function () {
        if (!solving) {
          if (right()) setOk = true;
          else if (++tries < 2) { t.$('.rq-n', card.body).textContent = 'Not yet. The top row is ' + s.top + ' only, the bottom row ' + s.bot + ' only.'; return; }
          else slots = s.key.slice();
          solving = true;
          t.$('.rq-n', card.body).textContent = setOk ? 'Like units are across. Now solve for x.' : 'Here is one right setup. Now solve for x.';
          t.$('.rq-x', card.body).innerHTML = '<label>x = <input class="input" inputmode="decimal" style="width:6em"> ' + esc(s.top) + '</label>';
          var inp = t.$('.rq-x input', card.body);
          inp.addEventListener('input', paint); paint(); inp.focus({ preventScroll: true });
          return;
        }
        var v = Number(t.$('.rq-x input', card.body).value.trim());
        card.grade(setOk && v === s.answer, 'x = ' + s.answer + ' ' + s.top,
          (v === s.additive ? 'That adds the same amount to both numbers. A proportion keeps the ratio, so the numbers multiply. ' : '') + s.why);
      });
      paint();
    }
  },
  {
    date: '2026-12-10', id: 'findrule', name: 'Find the rule',
    what: 'A table from real life (a phone plan, a taxi fare, savings, a candle burning down) that does not start at 0 and goes up 2 or 3 at a time. You type the change for each 1 and the value at 0 into y = __ × x + __, then use your rule to answer a question past the end of the table.',
    graded: 'On the phone: two tries at the rule, then the number. If you take the first value in the table as the start, or forget to divide by the step, the card names that slip. Every number is made by the app.',
    subjects: 'Maths days about linear functions, rate of change, slope or intercepts (grade 8: 8.F.B.4)',
    sample: { chip: 'Find the rule', lesson: 'Linear functions', diff: 'Medium',
      stem: 'A phone plan charges a sign-up fee, then the same amount each month.',
      hint: 'How much does it change for each 1? Then work back to 0.',
      why: 'Each step of 2 months adds $50, so each 1 adds $25. Work back from 1 to 0: $65 − $25 = $40 at 0. So y = 25x + 40, and at 12: 25 × 12 + 40 = 340.',
      xName: 'Months', yName: 'Total paid ($)', xs: [1, 3, 5, 7], ys: [65, 115, 165, 215], m: 25, b: 40, dx: 2, dy: 50, xp: 12, answer: 340 },
    draw: function (card, s, t) {
      var esc = t.esc, tries = 0, ruleOk = false, using = false;
      card.body.innerHTML = '<table style="width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;margin:4px 0 12px">' +
        '<tr><th class="sub" style="text-align:left;font-weight:500">' + esc(s.xName) + '</th>' + s.xs.map(function (x) { return '<td style="text-align:center;padding:8px">' + x + '</td>'; }).join('') + '</tr>' +
        '<tr><th class="sub" style="text-align:left;font-weight:500">' + esc(s.yName) + '</th>' + s.ys.map(function (y) { return '<td style="text-align:center;padding:8px">$' + y + '</td>'; }).join('') + '</tr></table>' +
        '<label style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><i>y</i> = <input class="input fq-m" style="width:5em;text-align:center"> × <i>x</i> + <input class="input fq-b" inputmode="decimal" style="width:5em;text-align:center"></label>' +
        '<p class="sub fq-n">The first box is the change for each 1. The second is the value at 0.</p><div class="fq-u"></div>';
      var mI = t.$('.fq-m', card.body), bI = t.$('.fq-b', card.body);
      function upd() { card.ready(using ? !!t.$('.fq-u input', card.body).value.trim() : !!(mI.value.trim() && bI.value.trim())); }
      mI.addEventListener('input', upd); bI.addEventListener('input', upd);
      card.needsCheck(function () {
        if (!using) {
          var m = Number(mI.value.trim()), b = Number(bI.value.trim());
          if (m === s.m && b === s.b) ruleOk = true;
          else if (++tries < 2) {
            var say = [];
            if (m === s.dy) say.push('That is the change for each ' + s.dx + '. Find the change for each 1.'); else if (m !== s.m) say.push('Check the change for each 1.');
            if (b === s.ys[0]) say.push('$' + s.ys[0] + ' is y when x is ' + s.xs[0] + ', not at 0. Work back to 0.'); else if (b !== s.b) say.push('Check the value at 0.');
            t.$('.fq-n', card.body).textContent = 'Not yet. ' + say.join(' '); return;
          }
          using = true; mI.disabled = bI.disabled = true;
          t.$('.fq-n', card.body).textContent = ruleOk ? 'That is the rule. Now use it.' : 'The rule is y = ' + s.m + 'x + ' + s.b + '. Now use it.';
          t.$('.fq-u', card.body).innerHTML = '<label>After ' + s.xp + ' months, y = $ <input class="input" inputmode="decimal" style="width:6em"></label>';
          var inp = t.$('.fq-u input', card.body); inp.addEventListener('input', upd); upd(); inp.focus({ preventScroll: true });
          return;
        }
        var v = Number(t.$('.fq-u input', card.body).value.replace(/[$,\s]/g, ''));
        card.grade(ruleOk && v === s.answer, 'y = ' + s.m + 'x + ' + s.b + ', so $' + s.answer, s.why);
      });
      upd();
    }
  },
  {
    date: '2026-12-09', id: 'pricetag', name: 'Price tag',
    what: 'A shopping story (a sale, sales tax, a tip or a markup). First you pick the ONE number the price is multiplied by, like × 0.75 for 25% off, then you type the new price.',
    graded: 'On the phone: every number is worked out by the app, never by the AI. Right only when both the multiplier and the price are right. The wrong choices are the usual mistakes (the percent by itself, the wrong direction, the percent as a whole number).',
    subjects: 'Maths days about percent, discounts, tax, tips or markups (grade 7: 7.EE.A.2, 7.RP.A.3)',
    sample: { chip: 'Price tag', lesson: 'Percent increase and decrease', diff: 'Medium',
      stem: 'A jacket costs $60. This week it is 25% off. What is the sale price?',
      hint: 'Write the new price as the old price times one number.', why: 'You pay what is left: 100% − 25% = 75%. So 60 × 0.75 = 45.',
      n: 60, mult: 0.75, opts: [0.25, 1.25, 0.75, 25], answer: 45 },
    draw: function (card, s, t) {
      var esc = t.esc, pick = null;
      card.body.innerHTML = '<p class="sub">The new price is $' + s.n + ' times ONE number. Which number?</p>' +
        '<div class="pt-o" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:8px 0 12px">' +
        s.opts.map(function (v) { return '<button type="button" class="tile" data-v="' + v + '" style="min-height:48px;font-variant-numeric:tabular-nums">× ' + esc(String(v)) + '</button>'; }).join('') +
        '</div><div class="pt-s"></div>';
      t.$all('.pt-o [data-v]', card.body).forEach(function (b) {
        b.addEventListener('click', function () {
          if (pick !== null) return;
          pick = +b.getAttribute('data-v');
          t.$all('.pt-o [data-v]', card.body).forEach(function (x) {
            x.disabled = true;
            if (+x.getAttribute('data-v') === s.mult) x.style.borderColor = '#10b981';
            else if (x === b) x.style.borderColor = '#ef4444';
          });
          t.$('.pt-s', card.body).innerHTML = '<p class="sub">' + (pick === s.mult ? 'Yes. Now work it out.' : 'Not that one. The one number is × ' + s.mult + '. Now work it out.') + '</p>' +
            '<label>$' + s.n + ' × ' + s.mult + ' = $ <input class="input" inputmode="decimal" style="width:7em"></label>';
          var inp = t.$('.pt-s input', card.body);
          inp.addEventListener('input', function () { card.ready(!!inp.value.trim()); });
          inp.focus({ preventScroll: true });
        });
      });
      card.needsCheck(function () {
        var v = Number(t.$('.pt-s input', card.body).value.replace(/[$,\s]/g, ''));
        card.grade(pick === s.mult && v === s.answer, '× ' + s.mult + ', so $' + s.answer, s.why);
      });
    }
  },
  {
    date: '2026-12-09', id: 'getalone', name: 'Get it alone',
    what: 'A real story and a formula you already know (like P = 2L + 2W). First you build the formula for the letter the story asks about, from tiles, then you use it with the story\'s numbers.',
    graded: 'On the phone: any correct way of writing it counts (the app tests it with six sets of numbers). Two tries at the formula, then the number. The keys are worked out by the app.',
    subjects: 'Maths days about formulas, literal equations, area, perimeter, speed or temperature (Algebra 1: HSA.CED.A.4; grade 6: 6.EE.A.2c)',
    sample: { chip: 'Get it alone', lesson: 'Rearranging formulas', diff: 'Medium',
      stem: 'A fence around a field is 58 meters long. The field is 19 meters long. How wide is it?',
      hint: 'Undo what is done to W, the same way on both sides.', why: 'W = (P − 2L) ÷ 2, so W = (58 − 38) ÷ 2 = 10 meters.',
      formula: 'P = 2L + 2W', target: 'W', tiles: ['P', 'L', '2', '+', '−', '×', '÷', '(', ')'], answer: 10, unit: 'meters' },
    draw: function (card, s, t) {
      var esc = t.esc, placed = [], built = false, tries = 0, formOk = false;
      function val(src, v) { /* numbers, P, L, + - * / and brackets; side by side multiplies */
        var k = src.match(/\d+|[PL]|[-+*\/()]/g) || [], i = 0, bad = false;
        function atom() { var x = k[i]; if (x === '(') { i++; var r = ex(); if (k[i] !== ')') bad = true; i++; return r; } if (x === '-') { i++; return -atom(); } if (x && /\d/.test(x)) { i++; return +x; } if (x === 'P' || x === 'L') { i++; return v[x]; } bad = true; return 0; }
        function term() { var r = atom(); while (!bad) { var x = k[i]; if (x === '*' || x === '/') { i++; var a = atom(); r = x === '*' ? r * a : r / a; } else if (x && /^[\d(PL]/.test(x)) r *= atom(); else break; } return r; }
        function ex() { var r = term(); while (!bad && (k[i] === '+' || k[i] === '-')) { var o = k[i++], a = term(); r = o === '+' ? r + a : r - a; } return r; }
        var out = ex(); return bad || i !== k.length ? null : out;
      }
      function right(str) {
        str = str.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
        for (var n = 0; n < 6; n++) { var v = { P: 40 + n * 7, L: 3 + n * 2 }, g = val(str, v); if (g === null || Math.abs(g - (v.P - 2 * v.L) / 2) > 1e-9) return false; }
        return true;
      }
      card.body.innerHTML = '<p class="sub">Use <b>' + esc(s.formula) + '</b>. First get <i>' + esc(s.target) + '</i> alone.</p>' +
        '<div class="panel ga-l" style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;min-height:60px"></div>' +
        '<div class="ga-b" style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0">' + s.tiles.map(function (v, i) { return '<button type="button" class="tile" data-i="' + i + '">' + esc(v) + '</button>'; }).join('') + '</div><p class="sub ga-n"></p><div class="ga-s"></div>';
      var line = t.$('.ga-l', card.body);
      function paint() {
        line.innerHTML = '<span style="font-weight:500"><i>' + esc(s.target) + '</i> =</span>' + (placed.length ? placed.map(function (i, k) { return '<button type="button" class="tile" data-k="' + k + '"' + (built ? ' disabled' : '') + '>' + esc(s.tiles[i]) + '</button>'; }).join('') : ' <span class="sub">build it here</span>');
        t.$all('[data-k]', line).forEach(function (b) { b.addEventListener('click', function () { placed.splice(+b.getAttribute('data-k'), 1); paint(); }); });
        t.$all('.ga-b [data-i]', card.body).forEach(function (b) { b.disabled = built; });
        if (!built) card.ready(placed.length >= 1);
      }
      t.$all('.ga-b [data-i]', card.body).forEach(function (b) { b.addEventListener('click', function () { if (!built && placed.length < 14) { placed.push(+b.getAttribute('data-i')); paint(); } }); });
      paint();
      function useIt(note) {
        built = true; paint(); card.ready(false);
        t.$('.ga-n', card.body).textContent = '';
        t.$('.ga-s', card.body).innerHTML = '<p class="sub">' + note + ' Now use it with the numbers in the story.</p><label><i>' + esc(s.target) + '</i> = <input class="input" inputmode="decimal" style="width:6em"> ' + esc(s.unit) + '</label>';
        var inp = t.$('.ga-s input', card.body);
        inp.addEventListener('input', function () { card.ready(!!inp.value.trim()); });
        inp.focus({ preventScroll: true });
      }
      card.needsCheck(function () {
        if (!built) {
          if (right(placed.map(function (i) { return s.tiles[i]; }).join(' '))) { formOk = true; useIt('That gets ' + esc(s.target) + ' alone.'); return; }
          if (++tries < 2) { t.$('.ga-n', card.body).textContent = 'Not yet. What is done to W? Undo it, in the reverse order.'; return; }
          useIt('One right way is <b>W = (P − 2L) ÷ 2</b>.');
          return;
        }
        var v = Number(t.$('.ga-s input', card.body).value.trim());
        card.grade(formOk && v === s.answer, 'W = (P − 2L) ÷ 2, so W = ' + s.answer + ' ' + s.unit, s.why);
      });
    }
  },
  {
    date: '2026-12-04', id: 'eqmoves', name: 'Same to both sides',
    what: 'You solve an equation yourself, one move at a time: pick add, take away, times or divide, type the number, and the new line appears.',
    graded: 'On the phone: the app does the arithmetic on both sides. Right when x is by itself within a few moves.',
    subjects: 'Maths (linear equations, grade 8 and Algebra 1)',
    sample: { chip: 'Same to both sides', lesson: 'Two-step equations', diff: 'Medium', stem: 'Get x by itself. Choose what to do to both sides.',
      hint: 'Undo the number that is added first.', why: 'Doing the same thing to both sides keeps them equal.', a: 3, b: 5, c: 20 },
    draw: function (card, s, t) {
      var esc = t.esc, a = s.a, b = s.b, c = s.c, op = null, used = 0, done = false;
      function sign(n) { return String(n).replace('-', '\u2212'); }
      function show() { return (a === 1 ? '' : sign(+a.toFixed(3))) + 'x' + (b ? (b > 0 ? ' + ' : ' \u2212 ') + +Math.abs(b).toFixed(3) : '') + ' = ' + sign(+c.toFixed(3)); }
      card.body.innerHTML = '<div class="panel em-l" aria-live="polite"><p style="margin:0;font-size:1.3rem">' + esc(show()) + '</p></div>' +
        '<div class="em-o" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0">' +
        [['+','+'],['-','\u2212'],['*','\u00d7'],['/','\u00f7']].map(function (o) { return '<button type="button" class="tile" data-o="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>'; }).join('') + '</div>' +
        '<div style="display:flex;gap:8px"><input class="input" inputmode="decimal" placeholder="Number" aria-label="Number for the move" style="flex:1;min-width:0"><button type="button" class="tile em-go">Apply</button></div>' +
        '<p class="sub em-n">Up to 5 moves.</p>';
      var inp = t.$('input', card.body), note = t.$('.em-n', card.body);
      t.$all('[data-o]', card.body).forEach(function (btn) {
        btn.addEventListener('click', function () {
          op = btn.getAttribute('data-o');
          t.$all('[data-o]', card.body).forEach(function (x) { x.setAttribute('aria-pressed', x === btn); x.classList.toggle('on', x === btn); x.style.borderColor = x === btn ? 'var(--blue)' : ''; });
        });
      });
      function go() {
        var v = Number(inp.value.trim());
        if (done) return;
        if (!op || !inp.value.trim() || !isFinite(v) || ((op === '*' || op === '/') && v === 0)) { note.textContent = 'Pick a move, then type a number.'; return; }
        if (op === '+') { b += v; c += v; } else if (op === '-') { b -= v; c -= v; } else if (op === '*') { a *= v; b *= v; c *= v; } else { a /= v; b /= v; c /= v; }
        used++; inp.value = '';
        t.$('.em-l', card.body).insertAdjacentHTML('beforeend', '<p style="margin:6px 0 0;font-size:1.3rem">' + esc(show()) + '</p>');
        var ok = Math.abs(a - 1) < 1e-9 && Math.abs(b) < 1e-9;
        if (ok || used >= 5) { done = true; var x = (s.c - s.b) / s.a; card.grade(ok, 'x = ' + x, s.why); }
        else note.textContent = (5 - used) + ' moves left.';
      }
      t.$('.em-go', card.body).addEventListener('click', go);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } });
    }
  },
  {
    date: '2026-12-04', id: 'eqwrite', name: 'Write the equation',
    what: 'You read a real situation, build its equation from tiles, then solve it.',
    graded: 'On the phone: any order that means the same thing is right. Then the number for x is checked.',
    subjects: 'Maths (word problems that become px + q = r, grade 7)',
    sample: { chip: 'Write the equation', lesson: 'Two-step equations', diff: 'Medium',
      stem: 'A gym charges $5 to join and $4 for each month. Maya has paid $17 in total.',
      hint: 'What happens once, and what happens every month?', why: '4x + 5 = 17, so x = 3 months.', x: 'the number of months', p: 4, q: 5, r: 17 },
    draw: function (card, s, t) {
      var esc = t.esc, tiles = [s.p, s.q, s.r].sort(function (m, n) { return m - n; }).map(String).concat(['x', '+', '\u2212', '\u00d7', '=']), placed = [], built = false;
      card.body.innerHTML = '<p class="sub">Let x be ' + esc(s.x) + '.</p><div class="panel ew-l" style="display:flex;flex-wrap:wrap;gap:4px;min-height:60px"></div>' +
        '<div class="ew-b" style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0">' + tiles.map(function (v, i) { return '<button type="button" class="tile" data-i="' + i + '">' + esc(v) + '</button>'; }).join('') + '</div><div class="ew-s"></div>';
      var line = t.$('.ew-l', card.body);
      function paint() {
        line.innerHTML = placed.length ? placed.map(function (i, k) { return '<button type="button" class="tile" data-k="' + k + '"' + (built ? ' disabled' : '') + '>' + esc(tiles[i]) + '</button>'; }).join('') : '<span class="sub">Your equation</span>';
        t.$all('[data-k]', line).forEach(function (b) { b.addEventListener('click', function () { placed.splice(+b.getAttribute('data-k'), 1); paint(); }); });
        t.$all('.ew-b [data-i]', card.body).forEach(function (b) { var i = +b.getAttribute('data-i'); b.disabled = built || ((i < 3 || tiles[i] === 'x') && placed.indexOf(i) !== -1); });
        card.ready(placed.length >= 3);
      }
      t.$all('.ew-b [data-i]', card.body).forEach(function (b) { b.addEventListener('click', function () { if (placed.length < 11) { placed.push(+b.getAttribute('data-i')); paint(); } }); });
      paint();
      function right() {
        var str = placed.map(function (i) { return tiles[i]; }).join('').replace(/\u00d7/g, '');
        var p = s.p + 'x', q = String(s.q), r = String(s.r);
        return [p + '+' + q, q + '+' + p].some(function (side) { return str === side + '=' + r || str === r + '=' + side; }) ||
          str === r + '\u2212' + q + '=' + p || str === p + '=' + r + '\u2212' + q;
      }
      card.needsCheck(function () {
        if (!built) {
          if (!right()) { card.grade(false, s.p + 'x + ' + s.q + ' = ' + s.r, s.why); return; }
          built = true; paint(); card.ready(false);
          t.$('.ew-s', card.body).innerHTML = '<p class="sub">That matches the story. Now solve it.</p><label>x = <input class="input" inputmode="decimal" style="width:8em"></label>';
          var inp = t.$('.ew-s input', card.body);
          inp.addEventListener('input', function () { card.ready(!!inp.value.trim()); });
          inp.focus({ preventScroll: true });
          return;
        }
        var x = (s.r - s.q) / s.p;
        card.grade(Number(t.$('.ew-s input', card.body).value.trim()) === x, 'x = ' + x, s.why);
      });
    }
  },
  {
    date: '2026-12-02', id: 'grid', name: 'Fill the grid',
    what: 'Two or three things you keep mixing up sit side by side in a small table. Some boxes are blank: tap a blank, then the answer that goes there.',
    graded: 'On the phone: every blank has one right answer from the notes. A wrong box is crossed out and the right answer is written in. All must be right.',
    subjects: 'History (comparing events), human geography, computer systems',
    sample: {
      chip: 'Fill the grid', lesson: 'Cell division', diff: 'Medium', stem: 'Fill in the grid.',
      hint: 'Read across each row first. What do you already know about that one?',
      why: 'Meiosis divides twice and makes four cells with half the chromosomes, so each sex cell is different.',
      rows: ['Mitosis', 'Meiosis'], cols: ['Divisions', 'Cells made', 'Chromosomes'],
      cells: [['One', 'Two', '46'], ['Two', 'Four', '23']],
      blanks: [[0, 1], [0, 2], [1, 0]], decoys: ['Three', '92']
    },
    draw: function (card, s, t) {
      var esc = t.esc, active = 0;
      var want = s.blanks.map(function (b) { return s.cells[b[0]][b[1]]; });
      var bank = t.shuffle(want.concat(s.decoys)), fill = want.map(function () { return null; });
      var css = '<style>.gr-t{width:calc(100% + 8px);table-layout:auto;border-collapse:separate;border-spacing:4px;margin:0 -4px 12px}' +
        '.gr-t th{text-align:left;overflow-wrap:break-word;-webkit-hyphens:auto;hyphens:auto}.gr-t thead th{font-size:.72rem;font-weight:600;color:var(--muted);padding:0 2px 2px;vertical-align:bottom}' +
        '.gr-t tbody th{font-size:.86rem;font-weight:700;padding-right:5px}.gr-t td{padding:0;height:1px}' +
        '.gr-c,.gr-t .tile{box-sizing:border-box;width:100%;height:100%;min-height:44px;display:flex;align-items:center;padding:6px 8px;border-radius:10px;font-size:.86rem;text-align:left;overflow-wrap:break-word;margin:0}' +
        '.gr-c{background:var(--raised)}.gr-t .tile{border-style:dashed;color:var(--muted)}.gr-t .tile.on{border-style:solid;border-color:var(--blue);background:var(--blue-tint)}' +
        '.gr-t .tile.full{border-style:solid;color:var(--ink)}.gr-t .tile.wrong{text-decoration:none}.gr-t .tile s{opacity:.7;margin-right:4px}' +
        '.gr-b{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0}.gr-b .tile{border-radius:999px}.gr-b .tile.used{opacity:.35}</style>';
      function draw(done) {
        var body = s.rows.map(function (r, i) {
          return '<tr><th scope="row">' + esc(r) + '</th>' + s.cols.map(function (c, j) {
            var k = -1;
            s.blanks.forEach(function (b, n) { if (b[0] === i && b[1] === j) k = n; });
            if (k < 0) return '<td><span class="gr-c">' + esc(s.cells[i][j]) + '</span></td>';
            var f = fill[k], cls = 'tile' + (f !== null ? ' full' : '') + (!done && active === k ? ' on' : '');
            var good = done && bank[f] === want[k];
            if (done) cls += good ? ' right' : ' wrong';
            var label = f !== null ? (done && !good ? '<s>' + esc(bank[f]) + '</s> ' + esc(want[k]) : esc(bank[f])) : '';
            return '<td><button type="button" class="' + cls + '" data-k="' + k + '"' + (done ? ' disabled' : '') +
              ' aria-label="' + esc(r + ', ' + c + ': ' + (f !== null ? bank[f] : 'blank')) + '">' + label + '</button></td>';
          }).join('') + '</tr>';
        }).join('');
        card.body.innerHTML = css + '<table class="gr-t" lang="en"><thead><tr><td></td>' + s.cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') +
          '</tr></thead><tbody>' + body + '</tbody></table>' +
          '<p class="sub" style="margin-top:0">Tap a blank, then the answer that goes there.</p>' +
          '<div class="gr-b">' + bank.map(function (m, j) {
            return '<button type="button" class="tile' + (fill.indexOf(j) !== -1 ? ' used' : '') + '" data-j="' + j + '"' + (done ? ' disabled' : '') + '>' + esc(m) + '</button>';
          }).join('') + '</div>';
        if (done) return;
        t.$all('.gr-t .tile', card.body).forEach(function (b) {
          b.addEventListener('click', function () { var k = +b.getAttribute('data-k'); if (active === k && fill[k] !== null) fill[k] = null; active = k; draw(); card.ready(fill.indexOf(null) === -1); });
        });
        t.$all('.gr-b .tile', card.body).forEach(function (b) {
          b.addEventListener('click', function () {
            var j = +b.getAttribute('data-j'), was = fill.indexOf(j);
            if (was !== -1) fill[was] = null;
            var k = active != null && active >= 0 ? active : fill.indexOf(null);
            if (k < 0) return;
            fill[k] = j;
            var nx = fill.indexOf(null, k + 1); active = nx !== -1 ? nx : fill.indexOf(null);
            draw(); card.ready(fill.indexOf(null) === -1);
          });
        });
      }
      draw();
      card.needsCheck(function () {
        var ok = want.every(function (w, k) { return bank[fill[k]] === w; });
        draw(true);
        card.grade(ok, s.blanks.map(function (b, k) { return s.rows[b[0]] + ', ' + s.cols[b[1]] + ': ' + want[k]; }).join('; '), s.why);
      });
    }
  },
  {
    date: '2026-12-02', id: 'whystep', name: 'Why this step',
    what: 'A worked example arrives one step at a time. For each step you tap the reason it works, out of three. Then the next step appears.',
    graded: 'On the phone: each step has one right reason; your tap is marked at once and the right one shown. All steps must be right.',
    subjects: 'Physical science (calculations), economics, algorithms. Never school maths',
    sample: {
      chip: 'Why this step', lesson: 'Energy', diff: 'Medium', stem: 'Why does each step work?',
      hint: 'Ask what rule from the notes lets you write that line.',
      why: 'Energy changes from one store to another but the total stays the same, so the stored energy at the top becomes movement energy at the bottom.',
      problem: 'A 2 kg ball is dropped from 5 m. How much movement (kinetic) energy does it have just before it lands?',
      steps: [
        { line: 'Energy at the top: 2 x 10 x 5 = 100 J', reason: 'Stored energy from height is mass x g x height.',
          wrong: ['Stored energy is mass x height, with no g needed.', 'Heavy things fall faster, so they store more.'] },
        { line: 'Movement energy at the bottom = 100 J', reason: 'Energy is never used up; it only changes store.',
          wrong: ['Some energy is used up, so it must be less.', 'Movement energy is always half the stored energy.'] }
      ]
    },
    draw: function (card, s, t) {
      var esc = t.esc, at = 0, right = 0;
      var css = '<style>.ws-p{background:var(--blue-tint);border-radius:14px;padding:10px 12px;margin-bottom:14px;line-height:1.5}' +
        '.ws-s{margin-bottom:14px}.ws-s.in{animation:wsIn .24s cubic-bezier(.23,1,.32,1) backwards}@keyframes wsIn{from{opacity:0;transform:translateY(5px)}}' +
        '.ws-l{display:flex;gap:10px;align-items:baseline;margin-bottom:6px}.ws-l b{color:var(--blue-ink);font-size:.8rem}.ws-l span{font-family:var(--mono);font-size:.92rem}' +
        '.ws-o{display:flex;flex-direction:column;gap:6px}.ws-o .tile{text-align:left;min-height:44px;margin:0}.ws-o .tile.wrong{text-decoration:none}' +
        '.ws-o .tile:disabled:not(.right):not(.wrong){opacity:.45}@media (prefers-reduced-motion:reduce){.ws-s.in{animation:none}}</style>';
      card.body.innerHTML = css + '<div class="ws-p">' + esc(s.problem) + '</div><div class="ws-list"></div>';
      var list = t.$('.ws-list', card.body);
      function show(k) {
        var st = s.steps[k], opts = t.shuffle([st.reason].concat(st.wrong));
        var el = document.createElement('div');
        el.className = 'ws-s' + (t.reduced ? '' : ' in');
        el.innerHTML = '<div class="ws-l"><b>' + (k + 1) + '</b><span>' + esc(st.line) + '</span></div><p class="sub" style="margin:0 0 6px">Why does this step work?</p>' +
          '<div class="ws-o">' + opts.map(function (o, j) { return '<button type="button" class="tile" data-j="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div>';
        list.appendChild(el);
        var btns = t.$all('.tile', el);
        btns.forEach(function (b) {
          b.addEventListener('click', function () {
            var kb = document.activeElement === b, pick = opts[+b.getAttribute('data-j')];
            btns.forEach(function (x, n) { x.disabled = true; if (opts[n] === st.reason) x.classList.add('right'); });
            if (pick === st.reason) right++; else b.classList.add('wrong');
            at = k + 1;
            if (at < s.steps.length) {
              setTimeout(function () { show(at); if (kb) { var f = t.$('.ws-s:last-child .tile', list); if (f) f.focus(); } }, 280);
            } else {
              card.grade(right === s.steps.length, s.steps.map(function (x, n) { return 'Step ' + (n + 1) + ': ' + x.reason; }).join(' '), s.why);
            }
          });
        });
      }
      show(0);
    }
  },
  {
    date: '2026-12-01', id: 'ripple', name: 'What changes',
    what: 'One thing changes in a food web. You read how the living things are linked, then say whether each one goes up, goes down or stays the same.',
    graded: 'On the phone: every row has one right answer, and all must be right. After you check, each row says why, in the order the change travels.',
    subjects: 'Life science (food webs and other linked living systems)',
    sample: {
      chip: 'What changes', lesson: 'Food webs', diff: 'Medium', stem: 'What happens next?',
      hint: 'Follow each link one step at a time. Who loses food? Who gets eaten less?',
      why: 'A change travels along every link, not just the first one: the snakes lose out even though nothing touched them.',
      change: 'All the grasshoppers in the meadow are removed.',
      links: ['Grasshoppers eat grass.', 'Frogs eat grasshoppers.', 'Snakes eat frogs.'],
      items: [
        { name: 'Frogs', effect: 'down', because: 'They lose the grasshoppers they eat.' },
        { name: 'Snakes', effect: 'down', because: 'Fewer frogs means less food for snakes.' },
        { name: 'Grass', effect: 'up', because: 'Nothing is eating it now.' }
      ]
    },
    draw: function (card, s, t) {
      var esc = t.esc, W = { up: 'Up', down: 'Down', same: 'Same' }, pick = s.items.map(function () { return null; });
      var css = '<style>.rp-r{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin-bottom:12px}' +
        '.rp-r>b{flex:1 1 140px;font-size:.95rem}.rp-s{display:flex;gap:6px}.rp-s .tile{min-width:58px}' +
        '.rp-s .tile.right{color:inherit;text-decoration:none}.rp-s .tile.wrong{color:inherit}' +
        '.rp-w{flex:1 0 100%;margin:0;font-size:.86rem;color:var(--muted)}.rp-w b{color:var(--ink)}.rp-w:empty{display:none}' +
        '.rp-l{margin:0;padding-left:18px}.rp-l li{margin:2px 0}</style>';
      card.body.innerHTML = css + '<div class="panel"><span class="src">The change</span><p><b>' + esc(s.change) + '</b></p></div>' +
        '<div class="panel"><span class="src">How they are linked</span><ul class="rp-l">' + s.links.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>' +
        '<p class="sub" style="margin-top:0">Does each of these go up, go down, or stay the same?</p>' +
        s.items.map(function (it, i) {
          return '<div class="rp-r"><b>' + esc(it.name) + '</b><span class="rp-s" role="group" aria-label="' + esc(it.name) + '">' +
            ['up', 'down', 'same'].map(function (w) {
              return '<button type="button" class="tile" data-i="' + i + '" data-w="' + w + '" aria-pressed="false">' + W[w] + '</button>';
            }).join('') + '</span><p class="rp-w"></p></div>';
        }).join('');
      var btns = t.$all('.rp-s .tile', card.body);
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          var i = +b.getAttribute('data-i');
          pick[i] = b.getAttribute('data-w');
          btns.forEach(function (o) {
            if (+o.getAttribute('data-i') !== i) return;
            o.classList.toggle('sel', o === b);
            o.setAttribute('aria-pressed', String(o === b));
          });
          card.ready(pick.indexOf(null) === -1);
        });
      });
      card.needsCheck(function () {
        var right = 0, notes = t.$all('.rp-w', card.body);
        s.items.forEach(function (it, i) {
          if (pick[i] === it.effect) right++;
          notes[i].innerHTML = '<b>' + W[it.effect] + '.</b> ' + esc(it.because);
        });
        btns.forEach(function (b) {
          var i = +b.getAttribute('data-i'), w = b.getAttribute('data-w');
          b.classList.remove('sel'); b.disabled = true;
          if (w === s.items[i].effect) b.classList.add('right');
          else if (w === pick[i]) b.classList.add('wrong');
        });
        card.grade(right === s.items.length, right === s.items.length ? '' : right + ' of ' + s.items.length + ' right; the green boxes are the answers', s.why);
      });
    }
  },
  {
    date: '2026-12-01', id: 'wordparts', name: 'Break the word',
    what: 'You tap between letters to split a key term into its parts, then give each part its meaning from a small bank.',
    graded: 'On the phone: the split is checked first and corrected if wrong; then each meaning. Both must be right.',
    subjects: 'Physical science, the brain (psychology) and nursing or medicine',
    sample: {
      chip: 'Break the word', lesson: 'Heat in reactions', diff: 'Medium', stem: 'Break the word into its parts.',
      hint: 'Look for a part you have seen in another word, like "thermometer".',
      why: 'Endo means inside and thermic means heat: an endothermic reaction takes heat in.',
      word: 'endothermic',
      parts: [{ text: 'endo', meaning: 'inside' }, { text: 'thermic', meaning: 'heat' }],
      decoys: ['outside', 'cold'],
      sentence: 'Endothermic: a reaction that takes heat in from its surroundings.'
    },
    draw: function (card, s, t) {
      var esc = t.esc, word = s.word, cuts = {}, stage = 'split', splitOk = false, active = 0;
      var right = [], at = 0;
      s.parts.forEach(function (p, k) { at += p.text.length; if (k < s.parts.length - 1) right.push(at); });
      var bank = t.shuffle(s.parts.map(function (p) { return p.meaning; }).concat(s.decoys)), fill = s.parts.map(function () { return null; });
      var css = '<style>.wd-w{display:flex;justify-content:center;font-size:2.1rem;font-weight:600;margin:6px 0 4px;padding:12px 0 8px;user-select:none;-webkit-user-select:none}' +
        '.wd-l{position:relative;display:inline-block;transition:transform .2s var(--ease,ease-out),color .15s ease}.wd-l.alt{color:var(--blue)}' +
        '.wd-g{position:absolute;top:-12px;bottom:-12px;right:-50%;width:100%;z-index:1;border:0;background:transparent;padding:0;cursor:pointer;border-radius:8px}' +
        '.wd-g::before{content:"";position:absolute;left:50%;top:10px;bottom:10px;width:2.5px;margin-left:-1.25px;border-radius:2px;background:var(--blue);transform:scaleY(.3);opacity:0;transition:transform .16s ease-out,opacity .12s ease}' +
        '.wd-g[aria-pressed="true"]::before{transform:scaleY(1);opacity:1}.wd-g:focus-visible{outline:2px solid var(--blue)}' +
        '.wd-n{text-align:center;font-size:.86rem;color:var(--muted);margin:0 0 12px}.wd-n.bad{color:var(--wrong)}' +
        '.wd-rs{display:grid;grid-template-columns:auto auto minmax(0,1fr);gap:8px 10px;align-items:center;margin-bottom:8px}.wd-r{display:contents}.wd-r>b{font-family:var(--mono)}' +
        '.wd-r .tile{text-align:left;min-height:44px;border-style:dashed}.wd-r .tile.on{border-style:solid;border-color:var(--blue)}.wd-r .tile.full{border-style:solid}' +
        '.wd-r .tile.right{text-decoration:none}.wd-b{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px}.wd-b .tile{border-radius:999px}.wd-b .tile.used{opacity:.35}' +
        '@media (prefers-reduced-motion:reduce){.wd-l{transition:color .15s ease}}</style>';
      card.body.innerHTML = css + '<div class="wd-w" role="group" aria-label="' + esc(word) + '">' + word.split('').map(function (ch, i) {
          return '<span class="wd-l">' + esc(ch) + (i < word.length - 1 ? '<button type="button" class="wd-g" data-i="' + (i + 1) + '" aria-pressed="false" aria-label="' + esc('Split after ' + word.slice(0, i + 1)) + '"></button>' : '') + '</span>';
        }).join('') + '</div><p class="wd-n">Tap between two letters to split the word.</p><div class="wd-2"></div>';
      var lets = t.$all('.wd-l', card.body), gaps = t.$all('.wd-g', card.body), note = t.$('.wd-n', card.body), two = t.$('.wd-2', card.body);
      function paint() {
        var k = 0;
        lets.forEach(function (l, i) { if (i > 0 && cuts[i]) k++; l.style.transform = k ? 'translateX(' + (k * 0.32) + 'em)' : ''; l.classList.toggle('alt', k % 2 === 1); });
        gaps.forEach(function (g) { g.setAttribute('aria-pressed', cuts[+g.getAttribute('data-i')] ? 'true' : 'false'); });
      }
      function rows(done) {
        two.innerHTML = '<p class="sub" style="margin-top:0">What does each part mean? Tap a box, then a meaning.</p><div class="wd-rs">' +
          s.parts.map(function (p, k) {
            var cls = 'tile' + (fill[k] !== null ? ' full' : '') + (!done && active === k ? ' on' : '');
            if (done) cls += bank[fill[k]] === p.meaning ? ' right' : ' wrong';
            return '<div class="wd-r"><b>' + esc(p.text) + '</b><span class="sub" style="margin:0">means</span><button type="button" class="' + cls + '" data-k="' + k + '"' + (done ? ' disabled' : '') + '>' +
              (fill[k] !== null ? esc(bank[fill[k]]) : 'Tap a meaning') + (done && bank[fill[k]] !== p.meaning ? '</button><span></span><span></span><span class="sub" style="margin:0">' + esc(p.meaning) + '</span>' : '</button>') + '</div>';
          }).join('') + '</div>' +
          '<div class="wd-b">' + bank.map(function (m, j) {
            return '<button type="button" class="tile' + (fill.indexOf(j) !== -1 ? ' used' : '') + '" data-j="' + j + '"' + (done ? ' disabled' : '') + '>' + esc(m) + '</button>';
          }).join('') + '</div>' + (done && s.sentence ? '<div class="panel" style="margin-top:12px"><span class="src">Put together</span><p>' + esc(s.sentence) + '</p></div>' : '');
        if (done) return;
        t.$all('.wd-r .tile', two).forEach(function (b) {
          b.addEventListener('click', function () { var k = +b.getAttribute('data-k'); if (active === k && fill[k] !== null) fill[k] = null; active = k; rows(); });
        });
        t.$all('.wd-b .tile', two).forEach(function (b) {
          b.addEventListener('click', function () {
            var j = +b.getAttribute('data-j'), was = fill.indexOf(j);
            if (was !== -1) fill[was] = null;
            var k = active != null && active >= 0 ? active : fill.indexOf(null);
            if (k < 0) return;
            fill[k] = j;
            var nx = fill.indexOf(null, k + 1); active = nx !== -1 ? nx : fill.indexOf(null);
            rows(); card.ready(fill.indexOf(null) === -1);
          });
        });
      }
      gaps.forEach(function (g) {
        g.addEventListener('click', function () {
          if (stage !== 'split') return;
          var i = +g.getAttribute('data-i');
          if (cuts[i]) delete cuts[i]; else cuts[i] = 1;
          paint(); card.ready(Object.keys(cuts).length > 0);
        });
      });
      card.needsCheck(function () {
        if (stage === 'split') {
          splitOk = Object.keys(cuts).map(Number).sort(function (a, b) { return a - b; }).join() === right.join();
          cuts = {}; right.forEach(function (c) { cuts[c] = 1; }); paint();
          gaps.forEach(function (g) { g.disabled = true; });
          var parts = s.parts.map(function (p) { return p.text; }).join(' + ');
          note.className = 'wd-n' + (splitOk ? '' : ' bad');
          note.textContent = splitOk ? 'Right: ' + parts + '.' : 'Not quite. The parts are ' + parts + '.';
          stage = 'mean'; rows(); card.ready(false);
          return false;
        }
        var good = s.parts.every(function (p, k) { return bank[fill[k]] === p.meaning; });
        rows(true);
        card.grade(splitOk && good, s.parts.map(function (p) { return p.text + ' = ' + p.meaning; }).join(', '), s.why);
      });
    }
  },
  {
    date: '2026-11-30', id: 'fairtest', name: 'Fair test',
    what: 'You build two experiments. For every factor you pick its setting in Test 1 and Test 2, to find out whether one thing really matters.',
    graded: 'On the phone: right only when the tested factor differs and everything else is the same. A wrong row says why.',
    subjects: 'Science and psychology',
    sample: {
      chip: 'Fair test', lesson: 'Plants', diff: 'Medium',
      stem: 'Does the amount of light change how tall a bean plant grows?',
      hint: 'If two things changed at once, how would you know which one did it?',
      why: 'Only the light differs, so a difference in height can only come from the light.',
      test: 0, measure: 'plant height after two weeks',
      variables: [
        { name: 'Light each day', a: '4 hours', b: '12 hours' },
        { name: 'Water each day', a: '50 mL', b: '100 mL' },
        { name: 'Soil', a: 'sand', b: 'potting soil' }
      ]
    },
    draw: function (card, s, t) {
      var esc = t.esc, pick = [s.variables.map(function () { return null; }), s.variables.map(function () { return null; })];
      var css = '<style>.fx-g{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:center;margin-bottom:8px}' +
        '.fx-g .h{font-size:.76rem;font-weight:700;color:var(--muted);text-align:center}.fx-n{font-weight:700;font-size:.9rem;line-height:1.3}' +
        '.fx-n small{display:block;font-weight:500;color:var(--muted);font-size:.74rem}.fx-g .tile{min-height:52px;width:100%;border-style:dashed}' +
        '.fx-g .tile.on{border-style:solid;border-color:var(--blue);background:var(--blue-tint)}.fx-g .tile.two{background:var(--raised);border-color:var(--muted)}' +
        '.fx-g .tile.right{border-style:solid;border-color:var(--right-line);background:var(--right-tint)}.fx-g .tile.wrong{border-style:solid;border-color:var(--wrong-line);background:var(--wrong-tint);text-decoration:none}' +
        '.fx-w{grid-column:1/-1;margin:0;font-size:.82rem;color:var(--wrong)}.fx-w:empty{display:none}</style>';
      card.body.innerHTML = css + '<p class="sub">Set up two tests that would answer this. Tap a box to switch between its two settings.</p>' +
        '<div class="fx-g"><span></span><span class="h">Test 1</span><span class="h">Test 2</span></div>' +
        s.variables.map(function (v, r) {
          var cell = function (k) { return '<button type="button" class="tile" data-s="' + k + '" data-r="' + r + '" aria-label="' + esc('Test ' + (k + 1) + ', ' + v.name + ': not chosen') + '">Tap</button>'; };
          return '<div class="fx-g"><span class="fx-n">' + esc(v.name) + '<small>' + esc(v.a) + ' or ' + esc(v.b) + '</small></span>' + cell(0) + cell(1) + '<p class="fx-w"></p></div>';
        }).join('') + '<p class="sub" style="margin-top:10px">In both tests you measure <b>' + esc(s.measure) + '</b>.</p>';
      var cells = t.$all('button.tile', card.body);
      cells.forEach(function (b) {
        b.addEventListener('click', function () {
          var k = +b.getAttribute('data-s'), r = +b.getAttribute('data-r'), v = s.variables[r];
          pick[k][r] = pick[k][r] === 0 ? 1 : 0;
          b.textContent = pick[k][r] ? v.b : v.a;
          b.className = 'tile on' + (pick[k][r] ? ' two' : '');
          b.setAttribute('aria-label', 'Test ' + (k + 1) + ', ' + v.name + ': ' + b.textContent);
          card.ready(pick[0].concat(pick[1]).indexOf(null) === -1);
        });
      });
      card.needsCheck(function () {
        var ok = true, testDiffers = pick[0][s.test] !== pick[1][s.test];
        var notes = t.$all('.fx-w', card.body);
        s.variables.forEach(function (v, r) {
          var differs = pick[0][r] !== pick[1][r], good = r === s.test ? differs : !differs;
          if (!good) {
            ok = false;
            notes[r].textContent = r === s.test ? 'This is the same in both tests, so they can’t show what it does.'
              : testDiffers ? 'This also differs. You couldn’t tell which one made the difference.'
              : 'This differs, so a change in the results could come from this instead.';
          }
          cells.forEach(function (b) { if (+b.getAttribute('data-r') === r) b.className = 'tile ' + (good ? 'right' : 'wrong'); });
        });
        card.grade(ok, 'only ' + s.variables[s.test].name.toLowerCase() + ' differs', s.why);
      });
    }
  },
  {
    date: '2026-11-30', id: 'twocases', name: 'Compare two cases',
    what: 'You read two short stories about the same idea, then mark each statement as true of A, of B or of both. After you check, the card says what the two share.',
    graded: 'On the phone: each statement has one right choice, and all of them must be right.',
    subjects: 'Science, psychology, economics and geography',
    sample: {
      chip: 'Compare two cases', lesson: 'Learning', diff: 'Medium', stem: 'Compare these two cases.',
      hint: 'Look at what happens to the behaviour afterwards in each one.',
      why: 'Both are reinforcement: the behaviour becomes more likely.',
      a: { title: 'The chores', text: 'Maya does the dishes and gets extra screen time, so she does them more often.' },
      b: { title: 'The seat belt', text: 'A car beeps until you buckle up. The beeping stops, so you buckle sooner next time.' },
      features: [
        { text: 'A behaviour happens more often afterwards', where: 'both' },
        { text: 'Something pleasant is added', where: 'a' },
        { text: 'Something unpleasant is taken away', where: 'b' },
        { text: 'What follows the behaviour changes it', where: 'both' }
      ],
      principle: 'Reinforcement makes a behaviour more likely, whether something good arrives or something bad stops.'
    },
    draw: function (card, s, t) {
      var esc = t.esc, pick = s.features.map(function () { return null; });
      var css = '<style>.tc-r{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin-bottom:12px}' +
        '.tc-r>span:first-child{flex:1 1 200px;font-weight:600;font-size:.93rem}.tc-s{display:flex;gap:6px}.tc-s .tile{min-width:56px}' +
        '.tc-s .tile.right{border-color:var(--right-line);background:var(--right-tint);color:inherit}.tc-s .tile.wrong{border-color:var(--wrong-line);background:var(--wrong-tint);color:inherit}</style>';
      var one = function (c, l) { return '<div class="panel"><span class="src">Case ' + l + ': ' + esc(c.title) + '</span><p>' + esc(c.text) + '</p></div>'; };
      card.body.innerHTML = css + one(s.a, 'A') + one(s.b, 'B') + '<p class="sub" style="margin-top:0">Which case is each statement true of?</p>' +
        s.features.map(function (f, i) {
          return '<div class="tc-r"><span>' + esc(f.text) + '</span><span class="tc-s" role="group" aria-label="' + esc(f.text) + '">' +
            ['a', 'both', 'b'].map(function (w) {
              return '<button type="button" class="tile" data-i="' + i + '" data-w="' + w + '" aria-pressed="false">' + (w === 'both' ? 'Both' : w.toUpperCase()) + '</button>';
            }).join('') + '</span></div>';
        }).join('') + '<div class="slot-p"></div>';
      var btns = t.$all('.tc-s .tile', card.body);
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          var i = +b.getAttribute('data-i');
          pick[i] = b.getAttribute('data-w');
          btns.forEach(function (o) {
            if (+o.getAttribute('data-i') !== i) return;
            var on = o === b;
            o.classList.toggle('sel', on);
            o.setAttribute('aria-pressed', String(on));
          });
          card.ready(pick.indexOf(null) === -1);
        });
      });
      card.needsCheck(function () {
        var right = 0;
        s.features.forEach(function (f, i) { if (pick[i] === f.where) right++; });
        btns.forEach(function (b) {
          var i = +b.getAttribute('data-i'), w = b.getAttribute('data-w');
          b.classList.remove('sel');
          if (w === s.features[i].where) b.classList.add('right');
          else if (w === pick[i]) b.classList.add('wrong');
        });
        t.$('.slot-p', card.body).innerHTML = '<div class="panel"><span class="src">What the two cases share</span><p>' + esc(s.principle) + '</p></div>';
        card.grade(right === s.features.length, right === s.features.length ? '' : right + ' of ' + s.features.length + ' right; the green boxes are the answers', s.why);
      });
    }
  }
];
