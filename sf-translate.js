/* sf-translate.js — read the dashboard or a lesson in another language.

   window.SFTranslate:
     open(button)   the language list, grown out of the button that was pressed
     set(code)      '' is English (the page as written)
     original(el)   an element's text as the page wrote it - graders that read
                    textContent MUST use this, or a translated "True" is no
                    longer "True"

   How it stays out of the way of the page:
   - Nothing is rebuilt. A translated sentence keeps its own elements; only
     their words change, and switching back restores them exactly.
   - A sentence with bold words or a blank in it is sent whole, with <0></0>
     tags marking the pieces, or the model translates half-sentences.
   - Nobody waits for what has been read ahead. A saved translation is painted
     before the browser draws the new page; the words on screen are asked for
     in small calls side by side; and the pages coming next
     (window.SF_TRANSLATE_AHEAD) are translated quietly in the background.
     All of it only while a language is chosen.
   - Never translated: names and emails (translate="no"), pictures (SVG),
     equations, code, symbol and accent keys, the tutor.
   - A language lesson (window.SF_TRANSLATE_HOLD) IS translated - the
     headings, questions, instructions, buttons, feedback and walkthroughs -
     but what is being learned stays as written, so nothing gives an answer
     away: the answer choices and word tiles (KEEP), anything the page marks
     with a lang attribute or .sft-keep, and every phrase in quotes. The
     model is told which language is being studied and keeps its words too.
     It used to leave the whole card in English, which left a learner who
     reads only the chosen language with nothing but the menu (Dec 22).
   - Everything the model returns goes in as text, never as HTML.
   - One translation is asked for once: kept in localStorage per language.
   - A lesson's key words (window.SF_TRANSLATE_TERMS) are translated first, in
     one small call, and go with every later call that uses them: each call
     sees only its own strings, and "main idea" came back as three different
     Korean words in one lesson (Dec 31).
   - Two answer choices never look the same: "A dog" and "Dogs" are one word
     in Korean, Chinese and Japanese, so the English is added beside each.
   - A lesson about English itself (HOLD returns 'grammar') keeps its example
     sentences in English; the model is told, and quoted ones are never sent. */
