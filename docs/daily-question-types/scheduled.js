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
