/* LESSON IN BITES (Dec 2026). How a study day teaches: 4 to 6 small screens,
   each one thing to look at, one or two sentences, one quick question.

   A Korean-speaking adult read the old lesson pages through the translator
   and was lost: school words used before they were explained, no example until
   the last page, nothing to do. The research and the reasons are in
   docs/teaching-design.md; the design is docs/superpowers/specs/
   2026-12-29-lesson-in-bites-design.md.

   This file knows the ORDER each kind of topic is taught in, writes the
   prompts, checks what comes back, and draws one bite. It touches no page.
   app.html writes lessons with it, lesson.html shows them. A day with no
   `bites` is an ordinary lesson and never reaches this file. */
(function (root) {
  'use strict';

  var WRITE_MIN = 4, KEEP_MIN = 3, MAX = 7;

  /* ── small tools ──────────────────────────────────────────────────── */
  function s(v) { return typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\s+/g, ' ').trim() : ''; }
  function arr(v) { return Object.prototype.toString.call(v) === '[object Array]' ? v : []; }
  function esc(t) {
    /* "-o" is an ending: a plain hyphen lets the line break after it */
    return s(t).replace(/(^|\s)-(?=[a-z\u00c0-\u024f])/gi, '$1\u2011').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function words(t) { return s(t).toLowerCase().replace(/[^a-z0-9\u00c0-\uffff]+/g, ' ').trim(); }
  function has(hay, term) { return (' ' + words(hay) + ' ').indexOf(' ' + words(term) + ' ') > -1; }
  /* "chloroplasts" uses the word chloroplast */
  function uses(hay, term) { var w = words(term); return !!w && (has(hay, w) || has(hay, w + 's') || has(hay, w + 'es')); }

  /* ── the ten things a bite can show ───────────────────────────────── */
  var LOOKS = {
    scene: '{"is":"scene","text":"1-2 short sentences: a named person or thing in one real moment"}',
    pair: '{"is":"pair","left":{"label":"","text":""},"right":{"label":"","text":""}}  two things side by side that differ in ONE way',
    flow: '{"is":"flow","in":["",""],"out":[""]}  what goes in, what comes out, 1-3 each, 1-3 words each',
    event: '{"is":"event","date":"","who":"","did":""}  one thing that happened',
    lines: '{"is":"lines","from":"","move":"","to":""}  one line of working, the move in words, the next line. The app COVERS "to" until they answer, so the check asks for it',
    bars: '{"is":"bars","bars":[{"label":"1/2","parts":2,"filled":1}]}  1-3 bars of the same length cut into equal parts; the app draws them',
    text: '{"is":"text","text":"2-4 sentences to read","marks":["words copied exactly from text to highlight"]}',
    talk: '{"is":"talk","lines":[{"said":"","means":""}]}  1-3 real sentences in the language being learned, with meaning',
    table: '{"is":"table","cols":["",""],"rows":[["",""]]}  2-3 columns, 2-5 rows',
    code: '{"is":"code","code":["",""],"prints":""}  2-6 short lines and exactly what they print. The app COVERS "prints" until they answer, so the check asks for it'
  };

  /* ── the orders ───────────────────────────────────────────────────────
     `cut`: each bite needs the one before it, so when one is bad the lesson
     ends there. Otherwise the bad one is simply left out. */
  var ORDERS = {
    works: { name: 'HOW SOMETHING WORKS', cut: 1, looks: ['pair', 'flow', 'scene'],
      order: 'Bite 1: something the learner can see happen, and the puzzle in it. Bite 2: what goes in and what comes out. Then ONE step of the process per bite, in order, each caused by the one before. Last bite: change ONE thing; the check asks what happens.' },
    method: { name: 'A METHOD', cut: 1, looks: ['lines', 'table', 'scene'],
      order: 'Bite 1: one real problem and what we are looking for. Then solve THAT SAME problem, one move per bite, no move skipped: each "from" is the "to" of the bite before. Then check the answer. Last bite: a NEW problem of the same kind with every move done except the last; the check asks for the last move, and nothing else in the bite gives it.' },
    doing: { name: 'HOW TO DO SOMETHING', cut: 1, looks: ['scene', 'pair', 'table', 'flow'],
      order: 'Bite 1: one real job and how it looks when it is done right. Then do THAT SAME job, one step per bite, in order: what you do, and the sign that the step went well. Last bite: a NEW job of the same kind where something is wrong or missing; the check asks what to do.' },
    story: { name: 'A STORY WITH CAUSES', cut: 1, looks: ['event', 'pair', 'scene'],
      order: 'Bite 1: who the people were and what each side wanted. Then ONE event per bite in date order; "say" tells what it made the other side do next, and does not repeat the event. Last bite: step back; the check asks which cause mattered and why.' },
    idea: { name: 'AN IDEA THAT DECIDES CASES', looks: ['scene', 'pair', 'table'],
      order: 'Bite 1: an everyday case with a named person and real amounts or actions; the idea is NOT named. Bite 2: the same case; now name the idea by pointing at it. Bite 3: a very different case, same idea. Bite 4: a case that LOOKS like it but is not, and why. Last bite: a new case; the check asks the learner to decide.' },
    reading: { name: 'READING CLOSELY', looks: ['text', 'pair'],
      order: 'Bite 1: a short text and one easy question about it. Then the method, ONE move per bite, each done out loud on THAT SAME text: repeat the text and "mark" the words the move uses. Last bite: a NEW short text; the learner makes the move.' },
    language: { name: 'USING A LANGUAGE', cut: 1, looks: ['talk', 'table'],
      order: 'Bite 1: a tiny real exchange with its meaning; nothing explained. Bite 2: two forms side by side so the learner sees what changed. Bite 3: the pattern, in a small table copied from the notes. Then the learner uses it on a new word. Options are in the language being learned from bite 2 on.' },
    grammar: { name: 'HOW SENTENCES WORK', looks: ['pair', 'text'],
      order: 'Bite 1: two sentences side by side, one that works and one that does not; the check asks which reads right. Bite 2: point at the exact place that is different and say what it does. Then one fix per bite, each done on a real sentence. A rule name comes only after the learner has seen the thing. Last bite: a NEW sentence; the check asks for the fixed sentence.' },
    facts: { name: 'FACTS TO REMEMBER', looks: ['table', 'pair', 'scene'],
      order: 'Bite 1: the whole set and why it belongs together. Then two or three facts per bite, each tied to something the learner already knows. Last bite: a scene that needs one fact from bite 2 or 3; the check asks for that fact, and nothing in the bite says it.' }
  };
  /* A later day of the same plan. */
  var PASSES = {
    again: { name: 'ONE THEY HAVE SEEN BEFORE',
      order: 'They have had this part already, so teach nothing from the start again. Bite 1: a small puzzle; the check asks for the main idea from memory. Every bite after it is a NEW case they have not seen: something goes wrong, something is missing, or two things are easy to mix up. "say" explains the case, not the basics. If today\'s part still holds something the ALREADY TAUGHT list does not name, use a bite for it and explain it as new.' },
    'final': { name: 'THE LAST DAY',
      order: 'The parts have all been taught, so introduce nothing. Each bite puts TWO parts of the notes together: how one changes the other, or which of the two explains a new case. Last bite: one case that needs three parts.' }
  };
  var MATH_FINAL = { name: 'THE LAST DAY: WHICH METHOD FITS',
    order: 'The methods have all been taught, so introduce nothing. Every bite is a DIFFERENT new problem from the notes\' kinds, in "lines": "from" is the problem, "move" says only what we want, "to" is the line after the right first move. The check asks which first move fits. "say" tells what in the problem gives the choice away. Never two bites in a row with the same method.' };

  /* What to look at first and where beginners go wrong: one row for each
     premade subtopic (docs/teaching-design.md section 5). [order, first, lost, extra looks] */
  var ROWS = {
    'science/life': ['works', 'something you can see a living thing do', 'meeting the names of parts before what the parts do'],
    'science/physical': ['works', 'an everyday push, drop, mix or melt', 'meeting the formula before the idea'],
    'science/earth': ['works', 'one real place you could stand and look at', 'huge times and sizes with nothing to compare them to'],
    'english/reading': ['reading', 'four sentences to read', 'being told to find the main idea without being shown how'],
    'english/grammar': ['grammar', 'two sentences, one that works', 'rule names with no sentence to see them in'],
    'english/literature': ['reading', 'one striking line', 'a list of device names'],
    'history/civics': ['idea', 'one person\'s case, or a rule being used', 'big words such as "representation" with no example, and a school as the case: a public school is a special, mixed case, so use a mayor, the police or a law, and a shop or a parent as the one the rule does not cover'],
    'history/social': ['story', 'one family or one worker', '"the economy" doing things by itself'],
    'history/era': ['story', 'who wanted what', 'a list of dates with no because'],
    'geography/physical': ['works', 'one real place that shows it', 'everyday meanings of technical words'],
    'geography/human': ['story', 'one city or one family', 'one case taken as the whole country'],
    'geography/maps': ['doing', 'a small map of somewhere ordinary, told in words', 'symbols and scale at the same time'],
    'psychology/methods': ['doing', 'one study told as a story', 'variables named with no study to point at'],
    'psychology/bioCog': ['works', 'a thing your own mind just did', 'names of brain parts first'],
    'psychology/social': ['idea', 'a short scene between people', 'similar terms that are never compared'],
    'economics/personal': ['idea', 'a decision with real amounts', 'advice with no decision attached'],
    'economics/macro': ['works', 'one shop or one wage, then the country', 'country-size words first'],
    'economics/micro': ['idea', 'a choice between two things', 'the graph before the behaviour it draws'],
    'cs/programming': ['method', 'three lines of code: what will they print?', 'having to write code before being able to read it', ['code']],
    'cs/algorithms': ['method', 'a row of cards being sorted or searched', 'code before the idea', ['code']],
    'cs/systems': ['works', 'one message or one file making its trip', 'short forms made of letters'],
    'language/grammar': ['language', 'two real sentences that differ in one ending', 'a full table on the first screen'],
    'language/reading': ['language', 'a two-line exchange', 'looking up every word'],
    'language/vocab': ['facts', 'three words that belong together, used in real sentences', 'a list of twenty words', ['talk']],
    'arts/theory': ['idea', 'the sound or the keys, then the symbol', 'symbols with no sound'],
    'arts/history': ['reading', 'one work: what do you see or hear?', 'dates and movements first', ['scene', 'pair']],
    'arts/craft': ['doing', 'the finished step, then how it is done', 'several techniques at once'],
    'arts/appreciation': ['reading', 'two works side by side', 'taste mistaken for analysis', ['scene', 'pair']],
    'health/nutrition': ['idea', 'one real plate or one real label', 'rules with no plate'],
    'health/clinical': ['works', 'one patient\'s sign, then what causes it', 'lists of signs with no cause'],
    'health/wellbeing': ['idea', 'a short everyday scene', 'big promises'],
    'business/accounting': ['method', 'one sale, and the two places it is written', 'debit and credit named before a sale exists'],
    'business/marketing': ['idea', 'two shops that did it differently', 'frameworks as lists'],
    'business/venture': ['idea', 'one tiny business in numbers', 'mistaking sales for profit'],
    'social/law': ['idea', 'a short case: who should win?', 'the rule before any case'],
    'social/ideas': ['idea', 'a hard choice', 'not saying whose view is being described'],
    'social/society': ['idea', 'one custom, seen from inside', 'one example taken as everyone'],
    'practical/rules': ['idea', 'the situation from the driver\'s seat, or from where the learner stands', 'the order of the rule book'],
    'practical/cooking': ['doing', 'the step, and how it looks when it is right', 'times with no sign of done'],
    'practical/trades': ['doing', 'the finished work, then the first move', 'tool names first'],
    'general/study': ['doing', 'the skill used on one real page of notes', 'advice with nothing to use it on']
  };
  /* Maths, by the family sf-mathgen.js names from the title. */
  var MATH = {
    integers: ['a temperature or a bank balance that goes below zero', 'losing the sign'],
    arithmetic: ['one short sum that two people work out differently', 'reading left to right whatever the signs say'],
    numbers: ['a handful of numbers in a small table', 'mixing up factors and multiples'],
    fractions: ['two bars of the same length, cut into different parts', 'treating the top and bottom as two whole numbers', ['bars']],
    decimals: ['two prices', 'reading .45 as bigger than .5 because 45 is bigger than 5'],
    percent: ['a bar cut into equal parts', 'treating the percent as an amount', ['bars']],
    ratios: ['two amounts that grow together, in a small table', 'adding instead of multiplying'],
    systems: ['one real situation with two unknown amounts', 'solving for one letter and stopping'],
    inequalities: ['a real limit, such as money that must last', 'forgetting to turn the sign when dividing by a negative'],
    multistep: ['one equation', 'undoing in the wrong order; doing one side only'],
    exponents: ['the long multiplication written out', 'multiplying the base by the power'],
    radicals: ['a square with a known area', 'halving instead of taking the root'],
    lines: ['a small table of pairs', 'seeing the graph as a picture, not as pairs of numbers'],
    functions: ['a small table: a number in, a number out', 'reading f(x) as f times x'],
    quadratics: ['a rectangle split into parts, as a table', 'losing the middle term'],
    geometry: ['the shape in words with only the lengths that are needed', 'using a formula without seeing what it counts'],
    data: ['"8 out of 20 people"', 'comparing percentages of different wholes', ['bars']],
    probability: ['a bag with a few counters in it', 'comparing chances out of different totals', ['bars']],
    trig: ['a ladder against a wall', 'picking the wrong side for the angle']
  };
  var MATH_ANY = ['one problem', 'undoing in the wrong order, or skipping a line'];
  var MATH_LIKE = { fracadd: 'fractions', compound: 'probability', sequences: 'functions', arithseq: 'functions', geoseq: 'functions' };
  var MIN_FINAL_DAYS = 3;

  /* c: {family, sub, like, kind, material, topic}. One place decides, for a
     premade subtopic (family + sub), a part made from the notes (like, else
     its kind) and maths (topic, from SFMathGen.topicFor). */
  function rowFor(c) {
    c = c || {};
    var fam = s(c.family) || 'general';
    if (fam === 'math') {
      var m = MATH[MATH_LIKE[c.topic] || c.topic] || MATH_ANY;
      return { order: 'method', first: m[0], lost: m[1], extra: m[2] || [] };
    }
    var key = s(c.like) || fam + '/' + s(c.sub), r = Object.prototype.hasOwnProperty.call(ROWS, key) ? ROWS[key] : null;
    var code = fam === 'cs' ? ['code'] : [];
    if (r) return { order: r[0], first: r[1], lost: r[2], extra: r[3] || code };
    var sums = arr(c.material).indexOf('calculation') > -1 || fam === 'cs';
    var by = { mechanism: 'works', procedure: sums ? 'method' : 'doing', facts: 'facts', interpretation: 'reading', application: 'idea', language: 'language' };
    var o = Object.prototype.hasOwnProperty.call(by, s(c.kind)) ? by[s(c.kind)] : 'idea';
    if (fam === 'history' && (o === 'works' || o === 'facts')) o = 'story';
    if (o === 'language' && fam !== 'language') o = fam === 'english' ? 'grammar' : 'facts';
    if (fam === 'language' && o !== 'language') o = o === 'facts' ? 'facts' : 'language';
    return { order: o, first: '', lost: '', extra: o === 'facts' && fam === 'language' ? ['talk'] : code };
  }
  function orderFor(c) { return rowFor(c).order; }

  /* partSeen: an earlier day THAT WAS BUILT taught today's part. The last day
     is only "put it all together" when nothing is being taught for the first
     time - three parts in three days leaves the third part to teach. */
  function passFor(c) {
    if (!c || !c.partSeen) return '';
    if (c.day === c.days && c.days >= MIN_FINAL_DAYS) return 'final';
    return c.family === 'math' ? '' : 'again';
  }

  function planFor(c) {
    var r = rowFor(c), pass = passFor(c), o = ORDERS[r.order];
    var looks = o.looks.concat(r.extra);
    /* a later day may need to show a case the first order had no shape for */
    if (pass && c.family !== 'math') looks = looks.concat(['scene', 'pair']);
    looks = looks.filter(function (x, i) { return looks.indexOf(x) === i; });
    return { order: r.order, pass: pass, looks: looks, first: r.first, lost: r.lost };
  }

  /* ── the prompts ──────────────────────────────────────────────────── */
  var EX = {
    works: '{"look":{"is":"pair","left":{"label":"Lid on","text":"The pot boils in 5 minutes"},"right":{"label":"Lid off","text":"The pot boils in 8 minutes"}},"head":"A lid keeps heat in the pot.","say":"Hot steam carries heat away. A lid stops the steam, so the water gets hot sooner.","word":{"term":"evaporation","means":"water turning into gas"},"check":{"ask":"What carries heat out of the open pot?","options":["The metal","The steam","The lid"],"answer":"The steam","yes":"Yes. Steam leaves, and heat leaves with the steam.","no":"Look at the pot with no lid. Something rises from the water."}}',
    method: '{"look":{"is":"lines","from":"48 min + 25 min","move":"add the minutes","to":"73 min"},"head":"First, add only the minutes.","say":"Minutes go with minutes. The hours can wait for the next step.","word":null,"check":{"ask":"What do 48 and 25 minutes make?","options":["63 min","73 min","83 min"],"answer":"73 min","yes":"Yes. That is more than one hour, so one more step is needed.","no":"Add 40 and 20 first. Then add 8 and 5."}}',
    story: '{"look":{"is":"event","date":"1845","who":"Farmers in Ireland","did":"Lost most of their potatoes to a plant disease"},"head":"Families lost their main food.","say":"Most poor families had no other crop to eat. Many had to leave to find food.","word":{"term":"famine","means":"a time with far too little food"},"check":{"ask":"Why did losing one crop hurt so much?","options":["It was their only food","It was hard to cook","It cost too much"],"answer":"It was their only food","yes":"Yes. With no other crop, there was nothing left to eat.","no":"Think about what else these families could eat."}}'
  };

  function biteRules(looks) {
    return 'EVERY BITE HAS:\n' +
      '- "look": the concrete thing they see BEFORE anything is explained. Facts only, the app draws it. Never a definition. It SHOWS the thing itself: if they must read, count or compare something, its real words are here (never "Alex reads four sentences" without the four sentences). Exactly one of these shapes:\n    ' +
      looks.map(function (k) { return LOOKS[k]; }).join('\n    ') + '\n' +
      '- "head": the one new thing, as a plain sentence of at most 9 words. It says something; it is never just a term.\n' +
      '- "say": 1 or 2 sentences, at most 15 words each, about what is in "look". It ADDS the why. It never repeats what "look" already says.\n' +
      '- "word": the ONE school word this bite needs: {"term":"","means":"under 8 everyday words"}, or null.\n' +
      '- "check": ONE quick question about THIS bite. A person who read the bite gets it right. "ask": at most 14 words. "options": exactly 3, short, about the same length. "answer": the right option, copied exactly. "yes": one short sentence for a right answer. "no": one short hint that says where to look or what to think about. It never contains the answer and never mentions "notes".\n' +
      '  The answer must not be readable in "head" or "look". The other two options are wrong for a clear reason, and are not silly.\n' +
      '\nWORDS: everyday words. Before you finish, read every sentence as a beginner: each school word or short form (like letters that stand for something) must be explained by a "word" in that bite or an earlier one. If a bite would need two, leave one out and say the thing in everyday words. A detail that needs three new words does not belong in this lesson. Name the thing again; do not write "it" or "this" when the name is clearer. No idioms, no wordplay. Sentences must translate cleanly.\n' +
      'TRUE: every fact comes from the notes. Do not make up real events, votes, laws or figures. A made-up person in an everyday case is fine. Work out every sum and check it.\n';
  }
  /* Rights: with only the topic typed, two real lessons said a principal can
     never stop a student's article (Dec 31). Courts have said they often can. */
  var RIGHTS = /amendment|bill of rights|free(?:dom of)? speech|freedom of the press|civil (?:rights|liberties)|constitutional right/i, SCHOOL = /\b(?:schools?|principals?|teachers?|students?|classrooms?)\b/i;
  function caution(c) {
    return RIGHTS.test(s(c.subject) + ' ' + String(c.notes || '').slice(0, 3000) + ' ' + s(c.part)) && !SCHOOL.test(String(c.notes || ''))
      ? 'CAREFUL: these rights limit the GOVERNMENT: use a mayor, the police or a law as the one who may not do it, and a shop, a website or a parent as the one the rule does not cover. Do not mention schools, principals, teachers or students anywhere. The First Amendment has FIVE freedoms: religion, speech, the press, assembly, petition. Never say something is the "only" limit or that there are no limits.\n' : '';
  }
  function source(c) {
    return 'SUBJECT: ' + s(c.subject) + '\n' +
      (c.topicOnly ? 'TOPIC (they typed only this; there are no notes): ' : 'THEIR NOTES (teach only what is here):\n') + String(c.notes || '') + '\n' +
      (c.topicOnly ? 'There are no notes, so keep to what every textbook on this topic agrees on. No figures or dates you are not sure of.\n' : '') + caution(c);
  }
  function taughtLine(c) {
    return c.taught && c.taught.text
      ? '\nALREADY TAUGHT ON EARLIER DAYS (never explain these again, never use these problems again):\n' + c.taught.text + '\n' : '';
  }

  function prompt(c) {
    var p = planFor(c), o = ORDERS[p.order], pass = p.pass ? (c.family === 'math' ? MATH_FINAL : PASSES[p.pass]) : null;
    var later = !pass && c.day > 1 && c.taught && c.taught.text;
    return 'You teach ONE person something new, on a phone. You are writing the LESSON for one study day.\n\n' +
      source(c) +
      '\nDay ' + c.day + ' of ' + c.days + '.' + (c.part ? ' TODAY\'S PART OF THE NOTES: ' + s(c.part) + '\n' : '\n') +
      (c.brief || '') + (c.extra || '') + taughtLine(c) +
      (later ? (c.family === 'math'
        ? 'Today uses the NEXT form of the problem (a minus, a fraction, brackets, bigger numbers), never the first form again.\n'
        : 'Teach the next thing in the notes that this list does not name. At most ONE bite may remind them of an earlier day: never show the same full table, list or example again, and never reuse one of its sentences. Follow the order below for the NEW thing only. Where the notes hold little that is new, use new cases: other words, a mistake to put right, something missing.\n') : '') +
      '\nWrite the lesson as 5 or 6 small BITES. Each bite teaches ONE new thing, then checks it.\n' +
      'THIS TOPIC IS ' + (pass || o).name + '. ' + (pass || o).order + '\n' +
      (p.first && !pass ? 'Look at first: ' + p.first + '\n' : '') +
      (p.lost ? 'For you, not to be said to the learner: beginners go wrong by ' + p.lost + '.\n' : '') +
      '\n' + biteRules(p.looks) +
      'ONE BITE FROM ANOTHER LESSON, to show the size and the tone. Never use its topic:\n' + (EX[p.order] || EX.works) + '\n' +
      '\nAFTER THE BITES:\n' +
      '- "myth": the wrong belief people most often have about this topic. "think": the WRONG belief. "actually": what is TRUE. "because": one sentence of proof from the notes.\n' +
      '- "recap": 3 short sentences that say the whole lesson in order.\n' +
      '- "title": the specific topic, in the notes\' own words. "microTopic": domain › subdomain › topic. "briefing": one plain sentence on what they will be able to do today.\n' +
      (c.dataRule ? c.dataRule : '') +
      '\nTHIS CALL WRITES THE LESSON ONLY. Do NOT write practice questions.\n' +
      'OUTPUT ONLY valid compact JSON in exactly this shape:\n' +
      '{"title":"","microTopic":"","briefing":"","bites":[{"look":{"is":""},"head":"","say":"","word":{"term":"","means":""},"check":{"ask":"","options":["","",""],"answer":"","yes":"","no":""}}],"myth":{"think":"","actually":"","because":""},"recap":["","",""]' +
      (c.dataRule ? ',"data":null' : '') + '}';
  }

  /* The bites as the model wrote them: the answer as words, not a number. */
  function raw(b, n) {
    var o = { n: n, look: b.look, head: b.head, say: b.say, word: b.word, check: { ask: b.check.ask, options: b.check.options, answer: b.check.options[b.check.right] || '', yes: b.check.yes, no: b.check.no } };
    return o;
  }
  function lookPrompt(c, L) {
    return 'You check a short lesson before a learner sees it. You did not write it.\n\n' + source(c) + (c.extra || '') + taughtLine(c) +
      '\nTHE LESSON:\n' + JSON.stringify({ bites: L.bites.map(function (b, i) { return raw(b, i + 1); }), myth: L.myth }) +
      '\n\nFor each bite, work it out for yourself: answer the check from the bite alone, redo any sum, count any votes or items, and compare every fact with ' + (c.topicOnly ? 'what every textbook says' : 'the notes') + '.\n' +
      'Report a bite ONLY for one of these:\n' +
      '- "false": it states something untrue, names the wrong cause or source of something, a sum is wrong, or two parts of the bite contradict each other\n' +
      '- "key": the marked answer is not right, or another option is also right\n' +
      (c.topicOnly ? '' : '- "added": it says a rule, law, date, number or real event that the notes do NOT say, and it could be wrong or change the answer. (Made-up everyday people, prices and small stories are fine.) For each bite list to yourself what it adds to the notes, then ask: is that always true?\n') +
      '- "word": a school word or a short form (letters like ATP) that a beginner would not know is used in "look", "head", "say" or the options, and no "word" in this bite or an earlier one explains it, the ALREADY TAUGHT list does not name it, and the sentence does not explain it either. Name the word in "why". Everyday words are never a problem.\n' +
      '- "way": the teacher\'s own steps are given above and the bites leave one out or change the order\n' +
      '- "unclear": the check cannot be answered from this bite and the ones before it\n' +
      'Style, tone and made-up everyday names are fine. Most lessons have no problems. Report the myth as n:0 if "actually" is untrue or "think" is in fact true.\n' +
      '\nTHIS CALL CHECKS A LESSON.\nOUTPUT ONLY JSON: {"work":["one short line per bite"],"problems":[{"n":1,"kind":"false","why":"under 25 words"}]}';
  }
  var DROP = { 'false': 1, key: 1, added: 1, unclear: 1 }, MEND = { word: 1, way: 1 };
  function readLook(o, L) {
    if (typeof o === 'string') { try { o = JSON.parse(o.slice(o.indexOf('{'), o.lastIndexOf('}') + 1)); } catch (e) { o = null; } }
    var out = [];
    arr(o && o.problems).forEach(function (p) {
      var n = p ? Number(p.n) : NaN, k = s(p && p.kind);
      if (n !== Math.floor(n) || n < 0 || n > L.bites.length || !(DROP[k] || MEND[k])) return;
      out.push({ n: n, kind: k, why: s(p.why).slice(0, 220), mend: !!MEND[k] });
    });
    return out;
  }
  function fixPrompt(c, L, problems) {
    var p = planFor(c), ns = [];
    problems.forEach(function (x) { if (ns.indexOf(x.n) < 0) ns.push(x.n); });
    return 'You repair a short lesson for ONE person learning on a phone. Another teacher found problems in it.\n\n' +
      source(c) + (c.brief || '') + (c.extra || '') + taughtLine(c) +
      '\nTHE LESSON:\n' + JSON.stringify({ bites: L.bites.map(function (b, i) { return raw(b, i + 1); }), myth: L.myth }) +
      '\n\nPROBLEMS:\n' + problems.map(function (x) { return '- ' + (x.n ? 'bite ' + x.n : 'the myth') + ': ' + x.why; }).join('\n') +
      '\n\nRewrite ONLY ' + ns.map(function (n) { return n ? 'bite ' + n : 'the myth'; }).join(', ') + '. Keep its place in the lesson: it still follows the bite before and leads to the bite after. Do not mention the problem.\n\n' +
      biteRules(p.looks) +
      '\nTHIS CALL REPAIRS A LESSON.\nOUTPUT ONLY JSON with the rewritten ones: {"bites":[{"n":1,"look":{"is":""},"head":"","say":"","word":{"term":"","means":""},"check":{"ask":"","options":["","",""],"answer":"","yes":"","no":""}}],"myth":null}';
  }

  /* ── reading what came back ───────────────────────────────────────── */
  function lookText(l) {
    var o = [];
    (function w(v) {
      if (typeof v === 'string' || typeof v === 'number') o.push(String(v));
      else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { if (k !== 'is') w(v[k]); });
    })(l);
    return o;
  }
  function side(x) { return x && typeof x === 'object' ? { label: s(x.label), text: s(x.text) } : { label: '', text: s(x) }; }
  function strs(a, n) { return arr(a).map(s).filter(Boolean).slice(0, n); }
  /* The look in one clean shape, or null when it cannot be drawn. */
  function cleanLook(l) {
    if (!l || typeof l !== 'object') return null;
    var o = { is: s(l.is) }, i;
    if (o.is === 'scene') { o.text = s(l.text); return o.text.length > 9 ? o : null; }
    if (o.is === 'pair') { o.left = side(l.left); o.right = side(l.right); return (o.left.text || o.left.label) && (o.right.text || o.right.label) ? o : null; }
    if (o.is === 'flow') { o['in'] = strs(l['in'], 4); o.out = strs(l.out, 4); return o['in'].length && o.out.length ? o : null; }
    if (o.is === 'event') { o.date = s(l.date); o.who = s(l.who); o.did = s(l.did); return o.did ? o : null; }
    if (o.is === 'lines') { o.from = s(l.from); o.move = s(l.move); o.to = s(l.to); return o.from ? o : null; }
    if (o.is === 'bars') {
      o.bars = arr(l.bars).slice(0, 3).map(function (b) { b = b || {}; return { label: s(b.label), parts: Math.round(Number(b.parts)), filled: Math.round(Number(b.filled) * 100) / 100 }; });
      for (i = 0; i < o.bars.length; i++) if (!(o.bars[i].parts >= 1 && o.bars[i].parts <= 100 && o.bars[i].filled >= 0 && o.bars[i].filled <= o.bars[i].parts)) return null;
      return o.bars.length ? o : null;
    }
    if (o.is === 'text') { o.text = s(l.text); o.marks = strs(l.marks, 6).filter(function (m) { return o.text.indexOf(m) > -1; }); return o.text.length >= 20 ? o : null; }
    if (o.is === 'talk') { o.lines = arr(l.lines).slice(0, 4).map(function (x) { return { said: s(x && x.said), means: s(x && x.means) }; }).filter(function (x) { return x.said; }); return o.lines.length ? o : null; }
    if (o.is === 'table') {
      o.cols = arr(l.cols).slice(0, 4).map(s); o.rows = arr(l.rows).slice(0, 7).map(function (r) { return arr(r).map(s); });
      if (o.cols.length < 2 || !o.rows.length) return null;
      for (i = 0; i < o.rows.length; i++) if (o.rows[i].length !== o.cols.length) return null;
      return o;
    }
    if (o.is === 'code') { o.code = arr(l.code).slice(0, 10).map(function (x) { return String(x == null ? '' : x).replace(/\s+$/, ''); }); o.prints = arr(l.prints).length ? l.prints.map(String).join('\n') : String(l.prints == null ? '' : l.prints).trim(); return o.code.join('') ? o : null; }
    return null;
  }
  function cleanBite(b, rnd) {
    b = b && typeof b === 'object' ? b : {};
    var q = b.check && typeof b.check === 'object' ? b.check : {};
    var ops = arr(q.options).map(function (x) { return s(x).replace(/^[A-Ca-c][).]\s+/, ''); });
    var ans = s(q.answer).replace(/^[A-Ca-c][).]\s+/, ''), right = ops.indexOf(ans), i, j, t;
    if (right < 0) for (i = 0; i < ops.length; i++) if (ops[i].toLowerCase().replace(/[.!]$/, '') === ans.toLowerCase().replace(/[.!]$/, '')) { right = i; break; }
    if (rnd) for (i = ops.length - 1; i > 0; i--) {
      j = Math.floor(rnd() * (i + 1)); t = ops[i]; ops[i] = ops[j]; ops[j] = t;
      if (right === i) right = j; else if (right === j) right = i;
    }
    var w = b.word && typeof b.word === 'object' && s(b.word.term) && s(b.word.means) ? { term: s(b.word.term), means: s(b.word.means) } : null;
    return { look: cleanLook(b.look), head: s(b.head), say: s(b.say), word: w,
             check: { ask: s(q.ask), options: ops, right: right, yes: s(q.yes), no: s(q.no) } };
  }
  function cleanMyth(m) {
    if (!m || typeof m !== 'object') return null;
    var o = { think: s(m.think).replace(/^many people think( that)?:?\s*/i, ''), actually: s(m.actually).replace(/^actually[,:]?\s*/i, ''), because: s(m.because) };
    o.actually = o.actually.charAt(0).toUpperCase() + o.actually.slice(1);
    return o.think.length > 3 && o.actually.length > 3 && o.think !== o.actually ? o : null;
  }
  function all(b) { return [b.head, b.say, b.check.ask].concat(b.check.options, b.look ? lookText(b.look) : []).join(' '); }
  /* A school word used one bite before the bite that explains it: move the
     explanation there, when that bite has room for it. */
  function moveWords(B) {
    B.forEach(function (b, j) {
      if (!b.word) return;
      for (var i = 0; i < j; i++) if (!B[i].word && uses(all(B[i]), b.word.term)) { B[i].word = b.word; b.word = null; return; }
    });
  }
  /* o: {taught:{words:[]}, rnd}. null when the reply holds no bites at all. */
  /* A lesson reply with a bracket in the wrong place. Measured on 11 real
     replies (Dec 31): six had one - "bites" closed after every bite and opened
     again (it PARSES, and only the last bite is left), or one } too many - and
     each cost a whole new 15s lesson. Every piece inside is sound, so pick the
     pieces up. `parse` is the page's repairJSON. Used only when it finds more
     bites than the ordinary parse did. */
  function gather(rawText, got, parse) {
    var t = String(rawText || '').replace(/\]\s*,\s*(?="(?:look|n)"\s*:)/g, ',{'), B = [];   // `}],"look":` where `},{"look":` was meant
    function piece(at) {   // the balanced {...} or [...] that starts at `at`
      var d = 0, q = false, i, ch;
      for (i = at; i < t.length; i++) {
        ch = t[i];
        if (q) { if (ch === '\\') i++; else if (ch === '"') q = false; }
        else if (ch === '"') q = true;
        else if (ch === '{' || ch === '[') d++;
        else if ((ch === '}' || ch === ']') && --d === 0) return t.slice(at, i + 1);
      }
      return '';
    }
    function read(x) { try { return JSON.parse(x); } catch (e) { try { return x[0] === '{' ? parse(x) : null; } catch (e2) { return null; } } }
    function named(key, open) { var m = new RegExp('"' + key + '"\\s*:\\s*(?=\\' + open + ')').exec(t); return m ? read(piece(m.index + m[0].length)) : null; }
    var re = /\{\s*(?:"n"\s*:\s*\d+\s*,\s*)?"look"\s*:/g, m, b;
    while ((m = re.exec(t))) { b = read(piece(m.index)); if (b && b.look && b.check) B.push(b); }
    if (B.length <= arr(got && got.bites).length) return got;
    var str = function (k) { var x = new RegExp('"' + k + '"\\s*:\\s*("(?:[^"\\\\]|\\\\.)*")').exec(t); return x ? s(read(x[1])) : ''; };
    return { title: str('title'), microTopic: str('microTopic'), briefing: str('briefing'), bites: B, myth: named('myth', '{'), recap: named('recap', '['), data: named('data', '{') };
  }
  function clean(L, o) {
    o = o || {};
    if (!L || typeof L !== 'object' || !arr(L.bites).length) return null;
    var known = o.taught ? arr(o.taught.words) : [];
    var B = L.bites.slice(0, MAX).map(function (b) { return cleanBite(b, o.rnd || Math.random); });
    B.forEach(function (b) { if (b.word && known.indexOf(words(b.word.term)) > -1) b.word = null; });
    moveWords(B);
    var out = { title: s(L.title), microTopic: s(L.microTopic), briefing: s(L.briefing), bites: B, myth: cleanMyth(L.myth), recap: strs(L.recap, 4) };
    if (!out.recap.length || falseSums(out.recap.join(' ; ')).length) out.recap = headRecap(B);
    if (L.data) out.data = L.data;
    return out;
  }
  function headRecap(B) {
    var h = B.map(function (b) { return b.head; }).filter(Boolean);
    return h.length > 4 ? [h[0], h[Math.floor(h.length / 3)], h[Math.floor(2 * h.length / 3)], h[h.length - 1]] : h;
  }

  /* ── arithmetic, checked ──────────────────────────────────────────── */
  function plain(t) {
    return String(t).replace(/[−–]/g, '-').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/(\d),(\d{3})\b/g, '$1$2');
  }
  /* "a op b = c" wherever it is written, when it is the whole of the sum:
     "2 + 4 + 6 = 12", "half of 4 + 6 = 8", "7 / 2 = 3 remainder 1" and
     "1/2 + 1/3 = 5/6" are left alone. */
  function falseSums(t) {
    var bad = [], m;
    var re = /(^\s*|[^\w.)\]^*\/+\s-]\s*|([a-z]+)\s+)\$?(-?\d+(?:\.\d+)?)(%?)\s*([-+*\/])\s*\$?(-?\d+(?:\.\d+)?)(%?)\s*=\s*\$?(-?\d+(?:\.\d+)?)(%?)(?![\d.]*(?:[a-z(]|\s*[*\/+^(-]|\s*r(?:em|\b)))/gi;
    t = plain(t).replace(/(\d)\s*x\s*(?=\$?\d)/g, '$1*');
    while ((m = re.exec(t))) {
      if (m[2] && /^(?:of|plus|minus|times|by|and|over|sin|cos|tan|log|ln|sqrt|[a-z])$/i.test(m[2])) continue;
      var a = +m[3], b = +m[6], c = +m[8], o = m[5], pa = m[4] ? a / 100 : a, pb = m[7] ? b / 100 : b, pc = m[9] ? c / 100 : c;
      var dp = (m[8].split('.')[1] || '').length;
      var fits = [[a, b, c], [pa, pb, pc], [a, b, pc]].some(function (v) {
        var r = o === '+' ? v[0] + v[1] : o === '-' ? v[0] - v[1] : o === '/' ? v[0] / v[1] : v[0] * v[1];
        return Math.abs(r - v[2]) < 1e-9 || (dp && Math.abs(r - v[2]) <= 0.501 * Math.pow(10, -dp));
      });
      if (!fits) bad.push(m[0].trim());
    }
    return bad;
  }
  /* One side of an equation at a value of its letter: + - * / ( ) and 2x, 3(x+1). NaN when it is anything else. */
  function valueAt(t, x) {
    var i = 0;
    function atom() {
      var m;
      if (t.charAt(i) === '(') { i++; var v = sum(); if (t.charAt(i) !== ')') return NaN; i++; return v; }
      if (t.charAt(i) === 'x') { i++; return x; }
      if ((m = /^\d+(?:\.\d+)?|^\.\d+/.exec(t.slice(i)))) { i += m[0].length; return +m[0]; }
      return NaN;
    }
    function term() {
      var neg = 1; while (/[+-]/.test(t.charAt(i))) { if (t.charAt(i) === '-') neg = -neg; i++; }
      var v = atom(), c;
      while (i < t.length && v === v) {
        c = t.charAt(i);
        if (c === '*' || c === '/') { i++; var n = /[+-]/.test(t.charAt(i)) ? (i++, t.charAt(i - 1) === '-' ? -atom() : atom()) : atom(); v = c === '*' ? v * n : v / n; }
        else if (c === '(' || c === 'x') v *= atom();
        else break;
      }
      return neg * v;
    }
    function sum() { var v = term(), c; while ((c = t.charAt(i)) === '+' || c === '-') { i++; v = c === '+' ? v + term() : v - term(); } return v; }
    var out = sum();
    return i === t.length ? out : NaN;
  }
  /* The one value that makes a one-letter linear equation true, else null. */
  function solve(eq) {
    var t = plain(s(eq)).replace(/\s+/g, ''), p = t.split('='), letter = t.match(/[a-z]/i);
    if (p.length !== 2 || !letter || t.replace(new RegExp(letter[0], 'g'), '').match(/[a-z^]/i)) return null;
    p = p.map(function (u) { return u.replace(new RegExp(letter[0], 'g'), 'x'); });
    function f(x) { return valueAt(p[0], x) - valueAt(p[1], x); }
    var a = f(0), b = f(1), c = f(2);
    if (!(a === a && b === b && c === c) || Math.abs(c - 2 * b + a) > 1e-9 || Math.abs(b - a) < 1e-9) return null;
    return -a / (b - a);
  }

  /* "4x - 5 = 27, subtract 5 from both sides, 4x = 32": the lines are right and
     the step between them is not. The result the named step really gives, or
     null when the step is not one of these or it is right. */
  function wrongStep(l) {
    var m = /\b(add|subtract|take away|multiply|divide)\b(?:\s+(-?\d+(?:\.\d+)?)\s+(?:to|from)\s+(?:both|each) sides?|\s+(?:both|each) sides?\s+by\s+(-?\d+(?:\.\d+)?))/i.exec(plain(s(l.move)));
    var a = /=\s*(-?\d+(?:\.\d+)?)\s*$/.exec(plain(s(l.from))), z = /=\s*(-?\d+(?:\.\d+)?)\s*$/.exec(plain(s(l.to)));
    /* two moves in one step, or "3/2" and "2x": not one of the simple ones */
    var mv = plain(s(l.move)); if (!m || !a || !z || (mv.match(/\b(?:add|subtract|take away|multiply|divide|then|and)\b/gi) || []).length > 1 || /^\s*[\/a-z(]/i.test(mv.slice(m.index + m[0].length)) && !m[2] || m[2] && new RegExp(m[2].replace('.', '\\.') + '[\\/a-z]', 'i').test(mv)) return null;
    var n = +(m[2] || m[3]), v = +a[1], w = m[1].toLowerCase(), r = w === 'add' ? v + n : w === 'multiply' ? v * n : w === 'divide' ? v / n : v - n;
    return Math.abs(r - z[1]) < 1e-6 ? null : Math.round(r * 1000) / 1000;
  }

  /* Letters that stand for something, used before they are explained. The
     second look misses these about half the time; a pattern does not. */
  var KNOWN = /^(US|USA|UK|EU|UN|TV|PM|AM|OK|ID|PC|BC|BCE|CE|AD|GPS|NASA|ATM|PE|DJ|DVD|USB|WWI|WWII|AND|OR|NOT|IF|NO|YES|ALL|THE|IS|IN|TO|ON|IT|A|I)$/;
  function shortForms(b, c) {
    var o = [], l = b.look || {}, t = [b.head, b.say, b.check.ask].concat(b.check.options);
    if (c && c.family === 'math') return o;
    if (l.is !== 'code' && l.is !== 'talk') t = t.concat(lookText(l));
    (t.join(' . ').match(/\b[A-Z]{2,5}\b/g) || []).forEach(function (w) {
      if (!KNOWN.test(w) && !/^[IVXLC]+$/.test(w) && o.indexOf(w) < 0 && !new RegExp('\\(' + w + '\\)|\\b' + w + ' ?\\(').test(t.join(' '))) o.push(w);
    });
    /* a sentence shouted in capitals is not five short forms */
    return o.length > 3 ? [] : o;
  }

  /* hard: the bite must not be shown. mend: worth one repair, never worth
     losing the bite. soft: for the tests only. c: the prompt's context. */
  function faults(L, c) {
    var hard = [], mend = [], soft = [], seen = [], known = c && c.taught ? arr(c.taught.words) : [];
    var asked = c && c.taught ? arr(c.taught.asks) : [], shown = c && c.taught ? arr(c.taught.rows) : [];
    if (L.bites.length < WRITE_MIN) soft.push({ n: 0, why: 'only ' + L.bites.length + ' bites' });
    L.bites.forEach(function (b, i) {
      var n = i + 1, q = b.check, op = q.options, txt = [b.head, b.say, q.ask, q.yes, q.no].concat(op, b.look ? lookText(b.look) : []);
      function h(why) { hard.push({ n: n, why: why }); }
      function f(why) { soft.push({ n: n, why: why }); }
      if (!b.look) h('"look" is missing or not one of the shapes');
      if (!b.head || !b.say) h('"head" or "say" is empty');
      if (!q.ask) h('there is no question');
      if (c && caution(c) && SCHOOL.test(all(b) + ' ' + q.yes + ' ' + q.no)) h('it uses a school, a teacher or a student: use a mayor, the police or a law, and a shop, website or parent, and do not mention schools');
      if (op.length !== 3) h('there must be exactly 3 options, not ' + op.length);
      if (op.some(function (x, k) { return !x || op.indexOf(x) !== k; })) h('two options are the same, or one is empty');
      if (q.right < 0) h('"answer" is not one of the options');
      txt.forEach(function (t) { falseSums(t).forEach(function (x) { h('this sum is wrong: ' + x); }); });
      if (b.look && b.look.is === 'lines' && b.look.to) {
        var a = solve(b.look.from), z = solve(b.look.to);
        if (a !== null && z !== null && Math.abs(a - z) > 1e-6) h('"' + b.look.to + '" does not follow from "' + b.look.from + '"');
        var ws = wrongStep(b.look);
        if (ws !== null) h('the step "' + b.look.move + '" is wrong: it would give ' + ws + ', not "' + b.look.to + '"');
        var fl = plain(b.look.from).toLowerCase().replace(/\s+/g, ' ').trim(), tl = plain(b.look.to).toLowerCase().replace(/\s+/g, ' ').trim();
        if (fl.length > 5 && (tl === fl || tl.slice(-fl.length - 1) === ' ' + fl || tl.slice(-fl.length - 2) === ': ' + fl)) h('"from" already shows the line that "to" should bring');
      }
      if (asked.indexOf(same(q.ask)) > -1) mend.push({ n: n, why: 'an earlier day already asked "' + q.ask + '": use another word, number or case', mend: true });
      if (rowsOf(b.look).filter(function (r) { return r.some(function (x) { return shown.indexOf(x) > -1; }); }).length > 2) mend.push({ n: n, why: 'an earlier day already showed this table: show new cases, not the same rows', mend: true });
      if (b.word) seen.push(b.word.term + ' ' + b.word.means);
      shortForms(b, c).forEach(function (w) {
        if (!has(seen.join(' '), w) && !has(known.join(' '), w)) mend.push({ n: n, why: 'a beginner does not know what ' + w + ' stands for: explain it, or say the thing in everyday words', mend: true });
      });
      if (b.head.split(' ').length > 11) f('long heading');
      if (b.say.split(/[.!?]\s+/).some(function (z) { return z.split(' ').length > 19; })) f('long sentence');
      L.bites.forEach(function (d, j) { if (j > i && d.word && uses(all(b), d.word.term)) f('uses "' + d.word.term + '" before bite ' + (j + 1) + ' explains it'); });
      var ans = q.right < 0 ? '' : op[q.right];
      if (ans.length > 3 && has(q.no, ans)) f('the hint gives the answer');
      var cov = b.look && (b.look.is === 'lines' ? b.look.to : b.look.is === 'code' ? b.look.prints : '');
      var vis = [b.head].concat(b.look ? lookText(b.look).filter(function (x) { return x !== cov; }) : []).join(' ');
      if (ans && has(vis, ans) && op.filter(function (x) { return has(vis, x); }).length === 1) f('the answer is printed above');
    });
    if (L.myth && c && caution(c) && SCHOOL.test([L.myth.think, L.myth.actually, L.myth.because].join(' '))) hard.push({ n: 0, why: 'do not mention schools or students' });
    if (L.myth) [L.myth.think, L.myth.actually, L.myth.because].forEach(function (t, k) { if (k) falseSums(t).forEach(function (x) { hard.push({ n: 0, why: 'this sum is wrong: ' + x }); }); });
    return { hard: hard, mend: mend, soft: soft };
  }

  function applyFix(L, o, opt) {
    opt = opt || {};
    var out = JSON.parse(JSON.stringify(L)), done = [];
    arr(o && o.bites).forEach(function (b) {
      var n = b ? Number(b.n) : 0;
      if (n !== Math.floor(n) || n < 1 || n > out.bites.length || done.indexOf(n) > -1) return;
      var nb = cleanBite(b, opt.rnd || Math.random);
      if (!nb.look || !nb.head) return;
      out.bites[n - 1] = nb; done.push(n);
    });
    var m = o && cleanMyth(o.myth);
    if (m && opt.myth) { out.myth = m; done.push(0); }
    moveWords(out.bites);
    out.fixed = done;
    return out;
  }

  /* problems: what is still wrong. Leaves the bad bites out, or ends the
     lesson before the first one when the next bites stand on it. null when
     fewer than three are left. */
  function settle(L, problems, order) {
    var bad = {}, out = JSON.parse(JSON.stringify(L)), before = out.bites.length, B;
    delete out.fixed;
    problems.forEach(function (p) { if (!p.mend) bad[p.n] = 1; });
    if (bad[0]) out.myth = null;
    B = out.bites;
    if (ORDERS[order] && ORDERS[order].cut) {
      for (var i = 0; i < B.length; i++) if (bad[i + 1]) { B = B.slice(0, i); break; }
    } else {
      var orphan = null;
      B = B.filter(function (b, k) {
        if (bad[k + 1]) { orphan = b.word || orphan; return false; }
        /* its word goes with it: hand it to the next bite that needs it */
        if (orphan && !b.word && uses(all(b), orphan.term)) { b.word = orphan; orphan = null; }
        return true;
      });
    }
    if (B.length < KEEP_MIN) return null;
    out.bites = B;
    /* the recap would describe steps that are gone */
    if (B.length !== before) out.recap = headRecap(B);
    return out;
  }

  /* ── what the rest of the app reads ───────────────────────────────────
     The deck, the matching card, the tutor, the top-up and the results all
     read the old lesson fields. They are filled from the bites, so none of
     them had to change. */
  function derive(d, order) {
    var B = arr(d.bites);
    d.content = arr(d.recap).join(' ') || headRecap(B).join(' ');
    d.keyTerms = []; d.concepts = [];
    B.forEach(function (b) {
      if (!b.word) return;
      d.keyTerms.push({ term: b.word.term, definition: b.word.means });
      d.concepts.push({ name: b.word.term, definition: b.word.means, why: b.say });
    });
    d.steps = ORDERS[order] && ORDERS[order].cut && order !== 'language'
      ? B.map(function (b) { return { step: '', action: b.head, why: b.say }; }) : [];
    d.misconceptions = d.myth ? [{ believe: d.myth.think, actually: d.myth.actually, why: d.myth.because }] : [];
    return d;
  }

  function linesOf(d) {
    var o = [];
    arr(d && d.bites).forEach(function (b) { if (b && b.look && b.look.is === 'lines') { o.push(b.look.from); if (b.look.to) o.push(b.look.to); }
      /* an equation in a table or a story is just as used up */
      else if (b && b.look) lookText(b.look).forEach(function (t) {
        String(t).replace(/(?:^|[^A-Za-z\d])((?:\d*[a-z](?![A-Za-z])|[\d.\s()+\u2212*\u00d7\/\u00f7-])+=\s*-?[\d.\/]*\d)/g, function (m, eq) { if (/[a-z]/.test(eq) && /[^a-z\s]/.test(eq.split('=')[0])) o.push(s(eq)); return m; });
      });
    });
    return o;
  }
  /* days: the ones already built. */
  function taughtFrom(days) {
    var text = [], list = [];
    arr(days).forEach(function (d) {
      if (!d) return;
      var kt = arr(d.keyTerms).map(function (k) { return s(k && (k.term || k.name) || k); }).filter(Boolean);
      kt.forEach(function (k) { list.push(words(k)); });
      var heads = arr(d.bites).map(function (b) { return s(b && b.head); }).filter(Boolean);
      var ls = linesOf(d).filter(function (x, i, a) { return a.indexOf(x) === i && !/^\s*[a-z]\s*=/.test(x); }).slice(0, 8);
      text.push(('- Day ' + (d.day || text.length + 1) + ', ' + s(d.title) + ': ' + (heads.join(' ') || s(d.content))).slice(0, 380) +
        (kt.length ? ' Words: ' + kt.join(', ').slice(0, 160) + '.' : '') + (ls.length ? ' Problems: ' + ls.join('; ').slice(0, 160) + '.' : ''));
    });
    var B = []; arr(days).forEach(function (d) { B = B.concat(arr(d && d.bites)); });
    return { text: text.slice(-10).join('\n'), words: list,
             asks: B.map(function (b) { return same(b && b.check && b.check.ask); }).filter(Boolean),
             rows: B.reduce(function (o, b) { return o.concat.apply(o, rowsOf(b && b.look)); }, []) };
  }
  /* For the call that writes the practice questions. */
  function context(d) {
    var B = arr(d.bites); if (!B.length) return '';
    var ls = linesOf(d);
    return 'The lesson taught, one small step at a time:\n' + B.map(function (b, i) {
      return (i + 1) + '. ' + b.head + (b.word ? ' (new word: ' + b.word.term + ' = ' + b.word.means + ')' : ''); }).join('\n') + '\n' +
      'It already asked these quick checks. Do not ask them again; ask what they make possible:\n' +
      B.map(function (b) { return '- ' + b.check.ask + (b.look && b.look.code ? ' [' + arr(b.look.code).join(' ; ').slice(0, 160) + ']' : ''); }).join('\n') + '\n' +
      (ls.length ? 'Worked in the lesson, so never use these as questions: ' + ls.join('; ').slice(0, 500) + '\n' : '') +
      'Use the words the lesson used. A school word it did not explain must not be needed to answer.\n';
  }
  /* A table's rows as " yo|o yo|hablo ", to tell when a later day shows the same one. */
  function rowsOf(l) { return l && l.is === 'table' ? arr(l.rows).map(function (r) { return arr(r).slice(1).map(function (x) { return same(arr(r)[0]) + '|' + same(x); }); }) : []; }
  function same(t) { return plain(s(t)).replace(/\s+/g, '').toLowerCase(); }
  /* A practice equation the lesson has already worked (invariant 7). */
  function clash(d, eq) {
    var k = same(eq); if (!k) return false;
    return linesOf(d).some(function (x) { return same(x) === k; });
  }

  /* A saved plan can be older than these rules, or damaged. */
  function usable(d) {
    var out = [];
    arr(d && d.bites).forEach(function (b) {
      if (!b || typeof b !== 'object' || !b.check || typeof b.check !== 'object') return;
      var q = b.check, op = arr(q.options), l = cleanLook(b.look);
      if (!l || !s(b.head) || !s(q.ask) || op.length !== 3 || !(q.right >= 0 && q.right < 3) || !op.every(function (x) { return !!s(x); })) return;
      out.push({ look: l, head: s(b.head), say: s(b.say), word: b.word && s(b.word.term) ? { term: s(b.word.term), means: s(b.word.means) } : null,
                 check: { ask: s(q.ask), options: op.map(s), right: q.right, yes: s(q.yes), no: s(q.no) } });
    });
    return out.length >= KEEP_MIN ? out : [];
  }

  /* ── drawing one bite ─────────────────────────────────────────────────
     o: {subject, lang: the studied language's code or '', before: [earlier
     looks], n: index}. st: {open, back, miss:[], done, seen}. The page's own
     functions: sfBite('open'|'back'), sfBitePick(i). */
  function ico(t, o) {
    var I = root.SFIcons, n = '';
    if (o && o.subject === 'math') return '';   // an "=" beside a sentence about an equation says nothing
    try { n = I ? I.match(t, o && o.subject) || '' : ''; } catch (e) { n = ''; }
    /* "slope" of a volcano is not a maths f; a honeycomb's cells are not body cells */
    if (n === 'function' || (n === 'cell' && /\b(?:honey\w*|hive\w*|bees?|wax|batter\w+|phones?|prison|jail|table|spreadsheet)\b/i.test(t))) n = '';
    return n ? '<svg class="bt-ico" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">' + I.markup(n, 20, 20, 38, '#2a52d4', '#c9d8fb') + '</svg>' : '';
  }
  function studied(o) { return o && o.lang ? ' class="sft-keep" translate="no" lang="' + esc(o.lang) + '"' : ''; }
  /* ax + b = c with small whole numbers, as two bars of the same length. */
  function tape(eq) {
    var m = /^(\d?)([a-z])(?:\+(\d{1,3}))?=(\d{1,3})$/i.exec(plain(s(eq)).replace(/\s+/g, '')), x = solve(eq);
    if (!m || x === null || x <= 0 || x !== Math.floor(x) || x > 60) return '';
    var a = +(m[1] || 1), b = +(m[3] || 0), top = '', i;
    if (a > 6 || (a === 1 && !b)) return '';
    for (i = 0; i < a; i++) top += '<i class="bt-x" style="flex:' + x + ' 1 0">' + esc(m[2]) + '</i>';
    if (b) top += '<i class="bt-n" style="flex:' + b + ' 1 0">' + b + '</i>';
    return '<div class="bt-tape" aria-hidden="true"><div>' + top + '</div><div><i class="bt-t">' + m[4] + '</i></div></div>';
  }
  /* "3x = 12" is never translated; "Cash sale: $200" is words. */
  function numLine(cls, t) {
    var w = /[a-z\u00c0-\uffff]{3,}/i.test(t);
    return '<p class="' + cls + (w || t.length > 26 ? ' is-words"' : '"') + (w ? '' : ' translate="no"') + '>' + esc(t) + '</p>';
  }
  var DRAW = {
    scene: function (l, st, o) { return ico(l.text, o) + '<p class="bt-scene">' + esc(l.text) + '</p>'; },
    pair: function (l, st, o) {
      var a = ico(l.left.label + ' ' + l.left.text, o), b = ico(l.right.label + ' ' + l.right.text, o), both = a && b && a !== b;
      function h(x, i) { return '<div class="bt-half">' + (both ? i : '') + (x.label ? '<b>' + esc(x.label) + '</b>' : '') + (x.text ? '<span>' + esc(x.text) + '</span>' : '') + '</div>'; }
      return '<div class="bt-pair">' + h(l.left, a) + h(l.right, b) + '</div>';
    },
    flow: function (l, st, o) {
      function g(a) { return '<div class="bt-g">' + a.map(function (x) { return '<span class="bt-it">' + ico(x, o) + '<span>' + esc(x) + '</span></span>'; }).join('') + '</div>'; }
      return '<div class="bt-flow">' + g(l['in']) + '<svg class="bt-arrow" width="34" height="20" viewBox="0 0 34 20" role="img" aria-label="gives"><path d="M2 10h28M22 3l8 7-8 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' + g(l.out) + '</div>';
    },
    event: function (l, st, o) {
      var past = arr(o && o.before).filter(function (x) { return x && x.is === 'event' && x.date; }).slice(-3);
      return (past.length && l.date ? '<p class="bt-past">' + past.map(function (x) { return '<span>' + esc(x.date) + '</span>'; }).join('') + '<span class="is-now">' + esc(l.date) + '</span></p>'
        : (l.date ? '<b class="bt-date">' + esc(l.date) + '</b>' : '')) + (l.who ? '<span class="bt-who">' + esc(l.who) + '</span>' : '') + '<p class="bt-scene">' + esc(l.did) + '</p>';
    },
    lines: function (l, st) {
      return numLine('bt-from', l.from) + tape(l.from) + (l.move ? '<p class="bt-move">' + esc(l.move) + '</p>' : '') +
        (l.to ? (st.done ? numLine('bt-to', l.to) : '<p class="bt-to is-cov"><span aria-hidden="true">?</span><span class="bt-sr">The next line is covered until you answer.</span></p>') : '');
    },
    bars: function (l) {
      return l.bars.map(function (b) {
        var c = '', i, f;
        for (i = 0; i < b.parts; i++) { f = Math.max(0, Math.min(1, b.filled - i)); c += '<i' + (f === 1 ? ' class="f"' : f > 0 ? ' style="background:linear-gradient(90deg,#3567e0 ' + Math.round(f * 100) + '%,transparent 0)"' : '') + '></i>'; }
        return '<p class="bt-bl">' + esc(b.label) + '</p><div class="bt-bars' + (b.parts > 24 ? ' is-fine' : '') + '" role="img" aria-label="' + esc(b.filled + ' of ' + b.parts + ' equal parts') + '">' + c + '</div>';
      }).join('');
    },
    text: function (l, st, o) {
      var t = l.text, cuts = [], i, at, html = '', p = 0;
      l.marks.forEach(function (m) { at = t.indexOf(m); if (at > -1) cuts.push([at, at + m.length]); });
      cuts.sort(function (a, b) { return a[0] - b[0]; });
      for (i = 0; i < cuts.length; i++) if (cuts[i][0] >= p) { html += esc2(t.slice(p, cuts[i][0])) + '<mark>' + esc2(t.slice(cuts[i][0], cuts[i][1])) + '</mark>'; p = cuts[i][1]; }
      /* On a lesson about English the passage is the example: "I was tired, I
         went to bed" translated is no longer a comma splice. */
      return '<p class="bt-text' + (o && o.english ? ' sft-keep' : '') + '">' + html + esc2(t.slice(p)) + '</p>';
    },
    talk: function (l, st, o) {
      return l.lines.map(function (x) { return '<div class="bt-ln"><p class="bt-said"><span' + studied(o) + '>' + esc(x.said) + '</span></p>' + (x.means ? '<p class="bt-means">' + esc(x.means) + '</p>' : '') + '</div>'; }).join('');
    },
    table: function (l, st, o) {
      return '<table class="bt-table"><thead><tr>' + l.cols.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        l.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td><span' + studied(o) + '>' + esc(x) + '</span></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    },
    code: function (l, st) {
      return '<pre class="bt-code">' + l.code.map(function (x) { return x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }).join('\n') + '</pre>' +
        (l.prints ? '<p class="bt-move">It prints</p>' + (st.done ? '<pre class="bt-code bt-out">' + l.prints.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</pre>'
          : '<p class="bt-to is-cov"><span aria-hidden="true">?</span><span class="bt-sr">What it prints is covered until you answer.</span></p>') : '');
    }
  };
  /* esc() trims, and the pieces of a passage must keep their spaces */
  function esc2(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var TICK = '<svg class="bt-mark" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* A geometry bite shows the shape it is about, drawn to size by
     sf-shapes.js from the numbers the bites have given so far. Never one whose
     side is the answer being asked for. */
  function shapeOf(b, st, o) {
    var SH = typeof window !== 'undefined' ? window.SFShapes : root.SFShapes;
    if (o.subject !== 'math' || !b.look || !SH) return '';
    var looks = arr(o.before).concat([b.look]).map(function (l) { return plain(lookText(l).join('. ')); });
    var about = (s(o.title) + ' ' + b.head + ' ' + looks[looks.length - 1]).toLowerCase(), N = '(\\d+(?:\\.\\d+)?)', U = '\\s*(cm|mm|km|m|in|ft)?\\b';
    /* Both sizes come from ONE look, the latest that gives either: a new
       problem with only "base 10" must not borrow the old height. */
    function find(t, name, letter) {
      var m = new RegExp('\\b' + name + '\\s*(?:=|:|of|is)?\\s*' + N + U, 'i').exec(t) || new RegExp('\\b' + letter + '\\s*=\\s*' + N + U).exec(t);
      return m ? { v: +m[1], u: m[2] || '' } : null;
    }
    function sizes(want) {
      for (var i = looks.length - 1; i >= 0; i--) {
        var got = want.map(function (w) { return find(looks[i], w[0], w[1]); });
        if (got.some(Boolean)) return got;
      }
      return [];
    }
    var kind = /\bcircle/.test(about) ? 'c' : /\btriangle/.test(about) ? 't' : /\brectang/.test(about) ? 'r' : '';
    var p = kind === 't' ? sizes([['base', 'b'], ['height', 'h']]) : kind === 'r' ? sizes([['length', 'l'], ['width', 'w']]) : kind === 'c' ? sizes([['radius', 'r']]) : [];
    if (!p.length || p.some(function (x) { return !x; })) return '';
    var ask = (b.check.options[b.check.right] || '').match(/\d+(?:\.\d+)?/g) || [];
    if (!st.done && p.some(function (x) { return ask.indexOf(String(x.v)) > -1; })) return '';
    var a = p[0].v, h = p[1] && p[1].v, u = ' ' + (p[0].u || p[1] && p[1].u || 'cm');
    try {
      return kind === 't' ? SH.figure('Triangle: base ' + a + u + ', height ' + h + u, { head: 'Area', answer: String(a * h / 2) })
        : kind === 'r' ? SH.figure('Rectangle: length ' + a + u + ', width ' + h + u, { head: 'Area', answer: String(a * h) })
        : SH.figure('Circle: radius ' + a + u, { head: 'Area', answer: Math.round(a * a * 1000) / 1000 + '\u03c0' });
    } catch (e) { return ''; }
  }

  /* ── A REAL PHOTO FOR A STEP (api/photos.js, Jan 2027) ────────────────
     Most steps have none. Kept on the day as d.stepPhotos, by the step's own
     sentence, never its number: a page shows usable(d), which may leave a
     step out. [] means "looked, nothing fits" and is never asked again; a
     failed call is not kept. Shown while the step teaches and gone while it
     asks, so a picture can never be the answer. */
  var NO_PHOTO = { math: 1, language: 1, english: 1, cs: 1 };
  function wikiUrl(u) { return /^https:\/\/(?:[a-z]+\.)?(?:wikimedia|wikipedia)\.org\/[^\s"'<>]+$/.test(String(u || '')); }
  function cleanPhoto(p, head) {
    if (!p || !/^File:[^<>"]{1,240}\.(?:jpe?g|png)$/i.test(String(p.file || '')) || !/^[0-9a-f]{24}$/.test(String(p.sig || '')) || !(p.w > 0 && p.h > 0) || !s(p.credit)) return null;
    return { head: s(head || p.head), file: String(p.file), sig: p.sig, w: Math.round(p.w), h: Math.round(p.h), caption: s(p.caption).slice(0, 90), credit: s(p.credit).slice(0, 110), source: wikiUrl(p.source) ? p.source : '' };
  }
  function photoUrl(p) { return '/api/photos?file=' + encodeURIComponent(p.file) + '&s=' + p.sig; }
  function photoFor(d, b) {
    var hit = arr(d && d.stepPhotos).filter(function (p) { return p && s(p.head) === b.head; })[0];
    return hit ? cleanPhoto(hit) : null;
  }
  function wantsPhotos(d, subject) { return !!(d && d.stepPhotos === undefined && !NO_PHOTO[subject] && usable(d).length); }
  /* Resolves the day's photos, or null when it could not ask. */
  function askPhotos(d, subject) {
    if (!wantsPhotos(d, subject) || typeof fetch === 'undefined') return Promise.resolve(null);
    var B = usable(d), go = root.SFAuth && root.SFAuth.apiFetch ? root.SFAuth.apiFetch : fetch;
    return go('/api/photos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: s(d.title), subject: subject,
      steps: B.map(function (b, i) { return { n: i + 1, look: lookText(b.look).join(' / ').slice(0, 260), head: b.head, say: b.say }; }) }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !Array.isArray(j.photos)) return null;
        return j.photos.map(function (p) { var b = p && B[p.n - 1]; return b ? cleanPhoto(p, b.head) : null; }).filter(Boolean);
      }).catch(function () { return null; });
  }
  function photoHtml(p) {
    if (!p) return '';
    var credit = 'Picture: ' + esc(p.credit);
    return '<figure class="bt-photo"><img src="' + esc(photoUrl(p)) + '" width="' + p.w + '" height="' + p.h + '" alt="' + esc(p.caption) + '" decoding="async" onerror="if(window.sfPhotoGone)sfPhotoGone(this)">' +
      '<figcaption>' + (p.caption ? '<span>' + esc(p.caption) + '</span>' : '') +
      '<small class="sft-keep">' + (p.source ? '<a href="' + esc(p.source) + '" target="_blank" rel="noopener noreferrer">' + credit + '</a>' : credit) + '</small></figcaption></figure>';
  }
  function tell(b) {
    return '<h3 class="bt-head">' + esc(b.head) + '</h3><p class="bt-say">' + esc(b.say) + '</p>' +
      (b.word ? '<p class="bt-word"><small>New word</small><b>' + esc(b.word.term) + '</b><span>' + esc(b.word.means) + '</span></p>' : '');
  }
  function html(b, st, o) {
    o = o || {};
    var fig = shapeOf(b, st, o);
    var q = b.check, asking = st.open && !st.back, out = (fig ? '<div class="bt-fig art-paper">' + fig + '</div>' : '') + '<div class="bt-look is-' + b.look.is + '">' + DRAW[b.look.is](b.look, st, o) + '</div>';
    if (!asking) {
      /* With a photo the sentence comes straight after it, and the look panel
         last: photo, panel and sentence together put the sentence under the
         fold on a phone. The panel is there again while the step asks. */
      if (o.photo) return photoHtml(o.photo) + (st.miss.length && !st.done ? '<div class="bt-fb"><p>Not that one. Read this, then try again.</p></div>' : '') + tell(b) + out;
      return out + (st.miss.length && !st.done ? '<div class="bt-fb"><p>Not that one. Read this, then try again.</p></div>' : '') + tell(b);
    }
    /* On a language day the choices are the thing being learned, except a
       first question asked about the meaning. */
    var said = b.look.is === 'talk' ? b.look.lines.map(function (x) { return x.said; }).join(' ') : '';
    var keep = o.lang && (o.n > 0 || q.options.some(function (x) { return has(said, x); }));
    out += '<div class="bt-try' + (st.seen ? ' is-still' : '') + '"><h3 class="bt-ask" id="bt-ask" tabindex="-1">' + esc(q.ask) + '</h3><div role="group" aria-labelledby="bt-ask">' +
      q.options.map(function (t, i) {
        var good = st.done && i === q.right, bad = st.miss.indexOf(i) > -1;
        return '<button type="button" class="bt-opt' + (good ? ' is-right' : bad ? ' is-wrong' : '') + (keep ? ' sft-keep' : '') + '"' + (keep ? ' lang="' + esc(o.lang) + '"' : '') +
          (st.done || bad ? ' disabled' : '') + ' onclick="sfBitePick(' + i + ')"><span>' + esc(t) + '</span>' + (good ? TICK : '') + '</button>';
      }).join('') + '</div>' +
      (st.done ? '<div class="bt-fb is-yes">' + (st.miss.length > 1 ? '<p>The answer is <b' + (keep ? ' class="sft-keep"' : '') + '>' + esc(q.options[q.right]) + '</b>.</p>' + (b.say ? '<p>' + esc(b.say) + '</p>' : '') : '<p>' + esc(q.yes || 'Yes.') + '</p>') + '</div>'
        : st.miss.length ? '<div class="bt-fb"><p>' + esc(q.no || 'Look at it once more.') + '</p><p>Try again.</p></div>' : '') +
      '<button type="button" class="btn btn-text btn-sm bt-again" onclick="sfBite(\'back\')">' + (o.first ? 'Show me' : 'Read it again') + '</button></div>';
    return out;
  }
  function mythHtml(m) {
    return '<div class="bt-myth"><div class="is-bad"><small>Many people think</small><p>' + esc(m.think) + '</p></div>' +
      '<div><small>Actually</small><p>' + esc(m.actually) + '</p></div>' + (m.because ? '<div class="is-how"><small>How we know</small><p>' + esc(m.because) + '</p></div>' : '') + '</div>';
  }
  function wholeHtml(r) { return '<ol class="bt-recap">' + arr(r).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>'; }

  var api = { orderFor: orderFor, passFor: passFor, planFor: planFor, prompt: prompt, lookPrompt: lookPrompt, readLook: readLook, fixPrompt: fixPrompt,
    clean: clean, gather: gather, faults: faults, applyFix: applyFix, settle: settle, derive: derive, taughtFrom: taughtFrom, context: context, clash: clash,
    usable: usable, html: html, askPhotos: askPhotos, wantsPhotos: wantsPhotos, photoFor: photoFor, photoUrl: photoUrl, mythHtml: mythHtml, wholeHtml: wholeHtml, solve: solve, falseSums: falseSums, linesOf: linesOf, lookText: lookText,
    ORDERS: ORDERS, ROWS: ROWS, MATH: MATH, LOOKS: LOOKS };
  root.SFBites = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