(function () {
  'use strict';

  var LANGS = [
    ['', 'English'], ['es', 'Español'], ['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文'], ['ja', '日本語'],
    ['ko', '한국어'], ['fil', 'Filipino'], ['vi', 'Tiếng Việt'], ['fr', 'Français'], ['de', 'Deutsch'],
    ['pt', 'Português'], ['ar', 'العربية'], ['hi', 'हिन्दी'], ['ru', 'Русский']
  ];
  var KEY = 'studyflow_translate';
  var SKIP = 'script,style,noscript,svg,canvas,code,pre,textarea,[translate="no"],.notranslate,' +
    '.sft-pop,.sft-note,.chat-panel,.mx-panel,.accent-key,.mx-key,.time-label,.stat-pill,.opt-letter,.nav-logo';
  var INLINE = { STRONG: 1, B: 1, EM: 1, I: 1, SPAN: 1, BR: 1, A: 1, U: 1, MARK: 1, SUP: 1, SUB: 1, SMALL: 1 };
  var CACHE_MAX = 900;
  var MEANING = '.sb-meaning';
  /* On a language lesson: the material itself, never sent. */
  var KEEP = '.sft-keep,[lang]:not(html),.q-option,.option-btn,.sb-word,.sb-line,.sb-bank,.dict-text,.dict-gap,' +
    '.match-item,.seq-item,.classify-item,.fc-front,.ew-tile,.av-tile,.tw-choice,.wp-word,.cm-chip';
  /* On a lesson about English, only what is always an example: the model
     sorts the rest (an answer choice may be a rule or a sentence). */
  var KEEP_GRAMMAR = '.sft-keep,[lang]:not(html),.sb-word,.sb-line,.sb-bank,.ew-tile,.av-tile,.wp-word';

  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function valid(code) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === code) return true; return false; }

  var lang = store(KEY) || '';
  if (!valid(lang)) lang = '';
  var units = new Map();          // element -> {nodes, texts, attrs, shown}
  var observer = null, timer = null, generation = 0, failed = false;
  var pending = {};               // asked for, not back yet
  var queue = [], active = 0;     // calls for what is on screen
  var aheadBusy = false, aheadOff = false;
  var AT_ONCE = 3;
  var worked = false;             // one call has come back since the choice
  /* A call that fails for a passing reason (the model busy, a slow reply, a
     reply of the wrong shape, a dropped connection) is tried again, split in
     half, and in the end left in English for a while - it never switches
     translation off for the rest of the page. Only "sign in again" and the
     daily limit stop it. (Dec 22: one failed call left every later card of a
     Korean lesson in English, with only the menu translated.) */
  var echoed = {};                // came back in English once: asked for again
  var dead = {};                  // gave up on, for now: text -> when
  var DEAD_MS = 45000;
  var slowUntil = 0;              // the model said it was busy: one call at a time
  var lastNote = 0;
  var cache = {};

  /* The number goes up when api/translate.js's prompt changes, so nothing
     saved in the old voice or with the old words is shown again. */
  var SAVED = 'studyflow_tr3_', OLD = /^studyflow_tr_/;
  function cacheKey() { return SAVED + lang; }
  function loadCache() {
    cache = {}; books = {}; bookNow = undefined;
    if (!lang) return;
    try { Object.keys(localStorage).forEach(function (k) { if (OLD.test(k)) localStorage.removeItem(k); }); } catch (e) { /* private mode */ }
    try { cache = JSON.parse(store(cacheKey()) || '{}') || {}; } catch (e) { cache = {}; }
  }
  function saveCache() {
    var keys = Object.keys(cache);
    for (var i = 0; i < keys.length - CACHE_MAX; i++) delete cache[keys[i]];
    store(cacheKey(), JSON.stringify(cache));
  }

  /* ── what on the page is text ─────────────────────────────────────── */
  var HAS_LETTER = /\p{L}{2,}|^\s*[A-Za-z]\s*[?.!]?$/u;

  /* Is this a language lesson? Asked once per pass, not once per element. */
  var heldNow = null;
  function held() {
    if (heldNow === null) {
      try { heldNow = (window.SF_TRANSLATE_HOLD && window.SF_TRANSLATE_HOLD()) || false; } catch (e) { heldNow = false; }
      setTimeout(function () { heldNow = null; }, 0);
    }
    return heldNow;
  }
  /* A language lesson's translations are asked for with what is studied
     kept, so they are saved apart from the same words anywhere else. */
  function ck(k) {
    var h = held(), b = book();
    return (h ? h === 'grammar' ? '\u0001G' : '\u0001L' : '') + (b && b.state !== 'off' && b.re.test(k) ? '\u0002' + b.id + ' ' : '') + k;
  }

  /* ── the lesson's key words ───────────────────────────────────────────
     {id, list: [{term, means}], re, words: {term: translation}, state}
     state: '' not asked, 'busy', 'on', 'off' (gave up: translated without).
     A sentence that uses one is saved under this lesson's id: "period" is a
     full stop in one lesson and a stretch of time in the next. */
  var books = {}, bookNow, bookTimer = null;
  var BOOK_MS = 15000;
  function termRe(list) {
    return new RegExp('(^|[^\\p{L}\\p{N}])(' + list.map(function (t) { return t.term.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }).join('|') + ')(e?s)?(?![\\p{L}\\p{N}])', 'iu');
  }
  function book() {
    if (bookNow !== undefined) return bookNow;
    bookNow = null;
    setTimeout(function () { bookNow = undefined; }, 0);
    /* What a language lesson teaches is never translated. */
    if (!lang || held() && held() !== 'grammar') return null;
    var raw = null, list = [], seen = {};
    try { raw = window.SF_TRANSLATE_TERMS && window.SF_TRANSLATE_TERMS(); } catch (e) { /* none */ }
    (raw || []).forEach(function (t) {
      var w = String(t && t.term || '').replace(/\s+/g, ' ').trim(), k = w.toLowerCase();
      if (!w || w.length > 60 || !HAS_LETTER.test(w) || seen[k] || list.length >= 16) return;
      seen[k] = 1;
      list.push({ term: w, means: String(t.means || '').replace(/\s+/g, ' ').trim().slice(0, 160) });
    });
    if (!list.length) return null;
    var sig = JSON.stringify(list), n = 5381;
    for (var i = 0; i < sig.length; i++) n = ((n * 33) ^ sig.charCodeAt(i)) >>> 0;
    var id = n.toString(36);
    if (!books[id]) {
      var was = cache['\u0003' + id];
      books[id] = { id: id, list: list, re: termRe(list), words: was || {}, state: was ? 'on' : '' };
    }
    return (bookNow = books[id]);
  }
  /* True while nothing else should be asked for. */
  function bookFirst() {
    var b = book(), mine = generation;
    if (!b || b.state === 'on' || b.state === 'off') return false;
    if (b.state === 'busy') return true;
    function done(state) {
      if (mine !== generation || b.state !== 'busy') return;
      clearTimeout(bookTimer);
      b.state = state;
      schedule(0);
    }
    b.state = 'busy';
    busy(true);
    if (!b.again) bookTimer = setTimeout(function () { b.state = 'busy'; done('off'); }, BOOK_MS);
    ask(b.list.map(function (t) { return t.term; }), b.list.map(function (t) { return t.means || t.term; })).then(function (out) {
      if (mine !== generation || b.state !== 'busy') return;
      worked = true;
      var used = {}, twice = {};
      out = out.map(function (w) { w = String(w).replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim(); if (used[w]) twice[w] = 1; used[w] = 1; return w; });
      b.list.forEach(function (t, i) {
        /* One word for two key words would mix them up: leave both to the sentence. */
        if (out[i] && out[i].length <= 80 && !twice[out[i]]) b.words[t.term] = out[i];
      });
      cache['\u0003' + b.id] = b.words;
      Object.keys(b.words).forEach(function (t) { cache[ck(t)] = b.words[t]; });
      saveCache();
      done('on');
    }).catch(function (e) {
      if (mine !== generation) return;
      if (e && (e.status === 401 || e.status === 429)) { clearTimeout(bookTimer); b.state = ''; stop(e.status); return; }
      /* A reply of the wrong shape is asked for once more; the timer still
         ends it, and the lesson goes on without. */
      if (b.state === 'busy' && !b.again) { b.again = true; b.state = ''; schedule(0); return; }
      done('off');
    });
    return true;
  }
  function wordsFor(texts) {
    var b = book(), all = texts.join('\n');
    if (!b) return [];
    return b.list.filter(function (t) { return b.words[t.term] && termRe([t]).test(all); }).map(function (t) { return [t.term, b.words[t.term]]; });
  }

  function skipped(el) {
    if (el.closest(SKIP)) return true;
    var h = held();
    return !!h && !!el.closest(h === 'grammar' ? KEEP_GRAMMAR : KEEP);
  }

  /* "Buenos días" in an instruction is the thing being learned: on a
     language lesson each quoted phrase goes in as an untouchable piece. */
  var QUOTED = /(["\u201c\u00ab\u300c])([^"\u201c\u201d\u00ab\u00bb\u300c\u300d\n]{1,120}?)(["\u201d\u00bb\u300d])|(^|[\s(\[\u2014\u2013-])(['\u2018])([^'\u2018\u2019\n]{1,80}?)(['\u2019])(?=$|[\s.,;:!?)\]\u2014\u2013-])/g;
  function quoteSplit(text) {
    var out = [], last = 0, m;
    QUOTED.lastIndex = 0;
    while ((m = QUOTED.exec(text))) {
      var lead = m[4] || '', start = m.index + lead.length;
      out.push({ text: text.slice(last, start) }, { keep: text.slice(start, QUOTED.lastIndex) });
      last = QUOTED.lastIndex;
    }
    out.push({ text: text.slice(last) });
    return out;
  }
  function directText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    return false;
  }
  /* A sentence: its own words, and only simple inline pieces beside them. */
  function simple(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (!INLINE[c.tagName] && c.tagName !== 'svg') return false;
      if (c.firstElementChild && c.tagName !== 'svg') return false;
    }
    return true;
  }
  function opaque(c) {
    return c.tagName === 'BR' || c.tagName === 'svg' || c.matches(SKIP) || !c.textContent.trim() || !HAS_LETTER.test(c.textContent);
  }

  /* The sentence as one string, and what is needed to put it back together. */
  function encode(el) {
    var kids = Array.prototype.slice.call(el.childNodes), out = '', parts = [];
    /* The sentence builder's meaning is quoted by the page and is the
       learner's own language: it is translated whole. */
    var lesson = held() && !el.closest(MEANING);
    kids.forEach(function (n) {
      if (n.nodeType === 3) {
        if (!lesson) { out += n.nodeValue; return; }
        quoteSplit(n.nodeValue).forEach(function (piece) {
          if (piece.text !== undefined) { out += piece.text; return; }
          out += '<' + parts.length + '/>';
          parts.push({ el: document.createTextNode(piece.keep), opaque: true });
        });
        return;
      }
      if (n.nodeType !== 1) return;
      var i = parts.length;
      if (opaque(n)) { parts.push({ el: n, opaque: true }); out += '<' + i + '/>'; }
      else { parts.push({ el: n }); out += '<' + i + '>' + n.textContent + '</' + i + '>'; }
    });
    return { kids: kids, src: out.replace(/\s+/g, ' ').trim(), parts: parts };
  }

  /* [text, partIndex, text, ...] -> nodes, or null if a tag was lost. */
  function decode(str, parts) {
    var re = /<(\d+)\/>|<(\d+)>([\s\S]*?)<\/\2>/g, out = [], last = 0, m, seen = {};
    while ((m = re.exec(str))) {
      var i = +(m[1] !== undefined ? m[1] : m[2]);
      if (!parts[i] || seen[i] || (m[1] !== undefined) !== !!parts[i].opaque) return null;
      seen[i] = 1;
      out.push({ text: str.slice(last, m.index) }, { part: i, inner: m[3] });
      last = re.lastIndex;
    }
    out.push({ text: str.slice(last) });
    return Object.keys(seen).length === parts.length ? out : null;
  }

  function apply(el, job, translated) {
    var seq = job.parts.length ? decode(translated, job.parts) : [{ text: translated }];
    if (!seq) return false;
    var lead = /^\s/.test(el.textContent) ? ' ' : '', tail = /\s$/.test(el.textContent) ? ' ' : '';
    /* An <option> with no value="" IS its text: pin the value first. */
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', el.value);
    var rec = units.get(el) || {};
    rec.nodes = job.kids;
    rec.original = el.textContent;
    rec.inner = job.parts.map(function (p) { return p.opaque ? null : Array.prototype.slice.call(p.el.childNodes); });
    rec.parts = job.parts;
    while (el.firstChild) el.removeChild(el.firstChild);
    if (lead) el.appendChild(document.createTextNode(lead));
    seq.forEach(function (s) {
      if (s.part === undefined) { if (s.text) el.appendChild(document.createTextNode(s.text)); return; }
      var p = job.parts[s.part];
      if (!p.opaque) p.el.textContent = s.inner;
      el.appendChild(p.el);
    });
    if (tail) el.appendChild(document.createTextNode(tail));
    /* Arabic reads from the right: its lines start there too, except where
       the page centres them. */
    if (lang === 'ar') {
      el.setAttribute('dir', 'auto');
      if (/^(left|start)$/.test(getComputedStyle(el).textAlign)) el.setAttribute('data-sft-r', '');
    }
    rec.shown = el.textContent;
    units.set(el, rec);
    return true;
  }

  function restoreOne(el, rec) {
    if (rec.shown !== undefined && el.textContent === rec.shown) {
      (rec.parts || []).forEach(function (p, i) {
        if (p.opaque) return;
        while (p.el.firstChild) p.el.removeChild(p.el.firstChild);
        rec.inner[i].forEach(function (n) { p.el.appendChild(n); });
      });
      while (el.firstChild) el.removeChild(el.firstChild);
      rec.nodes.forEach(function (n) { el.appendChild(n); });
      el.removeAttribute('dir');
      el.removeAttribute('data-sft-r');
    }
    if (rec.ph !== undefined && el.getAttribute('placeholder') === rec.phShown) el.setAttribute('placeholder', rec.ph);
  }
  function restoreAll() {
    units.forEach(function (rec, el) { restoreOne(el, rec); });
    units.clear();
    document.documentElement.removeAttribute('data-sft');
    if (pageLang !== null) { document.documentElement.setAttribute('lang', pageLang); pageLang = null; }
  }
  /* The page says which language it is in: line breaks, hyphens, the right
     Chinese or Japanese letter shapes and screen readers all go by it. */
  var pageLang = null;
  function speak() {
    if (pageLang === null) pageLang = document.documentElement.getAttribute('lang') || 'en';
    document.documentElement.setAttribute('lang', lang);
  }

  /* ── find, ask, paint ─────────────────────────────────────────────── */
  /* A sentence that is only wrapped in untouchable pieces (an option behind
     its letter) is saved and asked for as the plain sentence, so a copy read
     ahead from the lesson's data matches it on screen. */
  function key(job) {
    var m = /^((?:<\d+\/>\s*)*)([^<>]+?)((?:\s*<\d+\/>)*)$/.exec(job.src);
    job.pre = ''; job.post = ''; job.key = job.src;
    if (m && (m[1] || m[3]) && HAS_LETTER.test(m[2])) { job.pre = m[1]; job.key = m[2]; job.post = m[3]; }
    return job;
  }

  function collect(root) {
    root = root || document.body;
    var jobs = [], taken = new Set();
    var all = root.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
      var ph = el.getAttribute('placeholder');
      if (ph && HAS_LETTER.test(ph) && !skipped(el.parentNode)) {
        var r = units.get(el);
        if (!r || r.phShown !== ph) jobs.push({ el: el, ph: true, src: ph, key: ph, pre: '', post: '' });
      }
      if (!directText(el) || !simple(el)) continue;
      var up = el.parentElement, inside = false;
      for (; up && up !== root; up = up.parentElement) if (taken.has(up)) { inside = true; break; }
      if (inside || skipped(el)) continue;
      var rec = units.get(el);
      if (rec && rec.shown === el.textContent) { taken.add(el); continue; }
      if (!HAS_LETTER.test(el.textContent)) continue;
      var job = encode(el);
      if (!job.src || job.src.length > 1500 || !HAS_LETTER.test(job.src.replace(/<\d+\/>/g, ' '))) continue;
      job.el = el;
      taken.add(el);
      jobs.push(key(job));
    }
    return jobs;
  }

  function paint(job, text) {
    var plain = text;
    text = job.pre + text + job.post;
    if (job.ph) {
      var r = units.get(job.el) || {};
      r.ph = job.src; r.phShown = text;
      units.set(job.el, r);
      job.el.setAttribute('placeholder', text);
    } else if (!apply(job.el, job, text)) {
      /* The tags came back wrong: leave this one in English, and don't ask again. */
      units.set(job.el, { shown: job.el.textContent, nodes: job.kids, parts: [], inner: [] });
    } else {
      var rec = units.get(job.el);
      rec.key = job.key; rec.plain = plain; rec.told = false;
    }
  }

  /* Answer choices that came out as the same words get the page's own words
     beside them. Checked on the page, not in the reply: two choices can come
     back in different calls, or from what was saved. */
  var CHOICE = 'button,option,[role="radio"],[role="button"],label';
  function bare(t) { return t.replace(/<[^>]*>/g, '').replace(/[\s.,!?;:\u3002\uff0c\uff01\uff1f\u060c\u061f\u0964]+/g, ' ').trim().toLowerCase(); }
  function tellApart() {
    var groups = new Map();
    units.forEach(function (rec, el) {
      if (rec.plain === undefined || !el.isConnected || el.textContent !== rec.shown) return;
      var c = el.closest(CHOICE);
      if (!c || !c.parentNode) return;
      var g = groups.get(c.parentNode);
      if (!g) groups.set(c.parentNode, g = {});
      var k = '$' + bare(rec.plain);
      (g[k] = g[k] || []).push({ el: el, rec: rec, own: bare(rec.key) });
    });
    groups.forEach(function (g) {
      Object.keys(g).forEach(function (k) {
        var same = g[k];
        if (k === '$' || !same.some(function (x) { return x.own !== same[0].own; })) return;
        same.forEach(function (x) {
          if (x.rec.told) return;
          x.rec.told = true;
          x.el.appendChild(document.createTextNode(' (' + x.rec.key.replace(/<[^>]*>/g, '').trim() + ')'));
          x.rec.shown = x.el.textContent;
        });
      });
    });
  }

  function observe() {
    /* The lesson's clock ticks every second; that is not new text to read. */
    if (!observer) observer = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target.nodeType === 1 ? muts[i].target : muts[i].target.parentElement;
        if (t && !t.closest('.time-label,.stat-pill,svg,.sft-pop,.sft-note')) {
          /* This runs before the browser draws: a saved translation is on
             the page from its first frame, with no flash of English. */
          paintSaved();
          schedule(60);
          return;
        }
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
  }
  function hush(fn) {
    if (observer) observer.disconnect();
    try { fn(); } finally { if (lang) observe(); }
  }
  function schedule(ms) {
    if (!lang) return;
    clearTimeout(timer);
    timer = setTimeout(run, ms);
  }

  function batches(list, most, chars) {
    var out = [], cur = [], size = 0;
    list.forEach(function (s) {
      if (cur.length && (cur.length >= most || size + s.length > chars)) { out.push(cur); cur = []; size = 0; }
      cur.push(s); size += s.length;
    });
    if (cur.length) out.push(cur);
    return out;
  }

  function ask(texts, means) {
    var go = window.SFAuth ? window.SFAuth.apiFetch : window.fetch.bind(window);
    var body = { lang: lang, texts: texts };
    if (means) body.means = means;
    else { var words = wordsFor(texts); if (words.length) body.terms = words; }
    if (held()) {
      var studying = '';
      try { studying = String((window.SF_TRANSLATE_STUDYING && window.SF_TRANSLATE_STUDYING()) || ''); } catch (e) { /* none */ }
      body.studying = studying.replace(/\s+/g, ' ').trim().slice(0, 120) || 'a language';
      if (held() === 'grammar') body.grammar = true;
    }
    return go('api/translate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) throw { status: r.status };
      return r.json();
    }).then(function (j) {
      if (!j || !Array.isArray(j.texts) || j.texts.length !== texts.length) throw { status: 502 };
      return j.texts;
    });
  }

  function saved(k) { return Object.prototype.hasOwnProperty.call(cache, ck(k)); }

  /* Paint everything already translated. Returns what is still missing, the
     words on screen first. */
  function paintSaved() {
    var here = [], below = [], seen = {};
    if (!lang || !document.body) return here;
    var jobs = collect();
    var ready = [];
    jobs.forEach(function (j) {
      if (saved(j.key)) { ready.push(j); return; }
      if (seen[j.key]) return;
      seen[j.key] = 1;
      var r = j.el.getBoundingClientRect();      // all measured before any word changes
      (r.height && r.top < window.innerHeight && r.bottom > 0 ? here : below).push(j.key);
    });
    if (ready.length) hush(function () { ready.forEach(function (j) { paint(j, cache[ck(j.key)]); }); tellApart(); });
    return here.concat(below);
  }

  function keep(batch, out) {
    /* A sentence sent without tags sometimes comes back with some, copied
       from the instructions, and they would show on the page. */
    batch.forEach(function (s, i) {
      /* A whole sentence sent back in English is asked for once more. (A
         lesson that teaches a language keeps some on purpose.) */
      if (out[i] === s && !held() && !echoed[s] && s.split(' ').length > 3) { echoed[s] = 1; delete pending[s]; return; }
      cache[ck(s)] = /<\/?\d+\/?>/.test(s) ? out[i] : out[i].replace(/<\/?\d+\/?>/g, '');
      delete pending[s];
    });
    saveCache();
  }

  /* What is on screen: up to AT_ONCE small calls side by side, none of them
     waiting for the pages being read ahead. */
  function pump() {
    var mine = generation;
    /* One call until one has worked: signed out or over the daily limit,
       three side by side would all be refused and all be counted. */
    while (active < (worked && Date.now() > slowUntil ? AT_ONCE : 1) && queue.length && !failed) {
      (function (batch) {
        active++;
        ask(batch).then(function (out) {
          if (mine !== generation) return;
          active--;
          worked = true;
          aheadOff = false;
          keep(batch, out);
          paintSaved();
          if (queue.length) pump();
          else if (!active) { schedule(0); }
        }).catch(function (e) {
          if (mine !== generation) return;
          active--;
          var s = e && e.status;
          if (s === 401 || s === 429) { stop(s, batch); return; }
          again(batch, s);
          if (queue.length) pump();
          else if (!active) busy(false);
        });
      })(queue.shift());
    }
  }

  /* Signed out, or over today's limit: nothing more is asked for until the
     learner says so. */
  function stop(s, batch) {
    batchesLeft().concat(batch || []).forEach(function (st) { delete pending[st]; });
    queue = [];
    busy(false);
    if (failed) return;
    failed = true;
    note(s === 401 ? 'Sign in again to translate.' : 'You have used today\'s AI limit. Translation is back tomorrow.', null);
  }
  function batchesLeft() { var out = []; queue.forEach(function (b) { out = out.concat(b); }); return out; }

  /* A passing failure: the same words again after a pause, in two halves when
     there are several (one odd sentence must not sink thirty), and after the
     third try left in English until DEAD_MS has passed. */
  function again(batch, s) {
    var tries = (batch.tries || 0) + 1, mine = generation;
    if (s === 503 || s === 504) slowUntil = Date.now() + 20000;
    if (batch.length > 1 && (s === 502 || tries >= 2)) {
      var half = Math.ceil(batch.length / 2), a = batch.slice(0, half), b = batch.slice(half);
      a.tries = b.tries = tries;
      queue.unshift(a, b);
      return;
    }
    if (tries < 3) {
      batch.tries = tries;
      setTimeout(function () { if (mine !== generation) return; queue.unshift(batch); busy(true); pump(); }, 700 * tries * tries);
      return;
    }
    var now = Date.now();
    batch.forEach(function (st) { delete pending[st]; dead[st] = now; });
    if (now - lastNote > 60000) {
      lastNote = now;
      note('Part of this page couldn\'t be translated just now.', 'Try again');
    }
  }
  function isDead(k) {
    if (!dead[k]) return false;
    if (Date.now() - dead[k] > DEAD_MS) { delete dead[k]; return false; }
    return true;
  }

  /* The words of the pages that are coming: {html:[], texts:[]} from the
     page itself. Parsed in a separate document, so nothing in it runs. */
  function aheadList() {
    var src, out = [], seen = {};
    try { src = window.SF_TRANSLATE_AHEAD && window.SF_TRANSLATE_AHEAD(); } catch (e) { return out; }
    if (!src) return out;
    function add(k) {
      if (!k || seen[k] || saved(k) || pending[k] || isDead(k) || k.length > 1500 || !HAS_LETTER.test(k)) return;
      seen[k] = 1; out.push(k);
    }
    (src.html || []).forEach(function (h) {
      collect(new DOMParser().parseFromString(h, 'text/html').body).forEach(function (j) { add(j.key); });
    });
    (src.texts || []).forEach(function (t) { add(String(t).replace(/\s+/g, ' ').trim()); });
    return out;
  }

  /* One quiet call at a time. A failure here says nothing: the page the
     learner is on will ask for itself, and say so if it cannot. */
  function readAhead() {
    if (!lang || failed || aheadOff || aheadBusy || active || queue.length) return;
    var list = aheadList();
    if (!list.length || bookFirst()) return;
    var batch = batches(list, 30, 2000)[0], mine = generation;
    aheadBusy = true;
    batch.forEach(function (s) { pending[s] = 1; });
    ask(batch).then(function (out) {
      if (mine !== generation) return;
      aheadBusy = false;
      worked = true;
      keep(batch, out);
      paintSaved();
      schedule(0);
    }).catch(function () {
      if (mine !== generation) return;
      /* Quiet: the page on screen asks for itself. Reading ahead waits for
         the next call on screen to work. */
      aheadBusy = false; aheadOff = true;
      batch.forEach(function (s) { delete pending[s]; });
      schedule(0);
    });
  }

  function run() {
    if (!lang || !document.body) return;
    var left = paintSaved(), coming = left.some(function (s) { return pending[s]; });
    var need = left.filter(function (s) { return !pending[s] && !isDead(s); });
    if (failed) return;
    if (!need.length) {       /* What is on screen may be in the quiet call: still on its way. */
      busy(coming || !!(active || queue.length)); readAhead(); return; }
    if (bookFirst()) return;
    need.forEach(function (s) { pending[s] = 1; });
    queue = queue.concat(batches(need, 30, 1800));
    busy(true);
    pump();
  }

  /* ── the language list and the one-line note ──────────────────────── */
  var pop = null, opener = null, noteEl = null, noteTimer = null;

  var CSS = [
    '.sft-pop{position:fixed;z-index:10050;width:230px;max-height:calc(100vh - 80px);overflow-y:auto;overscroll-behavior:contain;padding:6px;',
    'background:#fff;color:#1a1d2e;border:1px solid #dde4f2;border-radius:16px;box-shadow:0 18px 48px rgba(14,20,42,.18);',
    'font:500 15px/1.4 "DM Sans",system-ui,sans-serif;opacity:0;transform:scale(.92);visibility:hidden;',
    'transition:opacity .16s ease-out,transform .28s cubic-bezier(.23,1,.32,1),visibility 0s linear .28s;}',
    '.sft-pop.open{opacity:1;transform:none;visibility:visible;transition:opacity .16s ease-out,transform .32s cubic-bezier(.23,1,.32,1),visibility 0s;}',
    '.sft-pop h2{margin:0;padding:8px 10px 6px;font:600 12px/1.3 "DM Sans",system-ui,sans-serif;color:#6b7280;letter-spacing:.01em;}',
    '.sft-pop button{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:40px;padding:0 10px;',
    'border:0;border-radius:10px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;}',
    '.sft-pop button:hover{background:#eef3ff;}.sft-pop button:active{background:#e3ecff;}',
    '.sft-pop button:focus-visible{outline:2.5px solid #4a7cf6;outline-offset:-2px;}',
    '.sft-pop button[aria-checked="true"]{font-weight:700;color:#2851c8;}',
    '.sft-pop button[aria-checked="true"]::after{content:"";width:6px;height:11px;margin:0 4px 3px 0;border:solid currentColor;border-width:0 2.2px 2.2px 0;transform:rotate(45deg);}',
    '.sft-pop p{margin:6px 10px 6px;font-size:12px;line-height:1.45;color:#6b7280;}',
    '.sft-note{position:fixed;z-index:10049;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);',
    'display:flex;align-items:center;gap:12px;max-width:min(520px,calc(100vw - 24px));padding:9px 14px;border-radius:12px;',
    'background:#1a1d2e;color:#fff;font:500 13px/1.45 "DM Sans",system-ui,sans-serif;box-shadow:0 10px 30px rgba(14,20,42,.25);}',
    '.sft-note button{border:0;background:none;color:#a9c1ff;font:700 13px "DM Sans",system-ui,sans-serif;cursor:pointer;padding:4px;white-space:nowrap;}',
    /* Korean has spaces, but a browser may still break a line inside a word.
       Japanese and Chinese have none: they break between phrases where the
       browser can, and must never be told to keep everything together. */
    'html[data-sft][lang="ko"] body{word-break:keep-all;overflow-wrap:break-word;}',
    'html[data-sft][lang="ja"] body{word-break:auto-phrase;line-break:strict;}',
    '[data-sft-r]{text-align:right !important;}',
    'html[data-sft][lang^="zh"] body{line-break:strict;}',
    'html[data-sft][lang="de"] body,html[data-sft][lang="ru"] body{-webkit-hyphens:auto;hyphens:auto;hyphenate-limit-chars:12 4 4;overflow-wrap:break-word;}',
    '[data-sft="busy"] .sft-btn{animation:sftPulse 1.1s ease-in-out infinite;}@keyframes sftPulse{50%{opacity:.35}}',
    'body.dark .sft-pop,html.dark .sft-pop{background:#1a2030;color:#e9eeff;border-color:rgba(255,255,255,.1);}',
    'body.dark .sft-pop button:hover,html.dark .sft-pop button:hover{background:rgba(255,255,255,.07);}',
    'body.dark .sft-pop button[aria-checked="true"],html.dark .sft-pop button[aria-checked="true"]{color:#a9c1ff;}',
    '@media (prefers-reduced-motion:reduce){.sft-pop,.sft-pop.open{transform:none;transition:opacity .15s ease,visibility 0s;}[data-sft="busy"] .sft-btn{animation:none;opacity:.5;}}'
  ].join('');

  function styles() {
    if (document.getElementById('sft-css')) return;
    var s = document.createElement('style');
    s.id = 'sft-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function busy(on) {
    if (!lang) { document.documentElement.removeAttribute('data-sft'); return; }
    document.documentElement.setAttribute('data-sft', on ? 'busy' : 'on');
  }
  function hideNote() { clearTimeout(noteTimer); if (noteEl) { noteEl.remove(); noteEl = null; } }
  function note(text, action) {
    styles(); hideNote();
    noteEl = document.createElement('div');
    noteEl.className = 'sft-note';
    noteEl.setAttribute('role', 'status');
    var t = document.createElement('span');
    t.textContent = text;
    noteEl.appendChild(t);
    if (action) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = action;
      b.onclick = function () { hideNote(); failed = false; aheadOff = false; dead = {}; books = {}; bookNow = undefined; schedule(0); };
      noteEl.appendChild(b);
    }
    document.body.appendChild(noteEl);
    noteTimer = setTimeout(hideNote, action ? 12000 : 6000);
  }

  function close(focusBack) {
    if (!pop) return;
    var p = pop;
    pop = null;
    p.classList.remove('open');
    setTimeout(function () { p.remove(); }, 300);
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', keys, true);
    window.removeEventListener('resize', onResize);
    if (opener) { opener.setAttribute('aria-expanded', 'false'); if (focusBack && opener.offsetParent) opener.focus(); }
  }
  function onResize() { close(false); }
  function outside(e) { if (pop && !pop.contains(e.target) && !(opener && opener.contains(e.target))) close(false); }
  /* Capture, and stopped: the lesson's own Enter and number keys must not
     answer a question behind the list. */
  function keys(e) {
    if (!pop) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
    var items = Array.prototype.slice.call(pop.querySelectorAll('button')), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); e.stopPropagation();
      items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1) + items.length) % items.length].focus();
    } else if (e.key === 'Tab') close(false);
    else e.stopPropagation();
  }

  function open(button) {
    if (pop) { close(true); return; }
    styles();
    opener = button;
    pop = document.createElement('div');
    pop.className = 'sft-pop';
    pop.setAttribute('role', 'menu');
    pop.setAttribute('aria-label', 'Translate');
    pop.setAttribute('translate', 'no');
    var h = document.createElement('h2');
    h.textContent = 'Translate';
    pop.appendChild(h);
    var current = null;
    LANGS.forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitemradio');
      b.setAttribute('aria-checked', l[0] === lang ? 'true' : 'false');
      b.setAttribute('data-lang', l[0]);
      if (l[0]) b.lang = l[0];
      var s = document.createElement('span');
      s.textContent = l[1];
      b.appendChild(s);
      b.onclick = function () { close(true); set(l[0]); };
      if (l[0] === lang) current = b;
      pop.appendChild(b);
    });
    var p = document.createElement('p');
    p.textContent = 'Translated by AI, so check anything that looks odd. Type your answers in English.';
    pop.appendChild(p);
    document.body.appendChild(pop);

    /* Grown from the button: below it, right edges aligned, kept on screen. */
    var r = button.getBoundingClientRect();
    var w = pop.offsetWidth, top = Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 60));
    var left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8));
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    pop.style.maxHeight = (window.innerHeight - top - 12) + 'px';
    pop.style.transformOrigin = (r.left + r.width / 2 - left) + 'px 0';
    pop.getBoundingClientRect();
    pop.classList.add('open');
    if (button) button.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', keys, true);
    window.addEventListener('resize', onResize);
    (current || pop.querySelector('button')).focus({ preventScroll: true });
  }

  function set(code) {
    if (!valid(code) || (code === lang && !failed)) return;
    generation++;
    clearTimeout(bookTimer);
    failed = false; aheadOff = false; aheadBusy = false;
    pending = {}; queue = []; active = 0; worked = false; dead = {}; echoed = {}; slowUntil = 0;
    clearTimeout(timer);
    hideNote();
    if (observer) observer.disconnect();
    restoreAll();
    lang = code;
    store(KEY, code);
    loadCache();
    if (!lang) return;
    styles(); speak(); busy(false); observe(); schedule(0);
    if (held() === 'grammar') note('This lesson is about English, so its example sentences stay in English.');
    else if (held())
      note('In a language lesson, the answer choices and the words you are learning stay as written.');
  }

  /* The element's text as the page wrote it, translated or not. */
  function original(el) {
    if (!el) return '';
    if (el.nodeType !== 1) return el.nodeValue || '';
    var rec = units.get(el);
    if (rec && rec.original !== undefined && el.textContent === rec.shown) return rec.original;
    if (!el.firstElementChild) return el.textContent;
    var out = '';
    for (var n = el.firstChild; n; n = n.nextSibling) out += original(n);
    return out;
  }

  function start() {
    if (!lang) return;
    styles(); loadCache(); speak(); busy(false); observe(); schedule(250);
  }

  window.SFTranslate = { open: open, set: set, original: original, languages: LANGS, current: function () { return lang; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
