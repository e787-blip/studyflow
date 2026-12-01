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
