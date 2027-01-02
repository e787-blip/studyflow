/* ── sf-questions.js — the question templates and their validators ──────
   Moved out of app.html byte for byte (Oct 2026), so the teacher's
   assignment builder (teacher-build.html) asks for questions in exactly the
   shapes the plan builder does and drops exactly the cards it would drop.
   app.html calls these through thin wrappers of the same names. Nothing in
   here touches the page: it is data in, data out.

   The two blocks below are verbatim copies of what app.html held, with their
   original indentation. Change them HERE; app.html no longer has a copy. */
(function () {
  /* ── QUESTION TYPE TEMPLATES ──────────────────────────────────────────────
     One JSON fragment per question type, so a subject's mix can be written as
     a list of type names instead of a hand-assembled 2000-character string.
     Every name here has a renderer in lesson.html; a name with no renderer is
     queued and then silently skipped, so do not invent one. */
  function qtpl(entry, d, i) {
    var bits = String(entry).split(':'), type = bits[0], variant = bits[1] || '';
    var tail = '"hint":"","explanation":"","difficulty":"' + d + '"}';
    /* Rotate the key so a subject's answers are not all option A / all True -
       the model anchors hard on a repeated correctIndex. */
    var idx = i % 4;
    if (type === 'mcq')       return '{"type":"mcq","question":"","options":["","","",""],"correctIndex":' + idx + ',' + tail;
    if (type === 'scenario')  return '{"type":"scenario","question":"","options":["","","",""],"correctIndex":' + idx + ',' + tail;
    if (type === 'truefalse') return '{"type":"truefalse","question":"","correct":"' + (i % 2 ? 'False' : 'True') + '",' + tail;
    if (type === 'fill')      return '{"type":"fill","question":"","answer":"",' + tail;
    /* write:claim is a historical ARGUMENT - a question that can be answered
       either way, a claim, evidence, and why the evidence proves it (De La
       Paz's argument-writing work). Without the mode a write card becomes the
       "teach it back" explanation. */
    if (type === 'write' && variant === 'claim')
      return '{"type":"write","mode":"claim","question":"","source":"","modelAnswer":"",' + tail;
    if (type === 'write')     return '{"type":"write","question":"","modelAnswer":"",' + tail;
    /* classify:change is continuity and change - one of Seixas's six
       historical thinking concepts that nothing here asked for. */
    if (type === 'classify' && variant === 'change')
      return '{"type":"classify","question":"What changed, and what stayed the same?","categoryA":"Changed","categoryB":"Stayed the same","itemsA":["","",""],"itemsB":["","",""],' + tail;
    if (type === 'classify')  return '{"type":"classify","question":"Sort:","categoryA":"","categoryB":"","itemsA":["","",""],"itemsB":["","",""],' + tail;
    /* A Parsons problem: reorder given lines of code into a working program.
       Same pre-to-post gains as writing the equivalent code, faster and at
       lower cognitive load - and StudyFlow already had the format, because a
       sequence question over lines of code IS one. The only thing missing was
       saying so. NOTE: no distractor lines. Distractors reduce learning
       efficiency for young novices, and this app's learners are school age. */
    if (type === 'sequence' && variant === 'parsons')
      return '{"type":"sequence","question":"Put these lines in the order that makes the program work:","items":["","","",""],' + tail;
    if (type === 'sequence')  return '{"type":"sequence","question":"Put these in the order they happen:","items":["","","",""],' + tail;
    if (type === 'sentence')  return '{"type":"sentence","question":"","words":["","",""],"translation":"",' + tail;
    if (type === 'passage')   return '{"type":"passage","questionType":"' + (variant || 'main-idea') + '","passage":"","question":"","options":["","","",""],"correctIndex":' + idx + ',' + tail;
    if (type === 'errorspot') return '{"type":"errorspot","question":"Find the mistake:","steps":[{"text":"","hasError":false},{"text":"","hasError":false},{"text":"","hasError":true},{"text":"","hasError":false}],"fix":"the wrong step, written right",' + tail;
    if (type === 'wordproblem') return '{"type":"wordproblem","scenario":"","question":"","steps":[{"prompt":"","answer":"","unit":"","hint":""},{"prompt":"Now use {1} to find...","answer":"","unit":""}],"answer":"",' + tail;
    /* The six research-backed formats. Shapes must match the renderers in
       lesson.html exactly - a field the renderer does not read is dead, and a
       field it needs but never receives is a blank card. */
    if (type === 'twopart')     return '{"type":"twopart"' + (variant === 'passage' ? ',"passage":""' : '') + ',"question":"","options":["","","",""],"correctIndex":' + idx + ',"reasonPrompt":"' + (variant === 'passage' ? 'Which line from the text best supports that answer?' : 'Why is that the case?') + '","reasons":["","","",""],"reasonIndex":' + ((i + 2) % 4) + ',' + tail;
    if (type === 'corroborate') return '{"type":"corroborate","sourceA":{"label":"Source A","text":""},"sourceB":{"label":"Source B","text":""},"question":"","options":["","","",""],"correctIndex":' + idx + ',' + tail;
    if (type === 'highlight')   return '{"type":"highlight","question":"","sentences":["","","",""],"correctIndex":' + idx + ',' + tail;
    if (type === 'tracetable')  return '{"type":"tracetable","question":"","setup":"","columns":["Step","Value"],"rows":[["1",""],["2",""],["3",""]],"blankCol":1,' + tail;
    if (type === 'matchpairs')  return '{"type":"matchpairs","question":"Match each item to its pair.","pairs":[{"left":"","right":""},{"left":"","right":""},{"left":"","right":""},{"left":"","right":""}],' + tail;
    if (type === 'estimate')    return '{"type":"estimate","question":"","answer":0,"tolerance":0,"unit":"",' + tail;
    /* Partial dictation: the learner HEARS text and types the one word in "blank". */
    if (type === 'dictation')   return '{"type":"dictation","question":"Listen and type the missing word.","text":"","blank":"","translation":"",' + tail;
    /* One passage, several questions against it - the shape reading
       comprehension is actually practised in. buildQueue expands this into a
       passage card followed by its questions. */
    if (type === 'labeldiagram') return '{"type":"labeldiagram","question":"Label each numbered part.","drawing":{"title":"","w":400,"h":260,"shapes":[]},"pins":[{"x":0,"y":0,"answer":""},{"x":0,"y":0,"answer":""},{"x":0,"y":0,"answer":""}],"options":["",""],' + tail;
    if (type === 'readingset')  return '{"type":"readingset","title":"","passage":"","questions":[{"question":"What is the main idea of the passage?","options":["","","",""],"correctIndex":' + idx + ',"questionType":"main-idea"},{"question":"","options":["","","",""],"correctIndex":' + ((i + 1) % 4) + ',"questionType":"inference"},{"question":"","options":["","","",""],"correctIndex":' + ((i + 2) % 4) + ',"questionType":"vocab-in-context"}],' + tail;
    /* The five formats of Oct 2026 - see docs/question-design.md §11 for the
       evidence behind each. */
    /* Cued free recall: type every item of a set from memory. "items" holds the
       accepted answers, alternatives split by " / ". */
    if (type === 'recall')      return '{"type":"recall","question":"","items":["","","",""],"need":4,' + tail;
    /* Explain from memory, then judge the answer idea by idea (the idea-unit
       standard of Rawson & Dunlosky). :code is Explain in Plain English. */
    if (type === 'selfcheck')   return '{"type":"selfcheck","question":""' + (variant === 'code' ? ',"code":""' : '') + ',"ideas":["","",""],"modelAnswer":"",' + tail;
    /* A partly finished concept map, filled in from memory (Karpicke et al.
       2014). Node 0 is the main idea and is never blanked. */
    if (type === 'conceptmap')  return '{"type":"conceptmap","question":"Complete the map.","nodes":["","","","",""],"links":[{"from":0,"to":1,"label":""},{"from":0,"to":2,"label":""},{"from":1,"to":3,"label":""},{"from":2,"to":4,"label":""}],"blanks":' + (i % 2 ? '[2,3]' : '[1,4]') + ',"extra":"",' + tail;
    /* A concept cartoon: three classmates, one right, two holding real
       misconceptions, each answered with a refutation. The right one rotates,
       as correctIndex does. */
    if (type === 'whosright') {
      var wr = i % 3, claims = [];
      for (var c = 0; c < 3; c++) claims.push('{"says":"","right":' + (c === wr) + ',"why":""}');
      return '{"type":"whosright","question":"","claims":[' + claims.join(',') + '],' + tail;
    }
    /* Read the chart: tap the data (Part A), then say what it means (Part B). */
    if (type === 'readchart')   return '{"type":"readchart","chart":{"kind":"' + (i % 2 ? 'line' : 'bar') + '","title":"","x":"","y":"","unit":"","data":"notes","points":[{"label":"","value":0},{"label":"","value":0},{"label":"","value":0},{"label":"","value":0},{"label":"","value":0}]},"find":"","findIndex":' + (i % 5) + ',"question":"","options":["","","",""],"correctIndex":' + idx + ',' + tail;
    /* Set up a fair test (control of variables). The model names the factors,
       their two settings and which one the question is about; the page grades
       the learner's two set-ups itself. docs/question-design.md §13. */
    if (type === 'fairtest')    return '{"type":"fairtest","question":"","variables":[{"name":"","setting":"","opposite":""},{"name":"","setting":"","opposite":""},{"name":"","setting":"","opposite":""}],"test":0,"measure":"",' + tail;
    /* Compare two cases: say which case each statement is true of, then the
       idea they share is shown. */
    if (type === 'twocases') {
      var tcw = i % 2 ? ['both', 'a', 'both', 'b'] : ['a', 'both', 'b', 'both'], tcf = [];
      for (var f = 0; f < tcw.length; f++) tcf.push('{"text":"","where":"' + tcw[f] + '"}');
      return '{"type":"twocases","question":"Compare these two cases.","caseA":{"title":"","text":""},"caseB":{"title":"","text":""},"features":[' + tcf.join(',') + '],"principle":"",' + tail;
    }
    /* What changes? One change to a small linked system; the learner says
       whether each linked quantity goes up, down or stays the same. The key
       is per row; "because" is shown only after the check. Dec 1. */
    if (type === 'ripple')      return '{"type":"ripple","question":"What happens next?","change":"","links":["","",""],"items":[{"name":"","effect":"","because":""},{"name":"","effect":"","because":""},{"name":"","effect":"","because":""}],' + tail;
    /* Break the word: split a key term into its parts, then give each part
       its meaning. "parts" joined must spell "word". Dec 1. */
    if (type === 'wordparts')   return '{"type":"wordparts","question":"Break the word into its parts.","word":"","parts":[{"text":"","meaning":""},{"text":"","meaning":""}],"decoys":["",""],"sentence":"",' + tail;
    /* Fill the grid: 2-4 things compared on 2-3 features. The app blanks
       about half the cells and the learner taps word chips into them. Dec 2. */
    if (type === 'grid')        return '{"type":"grid","question":"Fill in the grid.","rows":["",""],"cols":["","",""],"cells":[["","",""],["","",""]],"decoys":["",""],"takeaway":"",' + tail;
    /* Why this step? A worked example shown one step at a time; for each
       step the learner picks the reason it works from three. The two wrong
       reasons are flat fields, not a list: with a list inside the steps
       list, 2 of 5 real replies closed the brackets wrongly. Dec 2. */
    if (type === 'whystep')     return '{"type":"whystep","question":"Why does each step work?","problem":"","steps":[{"line":"","reason":"","wrong1":"","wrong2":""},{"line":"","reason":"","wrong1":"","wrong2":""},{"line":"","reason":"","wrong1":"","wrong2":""}],' + tail;
    return '';
  }

  /* No model-drawn labelling card (Oct 2026, the owner's call). Its slot
     becomes the closest card that needs no drawing: name the parts from
     memory (recall), or a fill-in when the day already has a recall. The
     schema and the tally both go through this, so they still agree. */
  function noDrawn(types) {
    var out = [], hasRecall = false, i;
    for (i = 0; i < types.length; i++) if (String(types[i]).split(':')[0] === 'recall') hasRecall = true;
    for (i = 0; i < types.length; i++) {
      if (String(types[i]).split(':')[0] === 'labeldiagram') { out.push(hasRecall ? 'fill' : 'recall'); hasRecall = true; }
      else out.push(types[i]);
    }
    return out;
  }

  function buildQuestionSchema(types, d) {
    types = noDrawn(types || []);
    var out = [], i, frag;
    for (i = 0; i < types.length; i++) {
      frag = qtpl(types[i], d, i);
      if (frag) out.push(frag);
    }
    return out.join(',');
  }

  var QTYPE_NAME = { mcq:'MCQ', truefalse:'True/False', fill:'Fill', write:'Write',
                     classify:'Classify', sequence:'Sequence', sentence:'Sentence builder',
                     passage:'Passage', errorspot:'Errorspot', scenario:'Scenario',
                     wordproblem:'Wordproblem', twopart:'Two-part', corroborate:'Corroborate',
                     highlight:'Find-the-evidence', tracetable:'Trace table',
                     matchpairs:'Match pairs', estimate:'Estimate', dictation:'Listen and type',
                     readingset:'Reading set (passage + 3 questions)',
                     labeldiagram:'Label the diagram',
                     recall:'Name them all', selfcheck:'Explain and check yourself',
                     conceptmap:'Concept map', whosright:'Who\'s right', readchart:'Read the chart',
                     fairtest:'Fair test', twocases:'Compare two cases',
                     ripple:'What changes', wordparts:'Break the word',
                     grid:'Fill the grid', whystep:'Why this step' };

  /* The quota line the model reads is counted from the same list the schema is
     built from, so the two can no longer drift apart. They were two hand-kept
     strings before, and a tally that disagrees with the schema is read by the
     model as permission to improvise. */
  function tallyFor(types) {
    types = noDrawn(types || []);
    var order = [], counts = {}, i, base;
    for (i = 0; i < types.length; i++) {
      base = String(types[i]).split(':')[0];
      if (!counts[base]) { counts[base] = 0; order.push(base); }
      counts[base]++;
    }
    var parts = [];
    for (i = 0; i < order.length; i++) {
      parts.push(counts[order[i]] + ' ' + (QTYPE_NAME[order[i]] || order[i]));
    }
    return parts.join(', ');
  }

    /* ── VALIDATORS FOR THE FIVE FORMATS OF OCT 2026 ─────────────────────
       Each returns false to drop the question. Strings are flattened, tags
       stripped and capped here; lesson.html escapes them again when it
       draws them, because a plan can be loaded that never came through here. */
    function scText(v, n) {
      return String(v == null ? '' : v).replace(/<[^>]*>/g, ' ').replace(/[<>]/g, ' ')
        .replace(/\s+/g, ' ').trim().slice(0, n || 200);
    }
    /* Cut at a WORD, never inside one: "Colonists had no vote in Parliam" is
       what a plain slice made of a perfectly good node. A single word longer
       than the cap is the only thing still cut. */
    function scCut(v, n) {
      var t = scText(v, 400);
      if (t.length <= n) return t;
      var c = t.slice(0, n + 1), k = c.lastIndexOf(' ');
      return k > n * 0.5 ? c.slice(0, k).replace(/[,;:\-–]+$/, '') : t.slice(0, n);
    }
    /* Lowercase words with single spaces round them, for "is X printed in Y". */
    function scWords(v) {
      return ' ' + String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim() + ' ';
    }

    /* RECALL - a set typed from memory. An item the question already prints is
       read, not recalled, so it is dropped (and the card, if too few are
       left). "Name three causes..." sets how many count, whatever "need" said:
       the learner reads the stem, not the JSON. */
    function sanitizeRecall(q, qText) {
      if (!qText || /\bwhich one\b/i.test(qText)) return false;   // one answer wanted: not a recall
      var stem = scWords(qText), seen = {}, items = [];
      (Array.isArray(q.items) ? q.items : []).forEach(function (it) {
        var v = scText(it && typeof it === 'object' ? (it.answer || it.text || '') : it, 80);
        var alts = v.split('/').map(function (a) { return a.trim(); }).filter(Boolean);
        if (!alts.length) return;
        var key = alts[0].toLowerCase();
        if (seen[key]) return;
        var given = alts.some(function (a) {
          var k = scWords(a);
          return k.length >= 5 && stem.indexOf(k) !== -1;
        });
        if (given) return;
        seen[key] = 1;
        items.push(alts.join(' / '));
      });
      if (items.length < 2) return false;
      q.items = items.slice(0, 8);
      var NUMW = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
      var said = /\b(two|three|four|five|six|seven|eight)\b/.exec(qText.toLowerCase());
      var need = said ? NUMW[said[1]] : parseInt(q.need, 10);
      if (!isFinite(need) || need < 2) need = q.items.length;
      if (need > q.items.length) return false;   // "name five" with three answers in the key
      q.need = Math.min(need, said ? 8 : 6);
      q.question = scText(q.question, 220);
      return true;
    }

    /* SELFCHECK - explain from memory, then judge the answer idea by idea.
       Needs 2-4 separate ideas; the model answer defaults to them joined. A
       code snippet keeps its line breaks (they are escaped line by line when
       drawn - esc() in lesson.html flattens newlines). */
    function sanitizeSelfCheck(q, qText) {
      if (!qText || qText.length < 8) return false;
      var seen = {}, ideas = [];
      (Array.isArray(q.ideas) ? q.ideas : []).forEach(function (it) {
        var v = scText(it && typeof it === 'object' ? (it.idea || it.text || '') : it, 90);
        var k = v.toLowerCase();
        if (v.length < 3 || seen[k]) return;
        seen[k] = 1;
        ideas.push(v);
      });
      if (ideas.length < 2) return false;
      q.ideas = ideas.slice(0, 4);
      q.modelAnswer = scText(q.modelAnswer, 420) || (q.ideas.join('; ') + '.');
      var code = String(q.code == null ? '' : q.code).replace(/\r\n?/g, '\n').replace(/\t/g, '  ');
      q.code = code.split('\n').slice(0, 14).map(function (l) { return l.slice(0, 80).replace(/\s+$/, ''); })
        .join('\n').replace(/^\n+|\n+$/g, '');
      q.question = scText(q.question, 260);
      return true;
    }

    /* CONCEPTMAP - 4-7 nodes, labelled links, 2-3 blanks. Refused when the map
       cannot be graded honestly:
         - not connected (a node floating alone has nothing to recall it by);
         - node 0, the hub, blanked or missing;
         - a blank with no visible neighbour (it is a guess, not a recall);
         - two blanks with the same propositions ("Photosynthesis -makes-> ?"
           twice): whichever way round the learner puts them, one is wrong;
         - a blank's own words printed elsewhere on the map. */
    function sanitizeConceptMap(q) {
      var nodes = [], idx = {}, seen = {};
      (Array.isArray(q.nodes) ? q.nodes : []).forEach(function (n, i) {
        var v = scCut(n && typeof n === 'object' ? (n.label || n.name || '') : n, 46);
        var k = v.toLowerCase();
        if (!v || seen[k]) return;
        seen[k] = 1; idx[i] = nodes.length; nodes.push(v);
      });
      if (nodes.length < 4 || nodes.length > 7 || idx[0] !== 0) return false;
      var links = [], pairs = {};
      (Array.isArray(q.links) ? q.links : []).forEach(function (l) {
        if (!l) return;
        var a = idx[parseInt(l.from, 10)], b = idx[parseInt(l.to, 10)];
        var lab = scCut(l.label, 30);
        if (a === undefined || b === undefined || a === b || !lab || lab.split(' ').length > 5) return;
        var pk = Math.min(a, b) + '-' + Math.max(a, b);
        if (pairs[pk]) return;
        pairs[pk] = 1;
        links.push({ from: a, to: b, label: lab });
      });
      if (links.length > 9) return false;
      var adj = nodes.map(function () { return []; });
      links.forEach(function (l) { adj[l.from].push(l.to); adj[l.to].push(l.from); });
      var reach = { 0: 1 }, stack = [0], n = 1;
      while (stack.length) {
        var x = stack.pop();
        for (var y = 0; y < adj[x].length; y++) if (!reach[adj[x][y]]) { reach[adj[x][y]] = 1; n++; stack.push(adj[x][y]); }
      }
      if (n !== nodes.length) return false;
      var blanks = [];
      (Array.isArray(q.blanks) ? q.blanks : []).forEach(function (b) {
        var j = idx[parseInt(b, 10)];
        if (j === undefined || j === 0 || blanks.indexOf(j) !== -1) return;
        blanks.push(j);
      });
      blanks = blanks.slice(0, 3);
      if (blanks.length < 2) return false;
      function isBlank(i) { return blanks.indexOf(i) !== -1; }
      if (!blanks.every(function (b) { return adj[b].some(function (y) { return !isBlank(y); }); })) return false;
      function sig(b) {
        return links.filter(function (l) { return l.from === b || l.to === b; }).map(function (l) {
          var other = l.from === b ? l.to : l.from;
          return (l.from === b ? '>' : '<') + l.label.toLowerCase() + '|' + (isBlank(other) ? '?' : nodes[other].toLowerCase());
        }).sort().join(';');
      }
      var sigs = {};
      for (var s = 0; s < blanks.length; s++) {
        var g = sig(blanks[s]);
        if (sigs[g]) return false;
        sigs[g] = 1;
      }
      var shown = [q.question];
      nodes.forEach(function (nm, i) { if (!isBlank(i)) shown.push(nm); });
      links.forEach(function (l) { shown.push(l.label); });
      var shownW = scWords(shown.join(' '));
      if (blanks.some(function (b) { var k = scWords(nodes[b]); return k.length >= 5 && shownW.indexOf(k) !== -1; })) return false;
      var extra = scText(Array.isArray(q.extra) ? q.extra[0] : q.extra, 32);
      if (extra && seen[extra.toLowerCase()]) extra = '';
      q.nodes = nodes;
      q.links = links;
      q.blanks = blanks.sort(function (a, b) { return a - b; });
      q.extra = extra;
      q.question = scText(q.question, 160) || 'Complete the map.';
      return true;
    }

    /* FAIRTEST - 3 or 4 factors with two different settings each, and the one
       the question asks about. The answer key is the structure itself, so the
       one thing that can be wrong is WHICH factor is under test: when the
       question names a different factor and not that one, it is re-pointed. */
    function sanitizeFairTest(q, qText) {
      if (!qText || qText.length < 12) return false;
      /* The card asks the learner to test one factor. "Which other factor...?"
         is a different question over the same boxes. */
      if (/\b(which|why)\b/i.test(qText)) return false;
      var raw = Array.isArray(q.variables) ? q.variables : [];
      var test = parseInt(q.test, 10), seen = {}, vars = [], at = -1;
      raw.forEach(function (v, i) {
        if (!v) return;
        /* The model is asked for "setting" and "opposite": asked for "a" and
           "b" it filled a factor it meant to keep the same with one value
           twice, and the card was lost (4 of 5 real replies). */
        var two = v.setting !== undefined ? [v.setting, v.opposite] : (Array.isArray(v.choices) ? v.choices : [v.a, v.b]);
        /* A bracketed aside makes a box nobody can read: "20°C (room temperature)". */
        var bare = function (x) { return String(x == null ? '' : x).replace(/\s*\([^()]*\)/g, ''); };
        var name = scText(v.name, 40), a = scCut(bare(two[0]), 32), b = scCut(bare(two[1]), 32);
        var k = name.toLowerCase();
        /* "Same book" / "Different books" is the answer written as a setting:
           choosing it twice would read as two different things. */
        if (/\b(same|different)\b/i.test(a + ' ' + b)) return;
        /* A factor the model meant to hold still often arrives with one value
           twice, whatever it is told. For a factor NOT under test the second
           choice is then simply not that value; for the tested one there is
           nothing to compare, and it is dropped. */
        if (a && a.toLowerCase() === b.toLowerCase() && i !== test) b = 'Not ' + (/^[A-Z][a-z]/.test(a) ? a.charAt(0).toLowerCase() + a.slice(1) : a);
        if (!name || !a || !b || a.toLowerCase() === b.toLowerCase() || seen[k]) return;
        seen[k] = 1;
        if (i === test) at = vars.length;
        vars.push({ name: name, a: a, b: b });
      });
      if (vars.length > 4) {
        if (at > 3) { vars[3] = vars[at]; at = 3; }
        vars = vars.slice(0, 4);
      }
      if (vars.length < 3 || at < 0) return false;
      var measure = scText(q.measure, 90);
      if (!measure) return false;
      /* The thing measured is the outcome. It cannot also be set up. */
      var m = scWords(measure);
      if (vars.some(function (v) { return scWords(v.name) === m; })) return false;
      var said = lintStemWords(qText);
      var named = vars.map(function (v) {
        return lintStemWords(v.name).some(function (w) { return said.indexOf(w) !== -1; });
      });
      if (!named[at] && named.filter(Boolean).length === 1) at = named.indexOf(true);
      q.variables = vars;
      q.test = at;
      q.measure = measure;
      q.question = scText(q.question, 220);
      return true;
    }
    /* The words of a factor or a question that can identify it: long enough
       to mean something, cut to a stem so "lighting" meets "light". Words
       every factor shares ("amount", "each day") identify nothing. */
    function lintStemWords(s) {
      var STOP = { amount: 1, number: 1, each: 1, size: 1, type: 1, kind: 1, time: 1, level: 1, daily: 1, does: 1, change: 1, affect: 1, with: 1, from: 1, they: 1, what: 1, much: 1, many: 1 };
      return String(s || '').toLowerCase().split(/[^a-zà-ÿ0-9]+/).filter(function (w) {
        return w.length >= 3 && !STOP[w];
      }).map(function (w) { return w.slice(0, 5); });
    }

    /* TWOCASES - two short cases and 3-5 statements, each true of A, of B or
       of both. It needs something shared (that is what the comparison is for)
       and something that differs, and the principle it ends on. */
    function sanitizeTwoCases(q) {
      function one(c, fallback) {
        c = c || {};
        var text = scText(typeof c === 'string' ? c : c.text, 340);
        if (text.length < 20) return null;
        return { title: scText(c.title, 40) || fallback, text: text };
      }
      var a = one(q.caseA, 'Case A'), b = one(q.caseB, 'Case B');
      if (!a || !b || a.text.toLowerCase() === b.text.toLowerCase()) return false;
      var seen = {}, feats = [];
      (Array.isArray(q.features) ? q.features : []).forEach(function (f) {
        if (!f) return;
        var text = scText(f.text, 120), k = text.toLowerCase();
        var w = String(f.where || '').toLowerCase().replace(/\b(only|case)\b/g, '').replace(/[^a-z]/g, '');
        if (w === 'ab' || w === 'aandb' || w === 'bothaandb') w = 'both';
        if (!text || seen[k] || (w !== 'a' && w !== 'b' && w !== 'both')) return;
        seen[k] = 1;
        feats.push({ text: text, where: w });
      });
      if (feats.length > 5) feats = feats.slice(0, 5);
      var both = feats.filter(function (f) { return f.where === 'both'; }).length;
      if (feats.length < 3 || !both || both === feats.length) return false;
      var principle = scText(q.principle, 240);
      if (principle.length < 15) return false;
      q.caseA = a; q.caseB = b; q.features = feats; q.principle = principle;
      q.question = scText(q.question, 180) || 'Compare these two cases.';
      return true;
    }

    /* RIPPLE - one change, 2-4 linked quantities, each up / down / same.
       The model's words for a direction are read ("rises", "no change");
       a row with no clear direction is dropped, and a card left with fewer
       than 2 rows, or where nothing moves at all, is refused. The changed
       thing itself is never a row: its direction is in the question. */
    function rippleWay(v) {
      var s = String(v == null ? '' : v).toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
      if (/^(up|increases?|rises?|goes up|more|higher|grows?)$/.test(s)) return 'up';
      if (/^(down|decreases?|falls?|drops?|goes down|less|fewer|lower|shrinks?)$/.test(s)) return 'down';
      if (/^(same|stays the same|no change|unchanged|stays|constant)$/.test(s)) return 'same';
      return '';
    }
    function sanitizeRipple(q) {
      var change = scText(q.change, 200);
      if (change.length < 8) return false;
      var links = (Array.isArray(q.links) ? q.links : []).map(function (l) { return scText(l, 140); })
        .filter(function (l) { return l.length >= 6; }).slice(0, 5);
      if (!links.length) return false;
      var seen = {}, items = [], cw = scWords(change);
      /* A row the links never mention cannot be worked out from the card
         (a real reply asked about sea level with no word on ice in its
         links): it is dropped. Stems of 4+ letters, cut to 5. */
      var VAGUE = { amoun: 1, numbe: 1, level: 1, total: 1, popul: 1, size: 1, more: 1, less: 1, fewer: 1, there: 1, their: 1, with: 1, that: 1, from: 1 };
      var stems = function (t) {
        return String(t).toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; })
          .map(function (w) { return w.slice(0, 5); }).filter(function (w) { return !VAGUE[w]; });
      };
      var known = stems(links.join(' ') + ' ' + change);
      (Array.isArray(q.items) ? q.items : []).forEach(function (it) {
        if (!it) return;
        var name = scText(it.name, 40), k = name.toLowerCase(), way = rippleWay(it.effect);
        var because = scText(it.because, 140);
        if (!name || !way || seen[k] || scWords(name) === cw) return;
        if (!stems(name).some(function (w) { return known.indexOf(w) !== -1; })) return;
        seen[k] = 1;
        items.push({ name: name, effect: way, because: because });
      });
      if (items.length > 4) items = items.slice(0, 4);
      /* Every row the same way is a card a guess can pass (all "up" was the
         first real reply), and it does not test the knock-on effect at all. */
      var ways = {};
      items.forEach(function (it) { ways[it.effect] = 1; });
      if (items.length < 2 || Object.keys(ways).length < 2) return false;
      q.change = change; q.links = links; q.items = items;
      q.question = scText(q.question, 160) || 'What happens next?';
      return true;
    }

    /* WORDPARTS - a key term and the 2-4 parts it is built from. The parts
       must spell the word exactly (hyphens and spaces dropped), or the cut
       positions the card grades against would be wrong. Meanings are short
       and different from each other; decoys are other meanings, never one
       of the real ones. */
    function sanitizeWordParts(q) {
      var word = String(q.word == null ? '' : q.word).trim();
      if (!/^[A-Za-z]{5,22}$/.test(word)) return false;
      var lw = word.toLowerCase(), parts = [], seenM = {}, ok = true;
      (Array.isArray(q.parts) ? q.parts : []).forEach(function (p) {
        if (!p) { ok = false; return; }
        var text = String(p.text == null ? '' : p.text).replace(/[^A-Za-z]/g, '');
        var meaning = scCut(String(p.meaning == null ? '' : p.meaning).replace(/["“”]/g, ''), 32);
        var mk = meaning.toLowerCase();
        if (text.length < 2 || !meaning || seenM[mk]) { ok = false; return; }
        /* "ters", "s", "es": an ending left over from a plural is not a part
           a dictionary gives (neuro + transmit + ters was a real reply). */
        if (/^(s|es|ers|ters|ings?)$/i.test(text)) { ok = false; return; }
        /* A meaning that is the part itself teaches nothing: "photo" = "photo". */
        if (mk.replace(/[^a-z]/g, '') === text.toLowerCase()) { ok = false; return; }
        seenM[mk] = 1;
        parts.push({ text: text.toLowerCase(), meaning: meaning });
      });
      if (!ok || parts.length < 2 || parts.length > 4) return false;
      if (parts.map(function (p) { return p.text; }).join('') !== lw) return false;
      var decoys = [];
      (Array.isArray(q.decoys) ? q.decoys : []).forEach(function (d) {
        /* "trans means to put on" is a meaning with its root in front: keep the meaning. */
        var t = scCut(String(d == null ? '' : d).replace(/["“”]/g, '').replace(/^\s*[a-z-]+\s+means\s+/i, ''), 32), k = t.toLowerCase();
        if (t && !seenM[k]) { seenM[k] = 1; decoys.push(t); }
      });
      decoys = decoys.slice(0, 6 - parts.length);
      if (!decoys.length) return false;
      q.word = lw; q.parts = parts; q.decoys = decoys;
      q.sentence = scText(q.sentence, 200);
      q.question = scText(q.question, 160) || 'Break the word into its parts.';
      return true;
    }

    /* GRID - 2-4 rows, 2-3 columns, every cell a short answer. A column
       where every row says the same thing teaches no difference and is
       dropped; a card whose cells are all the same is refused. Decoys are
       never a real cell (else two chips would fit one blank). Cells are
       capped so a 3-column grid still fits a 320px phone. */
    function sanitizeGrid(q) {
      var rows = (Array.isArray(q.rows) ? q.rows : []).map(function (r) { return scText(r, 28); });
      var cols = (Array.isArray(q.cols) ? q.cols : []).map(function (c) { return scText(c, 28); });
      var cells = Array.isArray(q.cells) ? q.cells : [];
      if (rows.length < 2 || rows.length > 4 || cols.length < 2 || cells.length !== rows.length) return false;
      var seenR = {}, bad = false;
      rows.forEach(function (r) { var k = r.toLowerCase(); if (!r || seenR[k]) bad = true; seenR[k] = 1; });
      if (bad || cols.some(function (c) { return !c; })) return false;
      var long = {};
      var grid = cells.map(function (row) {
        if (!Array.isArray(row) || row.length !== cols.length) { bad = true; return []; }
        return row.map(function (c, k) {
          var raw = String(c == null ? '' : c).trim();
          if (!raw) bad = true;
          /* A cell too long for a phone column costs its COLUMN, not the
             card: real history grids wrote one long "Result" column. */
          if (raw.length > 36) long[k] = 1;
          return scText(raw, 36);
        });
      });
      if (bad) return false;
      var keep = [];
      cols.forEach(function (c, k) {
        var vals = {};
        grid.forEach(function (row) { vals[row[k].toLowerCase()] = 1; });
        if (!long[k] && Object.keys(vals).length > 1) keep.push(k);
      });
      keep = keep.slice(0, 3);
      if (keep.length < 2) return false;
      q.cols = keep.map(function (k) { return cols[k]; });
      q.cells = grid.map(function (row) { return keep.map(function (k) { return row[k]; }); });
      q.rows = rows;
      var all = {};
      q.cells.forEach(function (row) { row.forEach(function (c) { all[c.toLowerCase()] = 1; }); });
      var decoys = [];
      (Array.isArray(q.decoys) ? q.decoys : []).forEach(function (d) {
        var t = scText(d, 30), k = t.toLowerCase();
        if (t && !all[k]) { all[k] = 1; decoys.push(t); }
      });
      decoys = decoys.slice(0, 2);
      if (!decoys.length) return false;
      q.decoys = decoys;
      q.takeaway = scText(q.takeaway, 200);
      q.question = scText(q.question, 160) || 'Fill in the grid.';
      return true;
    }

    /* WHYSTEP - a worked example (never school maths: invariant 1) of 2-4
       steps, each with its right reason and two wrong ones. A wrong reason
       that is the right one again, or a step with fewer than two wrong
       reasons, is refused: a guess could pass it or the key is ambiguous. */
    function sanitizeWhyStep(q) {
      var problem = scText(q.problem, 260);
      if (problem.length < 12) return false;
      var steps = [], ok = true, longer = false, giveaway = 0;
      (Array.isArray(q.steps) ? q.steps : []).forEach(function (st) {
        if (!st) { ok = false; return; }
        /* Never cut the working mid-word: a line too long to show whole
           refuses the step (a real reply wrote a 150-character line). */
        if (String(st.line == null ? '' : st.line).trim().length > 120) { ok = false; return; }
        var line = scText(st.line, 120), reason = scText(st.reason, 140);
        var seen = {}; seen[scWords(reason)] = 1;
        var wl = Array.isArray(st.wrong) ? st.wrong : [st.wrong1, st.wrong2];
        var wrong = wl.map(function (w) { return scText(w, 140); }).filter(function (w) {
          var k = scWords(w);
          if (w.length < 3 || seen[k]) return false;
          seen[k] = 1; return true;
        }).slice(0, 2);
        if (line.length < 3 || reason.length < 6 || wrong.length < 2) { ok = false; return; }
        var longest = Math.max(wrong[0].length, wrong[1].length);
        if (reason.length > 24 && reason.length > longest * 1.6) longer = true;
        if (reason.length > longest * 1.25) giveaway++;
        steps.push({ line: line, reason: reason, wrong: wrong });
      });
      if (!ok || steps.length < 2 || steps.length > 4) return false;
      /* "Pick the longest" must not pass the card: the first real replies
         made the right reason the longest of three on most steps. More than
         half the steps like that and the card is refused. */
      if (giveaway * 2 > steps.length) return false;
      if (longer) (q._lint = q._lint || []).indexOf('answer-longest') === -1 && q._lint.push('answer-longest');
      q.problem = problem; q.steps = steps;
      q.question = scText(q.question, 160) || 'Why does each step work?';
      return true;
    }

    /* WHOSRIGHT - two to four classmates, exactly one right. A name the model
       wrote anyway ("Maya: ...") is stripped; the app gives the names. */
    function sanitizeWhosRight(q, qText) {
      if (!qText) return false;
      var seen = {}, claims = [];
      (Array.isArray(q.claims) ? q.claims : []).forEach(function (c) {
        if (!c) return;
        var says = scText(typeof c === 'string' ? c : (c.says || c.claim || c.text), 220)
          .replace(/^[A-Z][a-z]{1,12}(\s+(says|thinks|said))?\s*:\s*/, '')
          .replace(/^["“]+|["”]+$/g, '');
        var k = says.toLowerCase();
        if (says.length < 8 || seen[k]) return;
        seen[k] = 1;
        claims.push({ says: says, right: c.right === true || c.right === 'true', why: scText(c.why, 280) });
      });
      if (claims.filter(function (c) { return c.right; }).length !== 1 || claims.length < 2) return false;
      if (claims.length > 4) {
        var keep = claims.filter(function (c) { return c.right; }).concat(claims.filter(function (c) { return !c.right; }).slice(0, 3));
        claims = claims.filter(function (c) { return keep.indexOf(c) !== -1; });
      }
      q.claims = claims;
      q.question = scText(q.question, 220);
      return true;
    }

    /* READCHART - 3-8 points of one quantity, then Part A (tap a bar or point)
       and/or Part B (what the pattern means). A "most/least" tap is CHECKED
       against the data and re-pointed at the true maximum or minimum - the
       one answer key in this file that can be verified rather than trusted.
       A tap about a change between points has no single bar to tap, so that
       Part A is dropped. */
    function sanitizeReadChart(q) {
      var ch = q.chart && typeof q.chart === 'object' ? q.chart : {};
      var pts = [], seenL = {};
      (Array.isArray(ch.points) ? ch.points : []).forEach(function (p) {
        if (!p) return;
        var lab = scText(p.label != null ? p.label : p.x, 14);
        var v = parseFloat(p.value != null ? p.value : p.y);
        if (!lab || !isFinite(v) || seenL[lab.toLowerCase()]) return;
        seenL[lab.toLowerCase()] = 1;
        pts.push({ label: lab, value: v });
      });
      if (pts.length < 3) return false;
      pts = pts.slice(0, 8);
      var vals = pts.map(function (p) { return p.value; });
      var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
      if (mx === mn) return false;                  // a flat line has no pattern to read
      q.chart = { kind: ch.kind === 'line' ? 'line' : 'bar', title: scText(ch.title, 60), x: scText(ch.x, 30),
                  y: scText(ch.y, 30), unit: scText(ch.unit, 12), data: ch.data === 'example' ? 'example' : 'notes',
                  points: pts };
      var find = scText(q.find, 140), fi = parseInt(q.findIndex, 10);
      if (!find || !(fi >= 0 && fi < pts.length)) find = '';
      else if (/\b(increas\w*|rise|rises|rose|grow\w*|drop\w*|fall|falls|fell|declin\w*|chang\w*)\b/i.test(find)) find = '';
      else if (/\b(most|highest|largest|greatest|biggest|maximum|peak|wettest|hottest|warmest|longest|fastest|busiest)\b/i.test(find)) {
        if (vals.filter(function (v) { return v === mx; }).length !== 1) find = ''; else fi = vals.indexOf(mx);
      } else if (/\b(least|lowest|smallest|fewest|minimum|driest|coldest|coolest|shortest|slowest|quietest)\b/i.test(find)) {
        if (vals.filter(function (v) { return v === mn; }).length !== 1) find = ''; else fi = vals.indexOf(mn);
      }
      q.find = find;
      q.findIndex = find ? fi : -1;
      var raw = Array.isArray(q.options) ? q.options : [], opts = [], ci = parseInt(q.correctIndex, 10), nci = -1;
      raw.forEach(function (o, i) { var t = scText(o, 200); if (t) { if (i === ci) nci = opts.length; opts.push(t); } });
      var stemB = scText(q.question, 240);
      if (stemB && opts.length >= 2 && nci !== -1) { q.question = stemB; q.options = opts; q.correctIndex = nci; }
      else { q.question = ''; q.options = []; q.correctIndex = -1; }
      return !!(q.find || q.question);
    }

    /* ── QUESTION LINT (Oct 2026) ─────────────────────────────────────────
       Checks that need no model call, for the choice cards (mcq, scenario,
       passage) and true/false. What it replaced:
       - a missing or out-of-range correctIndex became 0, so a card with no
         key was graded against option A, confidently and wrongly;
       - short option lists were padded with "Option 3", "Option 4" - junk
         distractors on a real question;
       - options were never shuffled, so the model's own position habit
         (it favours B and C) reached the learner unchanged;
       - "All of the above" survived, and means nothing once options move;
       - two near-identical options, one marked right, one wrong.
       Flags it cannot fix (the right answer is much the longest option) go in
       q._lint for the review harness; they never drop a card.
       opts.edit: a teacher's own edit - keep their order and wording, check
       only that the card can be graded. */
    var LINT_NOTA = /^\s*(all|none|both|neither)\s+of\s+(the\s+)?(above|these|them|those|the\s+options|the\s+answers)\b|^\s*(both\s+|only\s+)?[a-d]\s*(and|&|,)\s*[a-d]\b|^\s*(answers?|options?)\s+[a-d]\s+and\s+[a-d]\b/i;
    function lintKey(s) {
      return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9À-￿]+/g, ' ').trim();
    }
    function lintWords(s) {
      var out = {}, n = 0;
      lintKey(s).split(' ').forEach(function (w) { if (w.length > 2 && !out[w]) { out[w] = 1; n++; } });
      return { set: out, n: n };
    }
    function lintOverlap(a, b) {
      var A = lintWords(a), B = lintWords(b), both = 0, k;
      if (!A.n || !B.n) return 0;
      for (k in A.set) if (B.set[k]) both++;
      return both / (A.n + B.n - both);
    }
    function lintSame(a, b) {
      var ka = lintKey(a), kb = lintKey(b);
      if (ka && ka === kb) return true;
      var A = lintWords(a), B = lintWords(b);
      return A.n >= 3 && B.n >= 3 && lintOverlap(a, b) >= 0.85;
    }
    function lintFlag(q, f) { (q._lint = q._lint || []).indexOf(f) === -1 && q._lint.push(f); }
    /* The key, from whatever field the model put it in. -1 when there is none. */
    function lintFindKey(q, opts) {
      var idx = q.correctIndex;
      if (typeof idx === 'string' && /^\s*\d+\s*$/.test(idx)) idx = parseInt(idx, 10);
      if (typeof idx === 'number' && idx >= 0 && idx < opts.length && String(opts[idx] || '').trim()) return idx;
      var L = String(q.correctLetter || q.correctAnswer || q.answer || q.correct || '').trim(), i;
      if (/^[A-Ha-h]$/.test(L)) { i = L.toUpperCase().charCodeAt(0) - 65; if (i < opts.length && String(opts[i] || '').trim()) return i; }
      if (L) for (i = 0; i < opts.length; i++) if (lintKey(opts[i]) && lintKey(opts[i]) === lintKey(L)) return i;
      return -1;
    }
    function lintChoice(q, opts) {
      var edit = opts && opts.edit;
      var raw = (Array.isArray(q.options) ? q.options : []).map(function (o) {
        return o && typeof o === 'object' ? String(o.text || o.label || o.option || '') : o;   // {text:...} options
      });
      var key = lintFindKey(q, raw);
      if (key === -1) return false;              // no key: ungradeable, never "assume A"
      var right = String(raw[key]).trim();
      if (!edit && LINT_NOTA.test(right)) return false;   // its meaning was its position
      var wrong = [];
      raw.forEach(function (o, i) {
        if (i === key) return;
        var t = String(o == null ? '' : o).trim();
        if (!t || /^option\s*\d+$/i.test(t)) return;
        if (!edit && LINT_NOTA.test(t)) { lintFlag(q, 'nota-removed'); return; }
        if (lintSame(t, right)) { lintFlag(q, 'dup-of-answer'); return; }
        for (var j = 0; j < wrong.length; j++) if (lintSame(t, wrong[j])) { lintFlag(q, 'dup-option'); return; }
        wrong.push(t);
      });
      if (!wrong.length) return false;
      /* Much the longest is the classic test-wise giveaway. Flag, never fix:
         rewriting a distractor needs the model. */
      var longest = 0;
      wrong.forEach(function (w) { if (w.length > longest) longest = w.length; });
      if (right.length > 24 && right.length > longest * 1.6) lintFlag(q, 'answer-longest');
      if (edit) {
        var kept = [], nk = -1;
        raw.forEach(function (o, i) {
          var t = String(o == null ? '' : o).trim();
          if (i === key) { nk = kept.length; kept.push(right); }
          else if (wrong.indexOf(t) !== -1 && kept.indexOf(t) === -1) kept.push(t);
        });
        q.options = kept; q.correctIndex = nk;
      } else {
        q.options = [right].concat(wrong.slice(0, 4)); q.correctIndex = 0;   // placed by lintSpread
      }
      return true;
    }
    function lintTrueFalse(q) {
      var c = q.correct;
      if (c === true || /^\s*true\s*$/i.test(String(c))) { q.correct = 'True'; return true; }
      if (c === false || /^\s*false\s*$/i.test(String(c))) { q.correct = 'False'; return true; }
      var a = String(q.answer == null ? '' : q.answer).trim();
      if (/^true$/i.test(a)) { q.correct = 'True'; return true; }
      if (/^false$/i.test(a)) { q.correct = 'False'; return true; }
      return false;                              // was: defaulted to True
    }
    /* Shuffle each card's options, with the RIGHT answer's slot dealt so the
       day's keys spread across A-D rather than landing at random (four cards
       at random put three keys in one slot about a third of the time). */
    function lintSpread(list) {
      var start = Math.floor(Math.random() * 4), k = 0;
      list.forEach(function (q) {
        if (!q || q._lintPlace !== 1) return;
        delete q._lintPlace;
        var n = q.options.length, right = q.options[0], wrong = q.options.slice(1), i, j, t;
        for (i = wrong.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = wrong[i]; wrong[i] = wrong[j]; wrong[j] = t; }
        var at = (start + k++) % n;
        wrong.splice(at, 0, right);
        q.options = wrong; q.correctIndex = at;
      });
    }
    /* The same question twice in one day: same type, near-identical stem.
       Only where the stem IS the question. A passage, scenario, chart or map
       card carries a generic stem ("What is the main idea?", "What does the
       pattern show?") over different material, and two of those are not
       repeats - this cut a test's second readchart before it was narrowed. */
    var LINT_STEM_IS_Q = { mcq: 1, truefalse: 1, fill: 1 };
    function lintRepeats(list) {
      var seen = [];
      return list.filter(function (q) {
        if (!LINT_STEM_IS_Q[q.type]) return true;
        var stem = String(q.question || '');
        if (lintWords(stem).n < 4) return true;
        for (var i = 0; i < seen.length; i++) {
          if (seen[i].type === q.type && lintOverlap(stem, seen[i].stem) >= 0.85) return false;
        }
        seen.push({ type: q.type, stem: stem });
        return true;
      });
    }
    function lintTFBalance(list) {
      var tf = list.filter(function (q) { return q.type === 'truefalse'; });
      if (tf.length >= 3 && tf.every(function (q) { return q.correct === tf[0].correct; }))
        tf.forEach(function (q) { lintFlag(q, 'tf-all-' + tf[0].correct.toLowerCase()); });
    }
    /* One question, for the mid-session top-up, which does not run the whole
       day validator. True = keep. Placement is that call's job (lintDay). */
    /* "= 96 m², which matches 8 × 6 = 48 m²... wait, let me recalculate": the
       model found its own mistake in the explanation, after it had written the
       answer (a real reply, Dec 19). The key is unsafe and the learner would
       read the muddle, so the question goes. */
    var SECOND_THOUGHTS = /\bwait(?:,|\s*[-\u2013\u2014]\s)|(?:\.\.\.|…|\bhmm\b,?|\bactually,?)\s*(?:wait|let me)\b|\blet me (?:re-?|double-?)\s?(?:calculate|check|compute|do|consider|examine|think|count|verify)/i;
    function secondThoughts(q) { return SECOND_THOUGHTS.test(String(q.explanation || '')) || SECOND_THOUGHTS.test(String(q.answer || '')); }
    /* Dec 26: two real maths days, and on both the model marked a line that is
       RIGHT ("0.6 × 20 = 12, so 20% of 60 is 12"; "3/5 ... Actually, there is no
       error"). So it now writes the wrong step again, written right, in "fix":
       a fix that says the same, or comes to the same number, means nothing was
       wrong and the card would teach a falsehood. A card with no fix is judged by
       its explanation only. */
    /* Only for plain sums ("0.6 × 20 = 12"). In "2x + 3 = 10" against "2x + 6 = 10"
       the right side is the same and the mistake is real. */
    function endValue(s) {
      var m = /(?:^|[=:;,]|\b(?:so|then|and)\b)([^=:;,a-z]*\d[^=:;,a-z]*)=\s*([-\u2212]?\s*\$?[\d.,]*\d(?:\s*\/\s*\d+)?\s*%?)(?=\s*(?:$|[,.;)]|(?:so|and|which|to)\b))(?!.*=)/i.exec(s);
      return m ? m[2].replace(/[\s$,]/g, '').replace(/\u2212/g, '-') : null;
    }
    function errorIsReal(q) {
      if (/\bthere (?:is|are|was) (?:actually |really )?no (?:actual |real )?(?:error|mistake)s?\b(?!\s*(?:in|on|at|with|until|before)\b)|\b(?:solution|working|whole thing|everything|answer) (?:is|was) (?:entirely|completely|actually|all) (?:correct|right)\b/i.test(String(q.explanation || ''))) return false;
      var bad = (Array.isArray(q.steps) ? q.steps : []).filter(function (s) { return s && s.hasError; })[0], fix = String(q.fix || '').trim();
      if (!bad || !fix || /^the wrong step/i.test(fix)) return true;
      var flat = function (s) { return String(s).toLowerCase().replace(/^\s*(?:step\s*)?\d+[.):]\s+/, '').replace(/\u2212/g, '-').replace(/(?:\s|\.(?!\d))+/g, ''); };
      if (flat(fix) === flat(bad.text)) return false;
      var a = endValue(String(bad.text)), b = endValue(fix);
      return !(a !== null && a === b);
    }
    /* Dec 28. A sequence question is worked out again from its own list. Real
       Haiku days asked "Which term is it? 4, 7, 10, 13, ..." and never said
       which number, and left two blanks where one answer was wanted. Anything
       that is not clearly a sequence question is left alone (true). */
    /* "15/144 or 5/48" is one amount written twice: keep the simpler, or the box
       asks for both. Two different answers ("x = 3 or x = -3") are left alone. */
    function oneAmount(q) {
      /* "12.5% or 12%" is one answer and its rounding: keep the exact one. */
      var pc = q && q.type === 'bigequation' && /^\s*(\d+(?:\.\d+)?)\s*%\s*or\s*(\d+(?:\.\d+)?)\s*%\s*$/i.exec(String(q.answer == null ? '' : q.answer));
      if (pc && Math.abs(pc[1] - pc[2]) <= 0.5) { q.answer = (pc[1].length >= pc[2].length ? pc[1] : pc[2]) + '%'; return; }
      var m = q && q.type === 'bigequation' && /^\s*(-?\d+)\s*\/\s*(\d+)\s*(?:or|=|,)\s*(-?\d+)(?:\s*\/\s*(\d+))?\s*$/i.exec(String(q.answer == null ? '' : q.answer));
      if (!m || !Number(m[2]) || m[4] === '0') return;
      var d = Number(m[4] || 1);
      if (Number(m[1]) * d === Number(m[3]) * Number(m[2])) q.answer = d <= Number(m[2]) ? m[3] + (m[4] ? '/' + m[4] : '') : m[1] + '/' + m[2];
    }
    function sequenceOk(q) {
      if (!q || q.type !== 'bigequation') return true;
      var ask = String(q.question || ''), eq = String(q.equation || ''), all = ask + ' ' + eq;
      var kind = /which term|what term number/i.test(all) ? 'which' : /missing (?:number|term)/i.test(ask) ? 'gap' : /common difference/i.test(ask) ? 'diff' : /common ratio/i.test(ask) ? 'ratio'
        : /\bnext (?:number|term)/i.test(ask) ? 'next' : /\b(?:find|what is) (?:the )?(?:term \d+|\d+(?:st|nd|rd|th) term)/i.test(ask) ? 'nth' : '';
      if (!kind) return true;
      /* 1,000 is one number; 1,000,500 could be either, so leave it alone */
      eq = eq.replace(/\b(\d{1,3}),(\d{3})(?=\s*(?:,\s|\.\.\.|[.?]?\s*$))/g, '$1$2');
      if (/\d,\d/.test(eq)) return true;
      var m = /^\D*?((?:-?\d+(?:\.\d+)?|_+)(?:\s*,\s*(?:-?\d+(?:\.\d+)?|_+))+)/.exec(eq.replace(/\u2212/g, '-'));
      if (!m) return true;
      var L = m[1].split(',').map(function (x) { x = x.trim(); return x.charAt(0) === '_' ? null : Number(x); }), blanks = L.filter(function (x) { return x === null; }).length;
      if (L.length < 3 || blanks > (kind === 'gap' ? 1 : 0) || (kind === 'gap' && !blanks)) return L.length < 3;
      var near = function (a, b) { return Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)); };
      var raw = String(q.answer == null ? '' : q.answer).replace(/\u2212/g, '-').replace(/[,\s]/g, ''), key = /^-?\d+\/\d+$/.test(raw) ? raw.split('/')[0] / raw.split('/')[1] : parseFloat(raw.replace(/^[^\d-]+/, ''));
      if (!isFinite(key)) return true;
      /* every rule that fits all the numbers shown: adds the same, multiplies by the same */
      var at = [], i = L[0] === null ? 1 : 0, j = i + 1; while (L[j] === null) j++;
      var d = (L[j] - L[i]) / (j - i), rs = L[i] ? (j - i === 1 ? [L[j] / L[i]] : [Math.sqrt(L[j] / L[i])]) : [];
      if (L.every(function (x, k) { return x === null || near(L[i] + d * (k - i), x); })) at.push({ d: d, f: function (k) { return L[i] + d * (k - 1 - i); } });
      rs.forEach(function (r) { if (isFinite(r) && r && L.every(function (x, k) { return x === null || near(L[i] * Math.pow(r, k - i), x); })) at.push({ r: r, f: function (k) { return L[i] * Math.pow(r, k - 1 - i); } }); });
      if (!at.length) {
        /* squares, triangular numbers and Fibonacci are fair; a list with no rule is a slip */
        var D = L.slice(1).map(function (x, k) { return x - L[k]; }), DD = D.slice(1).map(function (x, k) { return x - D[k]; });
        return kind === 'gap' || DD.every(function (x) { return near(x, DD[0]); }) || L.slice(2).every(function (x, k) { return near(x, L[k] + L[k + 1]); });
      }
      /* The number asked about: whatever number is left once the list is taken
         out. None named is the real slip; more than one, leave it alone. */
      var n = null;
      if (kind === 'which') {
        var left = (ask + ' ; ' + eq.replace(m[1], ' ')).replace(/\u2212/g, '-').replace(/(\d),(\d{3})\b/g, '$1$2').replace(/(?:-?\d+(?:\.\d+)?\s*,\s*)+(?:-?\d+(?:\.\d+)?|\.\.\.)/g, ' ').match(/-?\d+(?:\.\d+)?/g) || [];
        if (!left.length) return false;
        if (left.some(function (x) { return x !== left[0]; })) return true;
        n = [0, left[0]];
      } else if (kind === 'nth') { n = /\bterm (\d+)|(\d+)(?:st|nd|rd|th) term/i.exec(ask); n = [0, n[1] || n[2]]; }
      return at.some(function (p) {
        if (kind === 'diff') return p.d !== undefined && near(key, p.d);
        if (kind === 'ratio') return p.r !== undefined && near(key, p.r);
        if (kind === 'which') return key >= 1 && key === Math.floor(key) && near(p.f(key), Number(n[1]));
        return near(key, p.f(kind === 'nth' ? Number(n[1]) : kind === 'gap' ? L.indexOf(null) + 1 : L.length + 1));
      });
    }
    /* ── KEYS THE CODE CAN PROVE WRONG (Dec 31) ───────────────────────────
       Read off 25 real days. "sentence": the stored ORDER of `words` is the
       answer key (checkSentence), and the model stored it jumbled
       (["error","an","is","splice","comma","A"]), or with words left out, and
       put the finished sentence in `translation`, which the card prints above
       the tiles: the right sentence was marked wrong beside itself. When
       `translation` holds every tile it IS the sentence, so the tiles are cut
       from it again and the giveaway goes. A "____" in it is a fill-in in the
       wrong shape: dropped. */
    function flatWord(w) { return String(w).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ''); }
    function keySentence(q) {
      var W = (Array.isArray(q.words) ? q.words : []).map(function (w) { return String(w == null ? '' : w).trim(); }).filter(Boolean);
      var tr = String(q.translation || '').trim().replace(/^["\u201c\u00ab\s]+|["\u201d\u00bb\s]+$/g, '');
      if (/_{2,}/.test(tr + W.join(' '))) return false;
      if (W.length >= 2 && tr) {
        if (/[\u3040-\u30ff\u3400-\u9fff]/.test(tr) && !/\s/.test(tr)) {
          /* no spaces between words: put the tiles in the order they stand in */
          var left = flatWord(tr), at = W.map(function (w) { var i = left.indexOf(flatWord(w)); if (i > -1) left = left.slice(0, i) + flatWord(w).replace(/[\s\S]/g, '\u0000') + left.slice(i + flatWord(w).length); return i; });
          if (at.every(function (i) { return i > -1; })) {
            if (/[^\u0000]/.test(left)) return false;      // a word of the sentence has no tile
            W = W.map(function (w, i) { return [w, at[i]]; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (x) { return x[0]; });
            q.translation = '';
          }
        } else {
          var T = tr.split(/\s+/).filter(function (w) { return flatWord(w); }), bag = T.map(flatWord);
          var all = W.join(' ').split(/\s+/).map(flatWord).filter(Boolean).every(function (w) { var i = bag.indexOf(w); if (i < 0) return false; bag.splice(i, 1); return true; });
          if (all) {
            /* tiles that already read as the sentence stay as they were cut */
            if (W.join(' ').split(/\s+/).map(flatWord).filter(Boolean).join(' ') !== T.map(flatWord).join(' ')) W = T;
            q.translation = '';
          }
        }
      }
      /* "¿" "Trabajas" "mucho" "?": a mark is part of the word beside it */
      var open = '', J = [];
      W.forEach(function (w) {
        if (flatWord(w)) { J.push(open + w); open = ''; }
        else if (/^[¿¡"'(\u201c\u2018\u00ab]+$/.test(w)) open += w;
        else if (J.length) J[J.length - 1] += w;
      });
      W = J;
      if (W.length < 3 || W.length > 14) return false;
      q.words = W;
      return true;
    }
    /* The blank's own word is printed in the same question: "Roots take water
       from the soil because ________ is...". Short and joining words are left
       alone: "in" can stand twice in any sentence. */
    function printsAnswer(q) {
      var a = flatWord(q.answer), stem = ' ' + String(q.question || '').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).join(' ') + ' ';
      /* no blank yet: the day check makes one out of that very word */
      if (!/_{2,}|\[\s*blank\s*\]|\.{3}/i.test(String(q.question || ''))) return false;
      if (q.type !== 'fill' || a.length < 4 || /\d/.test(a) || /^(?:this|that|with|from|have|been|were|they|when|then|than|into|because|their|there)$/.test(a)) return false;
      return stem.indexOf(' ' + String(q.answer).toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).join(' ') + ' ') > -1;
    }
    /* "Solve for x: 4x + 2 = 10" with one unknown is solved again. True = the
       stored answer is not the solution. Anything not clearly that is left. */
    function wrongSolve(q) {
      var B = typeof window !== 'undefined' && window.SFBites;
      if (q.type !== 'bigequation' || !B || !B.solve || !/\b(?:solve|find|what is)\b/i.test(String(q.question || '') )) return false;
      var m = /^\s*(?:[a-z]\s*=\s*)?([-\u2212]?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+))?\s*$/i.exec(String(q.answer == null ? '' : q.answer));
      var v = m && /[a-z]/i.test(String(q.equation || '')) ? B.solve(q.equation) : null;
      if (v === null || v === undefined || !isFinite(v)) return false;
      var k = Number(m[1].replace('\u2212', '-')) / (m[2] ? Number(m[2]) : 1);
      return Math.abs(k - v) > 0.006 * Math.max(1, Math.abs(v));
    }
    /* "The correct answer is A. Starch is...": options are moved after this was
       written, so a short sentence that only names a place is taken out. */
    var PLACED = /^\s*(?:so,?\s+|the answer is:?\s+)?the\s+(?:(?:correct|right|best)\s+(?:answer|option|choice|claim|one)\s+is|(?:first|second|third|fourth|last)\s+(?:student|one|claim|option|answer|statement|choice)\s+is\s+(?:right|correct))\s*(?:(?:option|answer|choice|claim|student)?\s*\(?[A-D]\)?|(?:the\s+)?(?:first|second|third|fourth|last)\s+(?:student|one|claim|option|answer|statement|choice))?\s*[.:;]\s+(?=\S)/;
    function unplace(q) {
      if (!/^(?:mcq|scenario|passage|twopart|whosright|corroborate)$/.test(q.type) || typeof q.explanation !== 'string') return;
      q.explanation = q.explanation.replace(new RegExp(PLACED.source, 'i'), '');
      q.explanation = q.explanation.charAt(0).toUpperCase() + q.explanation.slice(1);
    }
    /* Every check above, for both callers. True = the card cannot stand. */
    function badKey(q) {
      unplace(q);
      if (q.type === 'fairtest' && typeof q.explanation === 'string') q.explanation = q.explanation.replace(/\s*\((?:factor|variable|index) \d\)/gi, '');
      /* "Listen and type the missing word. Sentence: Ella habla..." prints it */
      if (q.type === 'dictation' && flatWord(q.blank) && flatWord(q.question).indexOf(flatWord(q.text)) > -1) q.question = 'Listen and type the missing word.';
      return (q.type === 'sentence' && !keySentence(q)) || printsAnswer(q) || wrongSolve(q);
    }
    function lintQuestion(q) {
      if (!q || !q.type || secondThoughts(q)) return false;
      if (!sequenceOk(q)) return false;
      if (badKey(q)) return false;
      if (q.type === 'errorspot') return errorIsReal(q);
      if (q.type === 'mcq' || q.type === 'scenario' || q.type === 'passage') {
        if (!lintChoice(q)) return false;
        q._lintPlace = 1;
        return true;
      }
      if (q.type === 'truefalse') return lintTrueFalse(q);
      return true;
    }
    function lintDay(list) {
      list = lintRepeats(list);
      lintSpread(list);
      lintTFBalance(list);
      return list;
    }

    function sanitizeDayQuestions(day, sopts) {
      var edit = !!(sopts && sopts.edit);
      if (!day) return day;
      if (!Array.isArray(day.questions)) { day.questions = []; return day; }
      var PH = /^\[.*\]$|^real |^exact |^specific |^numerical answer|^your answer|^formula here/i;
      day.questions = day.questions.filter(function(q) {
        if (!edit) oneAmount(q);
        if (!q || !q.type || (!edit && (secondThoughts(q) || !sequenceOk(q) || badKey(q)))) return false;
        // Must have some question text
        var qText = (q.question || q.scenario || '').trim();

        if (q.type === 'mcq' || q.type === 'passage' || q.type === 'scenario') {
          if (q.type === 'passage' && (!q.passage || q.passage.trim().length < 5)) return false;
          /* Was: any 2 non-empty options, a missing key set to 0, and padding
             to four with "Option N". See QUESTION LINT above. */
          if (!lintChoice(q, { edit: edit })) return false;
          if (!edit) q._lintPlace = 1;
          return true;
        }
        if (q.type === 'truefalse') {
          if (!qText) return false;
          return lintTrueFalse(q);               // was: an unknown key defaulted to True
        }
        if (q.type === 'sentence') return Array.isArray(q.words) && q.words.length >= 2 && q.words.filter(function(w){ return w && String(w).trim(); }).length >= 2;
        if (q.type === 'errorspot') {
          if (!edit && !errorIsReal(q)) return false;
          if (!Array.isArray(q.steps) || q.steps.length < 2) return false;
          var validSteps = q.steps.filter(function(s){ return s && s.text && s.text.trim(); });
          if (validSteps.length < 2) return false;
          var errCount = q.steps.filter(function(s){ return s.hasError; }).length;
          if (errCount !== 1) return false;
          return true;
        }
        if (q.type === 'classify') return !!(q.categoryA && q.categoryB && Array.isArray(q.itemsA) && Array.isArray(q.itemsB) && q.itemsA.filter(function(i){ return i && String(i).trim(); }).length >= 2 && q.itemsB.filter(function(i){ return i && String(i).trim(); }).length >= 2);
        if (q.type === 'sequence') return Array.isArray(q.items) && q.items.filter(function(i){ return i && String(i).trim(); }).length >= 3;
        if (q.type === 'fill' || q.type === 'bigequation' || q.type === 'wordproblem') {
          if (!qText) return false;
          // Accept even if answer is empty — better to show question than strip it
          /* ── THIS IS WHERE BIG EQUATIONS WERE DISAPPEARING ────────────────
             A bigequation whose "equation" field was empty used to be demoted
             to fill. The very next block then rejects any fill question whose
             text starts with an instruction verb - and INSTRUCTION_START
             includes "solve" and "calculate". So a question like

               {type:"bigequation", question:"Solve 3x - 7 = 14", equation:""}

             was demoted, then DELETED. The model routinely puts the expression
             in `question` rather than `equation`, so an entire maths day could
             lose all five of its equation questions before it was ever saved,
             and the learner saw only the leftover multiple choice.

             Recover the equation from the question text instead. Only fall
             back to fill when there is genuinely no expression anywhere. */
          if (q.type === 'bigequation' && (!q.equation || q.equation.trim().length < 1)) {
            /* Read the QUESTION only. An earlier attempt appended the answer to
               the search text, so "Solve 3x - 7 = 14 for x" with answer "7"
               produced the equation "3x - 7 = 14 for x 7" - the answer printed
               inside the box the learner is meant to solve. */
            var qsrc = String(q.question || '');

            /* Drop the leading imperative and any trailing "for x" first, so
               what remains is the expression itself. */
            var body = qsrc
              .replace(/^\s*(?:solve|simplify|evaluate|expand|factor|compute|calculate|find|determine)\b\s*/i, '')
              .replace(/^(?:the\s+value\s+of|for)\s+/i, '')
              .replace(/\s+for\s+[a-z]\b\s*$/i, '')
              .replace(/[\s.?]+$/, '')
              .trim();

            /* Prefer a complete equation; fall back to a bare expression. */
            var eqm = body.match(/[-0-9a-zA-Z(][^,;?]{0,40}?(?:=|<=|>=)[^,;?]{0,40}/);
            var picked = eqm ? eqm[0] : '';
            if (!picked) {
              var exm = body.match(/[-0-9(][0-9a-zA-Z\s+\-*\/^().]{2,40}/);
              picked = exm ? exm[0] : '';
            }

            /* Keep a substitution clause: in "5x when x = 4" the "when x = 4"
               IS the problem, and dropping it left the box reading just "5x",
               which cannot be evaluated. Only strip a trailing clause that
               carries no value of its own. */
            picked = String(picked).trim();
            var tail = picked.match(/\s+(when|where|given|if)\b([\s\S]*)$/i);
            if (tail && tail[2].indexOf('=') === -1) {
              picked = picked.slice(0, tail.index);
            } else if (tail) {
              /* Normalise "5x when x = 4" to the compact "5x, x = 4". */
              picked = picked.slice(0, tail.index) + ', ' + tail[2].trim();
            }
            picked = picked.replace(/\s+(?:and|then)\b[\s\S]*$/i, '')
                           .replace(/[\s.,;?]+$/, '')
                           .trim();

            /* Must still look like maths: a digit or an operator, and short. */
            if (picked.length >= 2 && picked.length <= 44 &&
                /[0-9]/.test(picked) && /[a-z0-9)]/i.test(picked)) {
              q.equation = picked;
            }
            /* Nothing mathematical survived: it was never an equation question. */
            if (!q.equation || q.equation.length < 2) q.type = 'fill';
          }
          if (q.type === 'fill') {
            // A fill question must be a declarative sentence with one blank —
            // not an instruction like "Order these events ______". The model
            // ignores this rule often enough that it has to be enforced here.
            var INSTRUCTION_START = /^\s*(order|arrange|sort|match|list|choose|select|identify|explain|describe|compare|contrast|solve|calculate|draw|label|rank|group|classify|put|place|write|name)\b/i;
            if (INSTRUCTION_START.test(qText)) return false;
            // Answer must be a term/short phrase, not a sentence.
            var ans = String(q.answer || '').trim();
            if (!ans || ans.length > 60 || ans.split(/\s+/).length > 8) return false;
            // Normalize any blank marker variant to the canonical ________
            var normalized = qText
              .replace(/_{2,}/g, '________')
              .replace(/\[\s*blank\s*\]/gi, '________')
              .replace(/\.{3,}/g, '________');
            // If no blank survived but the answer appears in the sentence,
            // convert that occurrence into the blank.
            if (normalized.indexOf('________') === -1) {
              var re = new RegExp(ans.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
              if (re.test(normalized)) normalized = normalized.replace(re, '________');
              else return false; // no blank and no way to make one
            }
            // Needs real sentence context around the blank. A Chinese,
            // Japanese or Korean character carries about a word, so three of
            // them are enough: "我___学生。" is a whole sentence in four
            // characters, and the 15-character test dropped every CJK fill-in.
            var ctx = normalized.replace(/________/g, '').trim();
            var cjk = (ctx.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) || []).length;
            if (cjk ? cjk < 3 : ctx.length < 15) return false;
            q.question = normalized;
          }
          return true;
        }
        if (q.type === 'twopart') {
          var tpO = (q.options || []).filter(function(o){ return o && String(o).trim(); });
          var tpR = (q.reasons || []).filter(function(o){ return o && String(o).trim(); });
          if (!qText || tpO.length < 2 || tpR.length < 2) return false;
          if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex >= q.options.length) q.correctIndex = 0;
          if (typeof q.reasonIndex !== 'number' || q.reasonIndex < 0 || q.reasonIndex >= q.reasons.length) q.reasonIndex = 0;
          return true;
        }
        if (q.type === 'corroborate') {
          var sA = q.sourceA || {}, sB = q.sourceB || {};
          if (String(sA.text || '').trim().length < 15 || String(sB.text || '').trim().length < 15) return false;
          var coO = (q.options || []).filter(function(o){ return o && String(o).trim(); });
          if (!qText || coO.length < 2) return false;
          if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex >= q.options.length) q.correctIndex = 0;
          return true;
        }
        if (q.type === 'highlight') {
          var hs = (q.sentences || []).filter(function(o){ return o && String(o).trim(); });
          if (!qText || hs.length < 3) return false;
          q.sentences = q.sentences.filter(function(o){ return o && String(o).trim(); });
          if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex >= q.sentences.length) q.correctIndex = 0;
          return true;
        }
        if (q.type === 'tracetable') {
          if (!qText || !Array.isArray(q.columns) || q.columns.length < 2) return false;
          if (!Array.isArray(q.rows)) return false;
          /* Every row must be as wide as the header, or the blank column lands
             on a cell that does not exist and the card renders a short row. */
          q.rows = q.rows.filter(function(r){ return Array.isArray(r) && r.length === q.columns.length; });
          if (q.rows.length < 2) return false;
          if (typeof q.blankCol !== 'number' || q.blankCol < 0 || q.blankCol >= q.columns.length) q.blankCol = q.columns.length - 1;
          /* The blanked cells are the answer key: a row with nothing there
             cannot be graded. */
          var bc = q.blankCol;
          if (q.rows.some(function(r){ return !String(r[bc] == null ? '' : r[bc]).trim(); })) return false;
          return true;
        }
        if (q.type === 'matchpairs') {
          var pp = (q.pairs || []).filter(function(p){ return p && String(p.left || '').trim() && String(p.right || '').trim(); });
          if (pp.length < 3) return false;
          /* Two identical right-hand values make two rows indistinguishable,
             so one of them is graded wrong whatever the learner picks. */
          var seenR = {}, k2;
          for (k2 = 0; k2 < pp.length; k2++) {
            var rv = String(pp[k2].right).trim().toLowerCase();
            if (seenR[rv]) return false;
            seenR[rv] = 1;
          }
          q.pairs = pp;
          return true;
        }
        if (q.type === 'labeldiagram') {
          /* Needs a drawing AND pins that sit on it. The renderer checks the
             drawing again through SFSceneKit - that is the security boundary
             and it stays - but a card with two pins in the same spot, or an
             answer repeated across pins, is ungradeable however well it
             draws, so it is refused here. */
          var dw = q.drawing || q.diagram;
          if (!dw || !Array.isArray(dw.shapes) || dw.shapes.length < 4) return false;
          var W = Number(dw.w) || 440, H = Number(dw.h) || 250;
          var seenA = {}, pins = (q.pins || []).filter(function (pn) {
            if (!pn) return false;
            var a = String(pn.answer || '').trim();
            var px = parseFloat(pn.x), py = parseFloat(pn.y);
            if (!a || !isFinite(px) || !isFinite(py)) return false;
            if (px < 0 || px > W || py < 0 || py > H) return false;   // pin off the picture
            var key = a.toLowerCase();
            if (seenA[key]) return false;      // same label on two pins: ungradeable
            seenA[key] = 1;
            pn.x = px; pn.y = py; pn.answer = a;
            return true;
          });
          if (pins.length < 2) return false;
          q.pins = pins.slice(0, 6);
          q.options = (q.options || []).filter(function (o) { return String(o || '').trim(); });
          return true;
        }
        /* The blank must be ONE whole word of the sentence, or the gap cannot be
           drawn and the card has no answer. */
        if (q.type === 'dictation') {
          var dt = String(q.text || '').replace(/\s+/g, ' ').trim();
          var db = String(q.blank || '').replace(/^[\s¿¡"“«]+|[\s.!?,;:"”»]+$/g, '');
          /* "我是学生。" is a sentence in five characters. */
          var dMin = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(dt) ? 4 : 8;
          if (dt.length < dMin || dt.length > 140 || !db || /\s/.test(db)) return false;
          var dWords = dt.split(' ').map(function (w) { return w.replace(/^[¿¡"“«(]+|[.!?,;:"”»)]+$/g, '').toLowerCase(); });
          /* The blank is one whole word - or the word after an elision
             ("l'école", "dell'acqua"), or, in a script written without
             spaces (Chinese, Japanese), any run of the sentence. Both were
             dropped: a French dictation on "école" and every Chinese one. */
          var dbl = db.toLowerCase(), dOk = dWords.indexOf(dbl) !== -1;
          if (!dOk) dOk = dWords.some(function (w) { return w.split(/['’]/).pop() === dbl && w !== dbl; });
          if (!dOk && /[\u3040-\u30ff\u3400-\u9fff]/.test(db)) dOk = dt.indexOf(db) !== -1 && dt.replace(db, '').replace(/[\s。、！？.!?]/g, '').length > 0;
          if (!dOk) return false;
          q.text = dt; q.blank = db;
          q.translation = String(q.translation || '').trim().slice(0, 160);
          if (!String(q.question || '').trim()) q.question = 'Listen and type the missing word.';
          return true;
        }
        if (q.type === 'estimate') {
          if (!qText) return false;
          var ev = parseFloat(q.answer);
          if (!isFinite(ev)) return false;
          q.answer = ev;
          var et = parseFloat(q.tolerance);
          /* Zero tolerance would make this an exact-answer card wearing an
             estimate label. */
          q.tolerance = (isFinite(et) && et > 0) ? et : Math.abs(ev) * 0.1;
          return true;
        }
        if (q.type === 'readingset') {
          if (String(q.passage || '').trim().length < 120) return false;
          if (!Array.isArray(q.questions)) return false;
          q.questions = q.questions.filter(function(sq){
            if (!sq || !String(sq.question || '').trim()) return false;
            if (!Array.isArray(sq.options)) return false;
            var o = sq.options.filter(function(x){ return x && String(x).trim(); });
            if (o.length < 2) return false;
            while (sq.options.length < 4) sq.options.push('Option ' + (sq.options.length + 1));
            if (typeof sq.correctIndex !== 'number' || sq.correctIndex < 0 || sq.correctIndex >= sq.options.length) sq.correctIndex = 0;
            return true;
          });
          /* A passage with one question is just a long passage card - the
             point of the format is several questions against one text. */
          return q.questions.length >= 2;
        }
        if (q.type === 'write') {
          if (!(qText && qText.length > 3)) return false;
          /* An argument needs a question worth arguing and a model case to
             compare against; without one it is a teach-it-back card. */
          if (q.mode === 'claim') {
            if (!String(q.modelAnswer || '').trim()) q.mode = '';
            q.source = String(q.source || '').trim().slice(0, 600);
          } else if (q.mode) q.mode = '';
          return true;
        }
        /* A passage card is the passage. Without one the learner gets an empty
           quote block above four options about a text they were never shown -
           and nothing else validated this, because passage fell through to the
           unknown-type catch-all below, which only checks the question text. */
        if (q.type === 'passage') {
          if (String(q.passage || '').trim().length < 20) return false;
          return !!(qText && Array.isArray(q.options) && q.options.length >= 2);
        }
        /* ── The five formats of Oct 2026. Each is refused here rather than
           rendered broken: a card whose answer key cannot be graded teaches
           the wrong thing more confidently than no card at all. ── */
        if (q.type === 'recall')     return sanitizeRecall(q, qText);
        if (q.type === 'selfcheck')  return sanitizeSelfCheck(q, qText);
        if (q.type === 'conceptmap') return sanitizeConceptMap(q);
        if (q.type === 'whosright')  return sanitizeWhosRight(q, qText);
        if (q.type === 'readchart')  return sanitizeReadChart(q);
        if (q.type === 'fairtest')   return sanitizeFairTest(q, qText);
        if (q.type === 'twocases')   return sanitizeTwoCases(q);
        if (q.type === 'ripple')     return sanitizeRipple(q);
        if (q.type === 'wordparts')  return sanitizeWordParts(q);
        if (q.type === 'grid')       return sanitizeGrid(q);
        if (q.type === 'whystep')    return sanitizeWhyStep(q);
        // Unknown types — keep if they have question text
        return qText.length > 3;
      });
      if (edit) day.questions.forEach(function (q) { delete q._lintPlace; });
      else day.questions = lintDay(day.questions);
      // If sanitize stripped everything, build fallback questions from keyTerms
      if (day.questions.length === 0 && Array.isArray(day.keyTerms) && day.keyTerms.length >= 2) {
        day.keyTerms.forEach(function(t) {
          if (t && t.term && t.definition) {
            day.questions.push({
              type: 'fill',
              question: t.term + ' is defined as _______',
              answer: t.definition.substring(0, 80),
              hint: 'Think about what ' + t.term + ' means',
              explanation: t.definition,
              difficulty: 'Easy'
            });
          }
        });
      }
      return day;
    }

    // ── 6-layer JSON repair ──
    function repairJSON(raw) {
      var m = raw.match(/\{[\s\S]*/);
      if (!m) return null;
      /* The model fences its reply in ```json ... ``` despite being told not
         to, and the closing fence alone made every reply fail the first
         parse. Then the one mistake it makes on almost every day (measured on
         two real cell-division days, Oct 2026): the labelling card's
         "drawing" object is never closed - `...}],"pins":` where it should be
         `...}]},"pins":`. The whole reply failed to parse, and the last layer
         below rescued the title and NO questions, so the day was saved with
         nothing to practise. The broken form cannot occur in valid JSON
         (`]` straight into `,"pins"` only happens when an object was left
         open), so closing it is safe. */
      var s = m[0].replace(/\s*```\s*$/, '')
        .replace(/\}\]\s*,\s*"pins"\s*:/g, '}]},"pins":')
        .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
        .replace(/([A-Za-z,;.!?)])\s*\u2014\s*(?=[A-Za-z(])/g, '$1 - ').replace(/[\u2013\u2014]/g, '-').replace(/\u00A0/g, ' ')
        .replace(/\\'/g, "'").replace(/\t/g, ' ')
        .replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, function(x){ return x.replace(/\n/g,' ').replace(/\r/g,' '); });
      try { return JSON.parse(s); } catch(e) {}
      /* Dec 28, two of four real fraction lessons: one key lost or escaped a
         quote ({step": or {\"step\":), and the whole lesson was asked for
         again. Kept only when it makes the reply parse. */
      var k = s.replace(/([{\[,]\s*)\\?"?([A-Za-z_]\w*)\\?"\s*:/g, '$1"$2":');
      if (k !== s) {
        try { return JSON.parse(k); } catch(e) {}
        /* the other real one had every quote in that object escaped */
        try { return JSON.parse(k.replace(/(:\s*)\\"/g, '$1"').replace(/\\"(\s*[,}\]])/g, '"$1')); } catch(e) {}
        s = k;
      }
      var r = s.replace(/,\s*([}\]])/g, '$1');
      var ob=(r.match(/\{/g)||[]).length, cb=(r.match(/\}/g)||[]).length;
      var oa=(r.match(/\[/g)||[]).length, ca=(r.match(/\]/g)||[]).length;
      var i;
      for(i=0;i<oa-ca;i++) r+=']';
      for(i=0;i<ob-cb;i++) r+='}';
      try { return JSON.parse(r); } catch(e) {}
      var qi = r.indexOf('"questions":[');
      if (qi !== -1) {
        var pos = r.indexOf('[', qi)+1, last = pos, d = 0, ci;
        for(ci=pos; ci<r.length; ci++){
          if(r[ci]==='{') d++; else if(r[ci]==='}'){d--; if(d===0) last=ci+1;}
        }
        try { return JSON.parse(r.substring(0, last)+']}'); } catch(e) {}
      }
      var title   = (raw.match(/"title"\s*:\s*"([^"]{1,80})"/) ||[])[1];
      var brief   = (raw.match(/"briefing"\s*:\s*"([^"]{1,200})"/) ||[])[1];
      var content = (raw.match(/"content"\s*:\s*"([^"]{1,400})"/) ||[])[1];
      var qs = [];
      (raw.match(/\{"type":"[^"]+","question":"[^}]{5,300}?"difficulty":"[^"]+"\}/g)||[])
        .forEach(function(qs2){ try{ var q=JSON.parse(qs2); if(q.type) qs.push(q); }catch(e){} });
      return { title:title||'Study Session', briefing:brief||'', content:content||'',
               keyTerms:[], steps:[], concepts:[], diagram:{type:'none',label:''},
               microTopic:'', duration:30, isFinal:false, completed:false, questions:qs };
    }

  /* ── VERSIONS: the same card, asked from a different angle (Nov 2026) ──────
     The owner: "keep the question TYPES but inside that question expand it for
     different scenarios". A non-maths question is written by the model from the
     notes, so its variety is what the prompt asks for. Left alone the model
     wrote every multiple choice the same way. Now each question slot of a day is
     given a named version. CODE picks it (the model never does), rotating by
     day, so a day's two multiple-choice cards differ and tomorrow's differ again.
     A version changes the angle of the question only, never its JSON shape.
     Slots that already name a variant in the mix ("write:claim",
     "passage:inference") keep that and are left alone. Maths is not here: its
     variety is code (sf-mathgen.js).
     Each entry is [name, what to write]. Keep them short: they are in the prompt. */
  var VERSIONS = {
    mcq: [['Meaning', 'which choice best explains the idea, in new words'],
          ['New case', 'a short everyday situation that an idea in the notes explains; ask which idea'],
          ['Predict', 'change one thing and ask what happens next'],
          ['Why', 'ask for the reason or cause behind something the notes state'],
          ['Compare', 'ask for the key difference or likeness between two things'],
          ['Best example', 'which choice is an example of the idea']],
    truefalse: [['Plain claim', 'one clear statement from the notes'],
          ['New situation', 'a claim about a situation the notes do not mention but their ideas decide'],
          ['Common mix-up', 'state something students often wrongly believe'],
          ['Cause and effect', 'a claim of the form "If ..., then ..."'],
          ['Comparison', 'a claim that compares two things']],
    fill: [['Definition', 'the sentence gives the meaning; the blank is the term'],
          ['In action', 'the sentence describes it happening; the blank names it'],
          ['Because', 'the blank completes a reason ("... because ___")'],
          ['Next step', 'a process where the blank is what comes next'],
          ['Contrast', 'a sentence starting "Unlike ..., ___ ..."']],
    write: [['Teach a friend', 'explain it to someone who missed the lesson'],
          ['Why it happens', 'explain the cause step by step'],
          ['Real example', 'explain it using one example from everyday life'],
          ['Two side by side', 'explain how two things differ']],
    classify: [['Two kinds', 'two categories the notes name'],
          ['Causes or effects', 'sort items into causes and effects'],
          ['Example or not', 'sort into examples of the idea and things that only look like it'],
          ['Which of the two', 'sort facts by which of two things they describe']],
    sequence: [['Steps of a process', 'what happens, in order'],
          ['Chain of causes', 'each item leads to the next'],
          ['Over time', 'events or stages from first to last'],
          ['How you do it', 'the steps a person follows']],
    sentence: [['Statement', 'an everyday sentence'], ['Question', 'a question someone would ask'],
          ['Negative', 'a sentence with "not" or "never"'], ['Past or future', 'something that happened or will happen']],
    passage: [['Main idea', 'what the passage is mostly about'], ['Read between the lines', 'something it implies but does not say'],
          ['Word in context', 'what a word means here'], ['Key detail', 'a detail that matters to the point']],
    errorspot: [['Wrong step', 'one step does the wrong thing'], ['Mixed-up idea', 'one step confuses two ideas'],
          ['Wrong value carried on', 'one value is copied or worked out wrongly'], ['Wrong rule', 'one step uses a rule that does not apply']],
    scenario: [['Everyday life', 'a person at home or out'], ['At school', 'a student or class situation'],
          ['A choice to make', 'someone must decide; ask which choice the ideas support'],
          ['What went wrong', 'something failed; ask what explains it'], ['What happens next', 'ask for the outcome']],
    wordproblem: [['Shopping', 'buying things'], ['Saving up', 'saving toward a goal'],
          ['A small business', 'costs and money coming in'], ['A family budget', 'splitting a month\'s money']],
    twopart: [['Predict, then why', 'what happens, then the reason'], ['Judge a claim', 'is a claim right, then what shows it'],
          ['Compare, then why', 'which is more, faster or stronger, then why'], ['Explain a result', 'what explains an outcome, then the evidence']],
    corroborate: [['What happened', 'the sources disagree about the facts'], ['Why it happened', 'they disagree about the cause'],
          ['How much it mattered', 'they disagree about importance'], ['Who was responsible', 'they disagree about who or what did it']],
    highlight: [['Proof of a claim', 'the sentence that supports a stated claim'], ['The cause', 'the sentence that says why'],
          ['The main point', 'the sentence the others support'], ['The exception', 'the sentence that goes against the others']],
    tracetable: [['Repeated rule', 'apply one rule again and again'], ['A choice inside', 'a rule with "if ... otherwise"'],
          ['A formula by rows', 'work out each row from a formula'], ['Running total', 'keep adding to one value']],
    matchpairs: [['Term and meaning', 'words to definitions'], ['Cause and effect', 'causes to what they lead to'],
          ['Example and idea', 'examples to the idea they show'], ['Part and job', 'parts to what each does'],
          ['Problem and fix', 'problems to what solves them']],
    estimate: [['How much', 'an amount or size'], ['How long', 'a time or duration'], ['How far', 'a distance or height'],
          ['What share', 'a percent or fraction of a whole']],
    dictation: [['Everyday sentence', 'something said at home or school'], ['A question', 'a question someone asks'],
          ['A request', 'asking for something politely'], ['Past or future', 'about yesterday or tomorrow']],
    readingset: [['Information', 'a factual passage'], ['Short story', 'a few lines of story'],
          ['Two views', 'a passage setting out two opinions'], ['How something works', 'a passage explaining a process']],
    recall: [['All the parts', 'name the parts of something'], ['All the causes', 'name the causes'],
          ['All the stages', 'name the stages or steps'], ['All the examples', 'name the examples the notes give']],
    selfcheck: [['Why', 'explain why it happens'], ['How', 'explain how it works'],
          ['What if', 'explain what would change if one thing changed'], ['Compare', 'explain how two things differ']],
    conceptmap: [['Causes and effects', 'what leads to what'], ['Parts of a whole', 'a thing and its parts'],
          ['A process', 'stages that follow each other'], ['Kinds of a thing', 'a group and its types']],
    whosright: [['About the cause', 'classmates disagree about why'], ['About size or amount', 'about how much or how big'],
          ['About order', 'about what comes first'], ['About a word', 'about what a term means']],
    fairtest: [['Does it matter', 'test whether one factor changes the result'], ['Which makes it faster', 'test what changes how fast something happens'],
          ['A claim to check', 'someone claims a factor matters; set up the test of it']],
    twocases: [['Same idea, new setting', 'two everyday cases of one idea from the notes'], ['Look alike', 'two cases that look alike and differ in one way that matters'],
          ['Two examples', 'two examples the notes give of one thing']],
    ripple: [['Remove one', 'one part is taken away; what happens to the others'], ['Add more', 'one thing increases; follow it two steps along'],
          ['Hidden link', 'include a quantity only reached through another one']],
    wordparts: [['Key term', 'the day\'s most important term built from roots'], ['Family of words', 'a term that shares a root with another key word'],
          ['Prefix that flips', 'a term whose prefix changes the meaning (endo-/exo-)']],
    grid: [['Two look-alikes', 'two or three things learners mix up, on the features that tell them apart'],
          ['Then and now', 'the same features for two times or places'], ['Types of one thing', 'the kinds the notes name, side by side']],
    whystep: [['Worked calculation', 'a short calculation from the notes, each step with its rule'],
          ['Run the procedure', 'a procedure or algorithm run on one small example'], ['Explain a result', 'a chain of reasoning from a cause to a result']],
    readchart: [['Most or least', 'tap the highest or lowest, then what it shows'], ['The trend', 'tap a point, then the overall pattern'],
          ['Compare two', 'tap one bar, then how it compares with another'], ['Explain a jump', 'tap a point, then what could explain it']]
  };
  /* Subjects whose cards need different angles. */
  var VERSIONS_BY = {
    language: {
      mcq: [['Word in a sentence', 'what a word means in this sentence'], ['Right form', 'pick the form that fits the sentence'],
            ['Best reply', 'which answer fits what someone says'], ['Say it', 'pick the correct translation'], ['Correct sentence', 'which sentence has no mistake']],
      fill: [['Verb form', 'the verb form that fits'], ['Word from context', 'the word the sentence needs'],
             ['Article or ending', 'the article or agreement that fits'], ['Question word', 'the word that asks the question']],
      matchpairs: [['Word and meaning', 'words to meanings'], ['Question and answer', 'questions to replies'],
             ['Opposites', 'words to their opposites'], ['Phrase and moment', 'phrases to when you say them']]
    },
    cs: {
      mcq: [['What it prints', 'give a few lines of code; ask what they output'], ['Pick the line', 'which line does the job described'],
            ['Change one thing', 'what happens if a line or value changes'], ['Why this way', 'why code is written like this'], ['Two ways', 'how two approaches differ']],
      errorspot: [['Off by one', 'a loop or index goes one too far or short'], ['Wrong condition', 'an "if" tests the wrong thing'],
            ['Wrong variable', 'one line uses the wrong name'], ['Wrong start', 'a value starts at the wrong number']]
    },
    history: {
      mcq: [['Cause', 'why something happened'], ['Effect', 'what it led to'], ['Their point of view', 'what a person or group then would have thought'],
            ['Turning point', 'which moment changed things most, as the notes tell it'], ['Two groups', 'how two groups differed'], ['New evidence', 'which idea in the notes a new piece of evidence supports']],
      fill: [['Who or what', 'the blank is a person, place or event'], ['Cause', 'the blank completes why it happened'],
             ['Result', 'the blank is what it led to'], ['Key term', 'the blank is the term the sentence defines']]
    },
    english: {
      mcq: [['Name the technique', 'a new line; ask which technique it uses'], ['Effect of wording', 'what a word choice does'],
            ['Correct sentence', 'which sentence is written correctly'], ['Fix it', 'which change repairs a sentence'], ['Apply it', 'use the rule on a new sentence']]
    }
  };
  function versionsFor(type, subjectType) {
    var by = VERSIONS_BY[subjectType];
    return (by && by[type]) || VERSIONS[type] || null;
  }
  /* The types in the order the schema lists them, from a list or from the
     schema text itself (the older fallback mixes are hand-written strings). */
  function versionTypes(typesOrSchema) {
    if (typeof typesOrSchema === 'string') {
      var out = [], m, re = /"type":"([a-z]+)"([^{}]*)/g;
      while ((m = re.exec(typesOrSchema))) {
        var variant = /"mode":"claim"/.test(m[2]) ? ':claim' : '';
        out.push(m[1] + variant);
      }
      return out;
    }
    return noDrawn(typesOrSchema || []);
  }
  /* The block the day prompt carries. day counts from 1. '' for maths. */
  function versionPlan(typesOrSchema, day, subjectType) {
    if (subjectType === 'math') return '';
    var types = versionTypes(typesOrSchema), count = {}, used = {}, lines = [], i;
    var d = Math.max(1, Math.floor(day) || 1);
    for (i = 0; i < types.length; i++) {
      var t = String(types[i]).split(':')[0];
      if (String(types[i]).indexOf(':') === -1) count[t] = (count[t] || 0) + 1;
    }
    for (i = 0; i < types.length; i++) {
      if (String(types[i]).indexOf(':') !== -1) continue;
      var type = types[i], list = versionsFor(type, subjectType);
      if (!list) continue;
      var n = used[type] || 0; used[type] = n + 1;
      var v = list[((d - 1) * count[type] + n) % list.length];
      lines.push('Question ' + (i + 1) + ' (' + type + ') - ' + v[0] + ': ' + v[1] + '.');
    }
    if (!lines.length) return '';
    return '\nVERSIONS - give these questions these angles, so no two read alike. Keep each type\'s JSON shape. ' +
      'Stay inside the notes and this subject; if the notes cannot support an angle, write that question the plain way. ' +
      'True/false answers must not all be the same.\n' + lines.join('\n') + '\n';
  }
  /* For the mid-session top-up, which has no fixed slots: a few angle names
     per type, a different set each time it is called. */
  function versionHint(types, subjectType, seed) {
    if (subjectType === 'math') return '';
    var seen = {}, parts = [], i, k, s = Math.max(0, Math.floor(seed) || 0);
    for (i = 0; i < (types || []).length && parts.length < 5; i++) {
      var t = String(types[i]).split(':')[0], list = versionsFor(t, subjectType);
      if (!list || seen[t]) continue;
      seen[t] = 1;
      var names = [];
      for (k = 0; k < 3 && k < list.length; k++) names.push(list[(s + k) % list.length][0].toLowerCase());
      parts.push(t + ': ' + names.join(', '));
    }
    return parts.length ? 'Vary the ANGLE, not just the wording, between questions of one type - ' + parts.join('; ') + '.\n' : '';
  }

  window.SFQuestions = {
    versionPlan: versionPlan,
    versionHint: versionHint,
    versionsFor: versionsFor,
    VERSIONS: VERSIONS,
    VERSIONS_BY: VERSIONS_BY,
    qtpl: qtpl,
    buildQuestionSchema: buildQuestionSchema,
    QTYPE_NAME: QTYPE_NAME,
    tallyFor: tallyFor,
    scText: scText,
    sanitizeDayQuestions: sanitizeDayQuestions,
    lintQuestion: lintQuestion,
    lintDay: lintDay,
    repairJSON: repairJSON
  };
})();
