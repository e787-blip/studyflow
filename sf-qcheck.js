/* ── sf-qcheck.js — a second look at the practice questions ───────────────
   Dec 31. 25 real days were read by hand: about one question in four had
   something wrong a learner would meet - a blank two words fit, an "order"
   with no order, a made-up history source, a marked mistake in a right line.
   The code proves what it can first (sf-questions.js badKey); this asks the
   check model (api/generate job:'check') about the rest, then has only the
   bad ones written again. Data in, data out: app.html makes the calls.

   view() matters most. The model is told, per type, what the APP will count
   as right and what the learner cannot see. Without it the checker passed an
   ordering card whose stored order was jumbled, and called a trace table's
   hidden column a giveaway. */
(function (root) {
  function s(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function arr(v) { return Array.isArray(v) ? v : []; }
  var SKIP = /^(?:hint|difficulty|goal|id|aid|correctLetter|correctIndex|reasonIndex|blankCol|_.*)$/;

  function view(q, n) {
    var o = { n: n }, k;
    for (k in q) if (!SKIP.test(k)) o[k] = q[k];
    if (arr(q.options).length && q.options[q.correctIndex] !== undefined) o.marked = q.options[q.correctIndex];
    if (q.type === 'highlight') o.marked = arr(q.sentences)[q.correctIndex];
    if (q.type === 'twopart') o.markedReason = arr(q.reasons)[q.reasonIndex];
    if (q.type === 'sequence') { o.theAppsRightOrder = q.items; delete o.items; }
    if (q.type === 'sentence') { o.theAppsRightSentence = arr(q.words).join(' '); o.tilesTheLearnerIsGiven = arr(q.words).slice().sort(); delete o.words; if (q.translation) { o.shownAbove = q.translation; } delete o.translation; }
    if (q.type === 'recall') { o.acceptedAnswers = q.items; delete o.items; }
    if (q.type === 'errorspot') { o.steps = arr(q.steps).map(function (x) { return x && x.text; }); o.markedAsWrong = (arr(q.steps).filter(function (x) { return x && x.hasError; })[0] || {}).text; }
    if (q.type === 'tracetable') o.hiddenColumnTheLearnerFillsIn = arr(q.columns)[q.blankCol];
    if (q.type === 'dictation') { o.theLearnerHears = q.text; o.onScreen = s(q.text).replace(s(q.blank), '____'); o.marked = q.blank; delete o.text; delete o.blank; }
    if (q.type === 'fairtest') { o.marked = 'change only: ' + (arr(q.variables)[q.test] || {}).name + '; keep every other variable the same'; delete o.test; }
    /* "{1}" on the page is step 1's own answer */
    if (q.type === 'wordproblem') o.steps = arr(q.steps).map(function (x) { return { prompt: s(x && x.prompt).replace(/\{(\d+)\}/g, function (m, i) { var p = arr(q.steps)[i - 1]; return p ? s(p.answer) : m; }), marked: x && x.answer, unit: x && x.unit }; });
    if (q.type === 'conceptmap') {
      o.markedBlanks = arr(q.blanks).map(function (i) { return arr(q.nodes)[i]; });
      o.sentences = arr(q.links).map(function (l) { return s(arr(q.nodes)[l && l.from]) + ' -' + s(l && l.label) + '-> ' + s(arr(q.nodes)[l && l.to]); });
      delete o.nodes; delete o.links; delete o.blanks;
    }
    if (q.type === 'readingset') o.questions = arr(q.questions).map(function (x) { return { question: x && x.question, options: x && x.options, marked: arr(x && x.options)[x && x.correctIndex] }; });
    return o;
  }
  function source(c) {
    return 'SUBJECT: ' + s(c.subject) + '\n' + (c.topicOnly ? 'There are no notes, only this topic: ' : 'THE NOTES:\n') + String(c.notes || '') + '\n';
  }
  /* What the code has already worked out itself is not sent. */
  function proved(q) {
    var B = root.SFBites;
    return !!(q && q.type === 'bigequation' && B && B.solve && /\bsolve\b/i.test(s(q.question)) && B.solve(s(q.equation)) !== null);
  }
  function lookPrompt(c, list) {
    return 'You check practice questions before a learner sees them. You did not write them.\n\n' + source(c) +
      (c.lesson ? '\nWHAT THE LESSON SAID (it shows what was taught; it can be wrong):\n' + c.lesson + '\n' : '') +
      '\nTHE QUESTIONS. "marked", "theAppsRightOrder", "theAppsRightSentence", "acceptedAnswers" and "markedAsWrong" are what the app counts as RIGHT. The learner does not see those, or the explanation, before answering:\n' +
      JSON.stringify(list.map(function (x) { return view(x.q, x.n); })) +
      '\n\nWork each one out for yourself BEFORE you look at its marked answer: answer it, redo every sum, run any code, put any steps in order, build any sentence. Then compare. Judge facts by the notes and by what every textbook says, not by the lesson.\n' +
      'Report a question ONLY for one of these:\n' +
      '- "false": the question, its passage, its marked answer or its explanation says something untrue, or two parts of it contradict each other\n' +
      '- "key": what the app counts as right is wrong or jumbled, or a learner could give another answer that is just as right (a blank that two words fit, two right options, a list that leaves out a right one)\n' +
      '- "order": an ordering question whose steps have no single right order, or happen at the same time\n' +
      '- "outside": it cannot be answered from the notes or the lesson, or its answer rests on a fact neither says\n' +
      '- "invented": a made-up real-world source, event, date, law or quote is given as if it were real (made-up everyday people, prices and small stories are fine, and so is a source that says it is imagined)\n' +
      '- "given": the learner can read the answer in the question itself, or the blank is an everyday word that tests nothing about the topic\n' +
      'A sentence-building question gives the learner exactly those tiles to put in order, every tile used, so a sentence with other words is never a second answer; only another order of the SAME tiles is.\n' +
      'The app already accepts a synonym, a plural or a small spelling slip ("sugar" for "glucose"), so that is never a problem. Easy, hard, plain or clumsy is never a problem. Most questions have none.\n' +
      '\nTHIS CALL CHECKS QUESTIONS.\nOUTPUT ONLY JSON: {"work":["n: my own answer, in a few words"],"problems":[{"n":1,"kind":"key","why":"under 25 words"}]}';
  }
  var KINDS = { 'false': 1, key: 1, order: 1, outside: 1, invented: 1, given: 1 };
  function cut(w) { w = String(w || ''); var a = w.indexOf('{'), z = w.lastIndexOf('}'); if (!(a > -1 && z > a)) return null; try { return JSON.parse(w.slice(a, z + 1)); } catch (e) { return null; } }
  /* Anything that is not a clear report is "nothing found". */
  function readLook(raw, list) {
    var o = typeof raw === 'string' ? cut(raw) : raw, got = arr(o && o.problems), seen = {};
    if (!o && typeof raw === 'string') (raw.match(/\{\s*"n"\s*:\s*\d+\s*,\s*"kind"\s*:\s*"[a-z]+"\s*,\s*"why"\s*:\s*"(?:[^"\\]|\\.)*"\s*\}/g) || []).forEach(function (x) { try { got.push(JSON.parse(x)); } catch (e) { /* skip it */ } });
    return got.filter(function (p) {
      var n = p ? Number(p.n) : NaN;
      if (!KINDS[s(p && p.kind)] || seen[n] || !list.some(function (x) { return x.n === n; })) return false;
      return (seen[n] = true);
    }).map(function (p) { return { n: Number(p.n), kind: s(p.kind), why: s(p.why).slice(0, 220) }; });
  }
  function fixPrompt(c, list, problems) {
    var bad = list.filter(function (x) { return problems.some(function (p) { return p.n === x.n; }); });
    return 'You repair practice questions. Another teacher found a problem in each one.\n\n' + source(c) + (c.brief || '') +
      (c.lesson ? '\nWHAT THE LESSON SAID (it can be wrong; the notes win):\n' + c.lesson + '\n' : '') +
      '\nTHE QUESTIONS:\n' + JSON.stringify(bad.map(function (x) { var o = { n: x.n }, k; for (k in x.q) if (k.charAt(0) !== '_') o[k] = x.q[k]; return o; })) +
      '\n\nPROBLEMS:\n' + problems.map(function (p) { return '- question ' + p.n + ': ' + p.why; }).join('\n') +
      '\n\nWrite each of these questions again so the problem is gone. If it cannot be fixed, ask about another idea in the notes instead.\n' +
      '- Keep the same "n", the same "type" and exactly the same JSON fields. correctIndex counts from 0 and points at the right option.\n' +
      '- Exactly one right answer, and the notes say why. Every wrong option is clearly wrong but believable.\n' +
      '- A blank takes one word only, and the sentence rules out every other word the notes use.\n' +
      '- "items" of a sequence and "words" of a sentence are stored in the RIGHT order; the app shuffles them. Steps that happen together never go in a sequence: use steps where one must come first.\n' +
      '- No invented sources, dates, laws or quotes. A source you make up starts with "Imagine".\n' +
      '- A recall question asks the learner to NAME several things ("Name three..."), "items" holds every right one, and "need" is the number it asks for.\n' +
      '- Work the answer out again at the end. The explanation agrees with it, in one or two short sentences, and never names an option by letter or place.\n' +
      '- Do not mention the problem or say anything was changed.\n' +
      (list.some(function (x) { return x.n && asked(x.q); }) ? 'The other questions already ask these, so do not ask them again:\n' + list.filter(function (x) { return bad.indexOf(x) < 0; }).map(function (x) { return '- ' + asked(x.q); }).join('\n') + '\n' : '') +
      '\nTHIS CALL REPAIRS QUESTIONS.\nOUTPUT ONLY JSON: {"questions":[ ...the rewritten questions ]}';
  }
  function asked(q) { return s(q && (q.question || q.scenario)).slice(0, 110); }
  /* The repaired ones that can stand: a number we sent, the same type, a real
     change, and past the same validator every question goes through. */
  function readFix(raw, list, problems, o) {
    var got = typeof raw === 'string' ? cut(raw) : raw, out = {};
    if (!got && typeof raw === 'string' && o.parse) { try { got = o.parse(raw); } catch (e) { got = null; } }
    arr(got && got.questions).forEach(function (q) {
      var n = q ? Number(q.n) : NaN, was = list.filter(function (x) { return x.n === n; })[0];
      if (!was || out[n] || q.type !== was.q.type || !problems.some(function (p) { return p.n === n; })) return;
      delete q.n;
      if (!q.difficulty) q.difficulty = was.q.difficulty;
      if (JSON.stringify(view(q, n)) === JSON.stringify(view(was.q, n))) return;
      var ok = o.sanitize({ questions: [q] }).questions[0];
      if (ok && ok.type === was.q.type) out[n] = ok;
    });
    return out;
  }
  /* The day's list with the repairs in and what is still bad out. A day is
     never cut under 3: then the least harmful stay (never a wrong key). */
  function settle(questions, problems, fixed) {
    var bad = {}, left = questions.length;
    problems.forEach(function (p) { if (!fixed[p.n]) { bad[p.n] = p.kind; left--; } });
    problems.forEach(function (p) { if (left < 3 && bad[p.n] && /^(?:outside|given)$/.test(p.kind)) { delete bad[p.n]; left++; } });
    return questions.map(function (q, i) { return fixed[i + 1] || (bad[i + 1] ? null : q); }).filter(Boolean);
  }
  /* The whole of it. ask(prompt) -> Promise of the reply's text, or null.
     Resolves with the list to use, always: no reply means no change. */
  function run(c, questions, o) {
    var list = arr(questions).map(function (q, i) { return { q: q, n: i + 1 }; }).filter(function (x) { return !proved(x.q); });
    if (!list.length) return Promise.resolve({ questions: questions, found: [], fixed: {} });
    /* Two looks at once, put together: on the same days each found real
       faults the other missed, and a look costs a fraction of a cent. */
    var p = lookPrompt(c, list);
    return Promise.all([o.ask(p, 30000), o.ask(p, 30000)]).then(function (raws) {
      var found = readLook(raws[0], list), groups = [], i;
      readLook(raws[1], list).forEach(function (x) { if (!found.some(function (y) { return y.n === x.n; })) found.push(x); });
      found.sort(function (a, b) { return a.n - b.n; });
      if (!found.length) return { questions: questions, found: [], fixed: {} };
      for (i = 0; i < found.length; i += 3) groups.push(found.slice(i, i + 3));
      return Promise.all(groups.map(function (g) { return o.ask(fixPrompt(c, list, g), 40000); })).then(function (rs) {
        var fixed = {};
        rs.forEach(function (r, k) { var f = readFix(r, list, groups[k], o), n; for (n in f) fixed[n] = f[n]; });
        var again = Object.keys(fixed).map(function (n) { return { q: fixed[n], n: Number(n) }; }).filter(function (x) { return !proved(x.q); });
        /* A repair is new writing, so it is looked at too: one turned "name
           four" into "which one is...". One that fails is dropped, not tried
           again. */
        return (again.length ? Promise.resolve(o.ask(lookPrompt(c, again), 30000)) : Promise.resolve(null)).then(function (r2) {
          var gone = readLook(r2, again);
          gone.forEach(function (x) { delete fixed[x.n]; found.forEach(function (y) { if (y.n === x.n) { y.again = x.why; y.kind = 'key'; } }); });
          return { questions: settle(questions, found, fixed), found: found, fixed: fixed };
        });
      });
    }).catch(function () { return { questions: questions, found: [], fixed: {} }; });
  }

  var api = { view: view, lookPrompt: lookPrompt, readLook: readLook, fixPrompt: fixPrompt, readFix: readFix, settle: settle, run: run };
  root.SFQCheck = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
