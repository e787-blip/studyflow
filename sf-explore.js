/* sf-explore.js - pictures a learner can WATCH, LEARN and FIND parts on.

   Six hand-drawn pictures (pictures/<id>.json, built from the Python sources in
   prototypes/find-it/ by assemble.py - never edit the JSON by hand):
     water, neck, cell, solar, volcano, hole

   In a lesson (Pro, VIP, Classroom and School only):
     - the lesson card opens on "See how it works": Watch (it moves, one step at
       a time) and Learn (tap a part to hear what it does);
     - a "Find it" card in practice, where the labelling card would be;
     - a part missed there comes back on a later day (1, 3, then 7 days).

     SFExplore.match(day, subject)   the picture a lesson's TITLE names, or null
     SFExplore.paid(tier)            does this plan get the pictures
     SFExplore.load(id)              Promise of the picture (cached)
     SFExplore.slot(id)              the markup for Watch + Learn; it fills itself
     SFExplore.find(host, opts)      a Find it game; opts.onDone(result)
     SFExplore.due(store)            parts due for review, [{pic, part}]

   TRUTH FIRST, like SFLibrary.match: only the title or micro-topic naming the
   thing counts. A word in the prose never does, and "no picture" is normal.

   The art is our own static file, so it goes into innerHTML as it is. Nothing a
   learner or a model wrote ever reaches this file's markup. */
(function () {
  'use strict';

  var LIST = [
    { id: 'water', title: 'The water cycle', subjects: ['science', 'geography', 'general'],
      words: /\bwater cycle\b|\bhydrolog(?:ic|ical)? cycle\b/i },
    { id: 'solar', title: 'The solar system', subjects: ['science', 'geography', 'general'],
      words: /\bsolar system\b|\bthe planets\b|\bplanets of\b|\bthe eight planets\b/i },
    { id: 'hole', title: 'A black hole', subjects: ['science', 'general'],
      words: /\bblack[- ]holes?\b/i },
    { id: 'volcano', title: 'A volcano', subjects: ['science', 'geography', 'general'],
      words: /\bvolcano(?:es|s)?\b|\bvolcanic eruptions?\b|\bmagma\b/i },
    /* The drawing is an ANIMAL cell: a lesson that mentions plants gets none. */
    { id: 'cell', title: 'An animal cell', subjects: ['science', 'health', 'general'],
      words: /\banimal cells?\b|\beukaryotic cells?\b|\borganelles?\b|\bparts of (?:a|an|the) (?:animal )?cell\b|\bcell (?:structure|parts|organelles?)\b|\bstructure of (?:a|an|the) (?:animal )?cell\b/i,
      not: /\bplants?\b|\bprokary|\bbacteri/i },
    { id: 'neck', title: 'The neck and throat', subjects: ['science', 'health', 'general'],
      words: /\bswallow(?:ing)?\b|\bvoice box\b|\blarynx\b|\bpharynx\b|\bepiglottis\b|\b(?:anatomy|parts) of the (?:neck|throat)\b|\bthe human neck\b/i,
      not: /\b(?:barn|cliff) swallow|\bswallows? (?:and|migrat)/i }
  ];
  var PAID = { pro: 1, vip: 1, classroom: 1, school: 1 };
  var KEY = 'studyflow_findit';
  var GAP = [1, 3, 7];
  var NS = 'http://www.w3.org/2000/svg';
  /* "Tap Mars", "Tap a disc", otherwise "Tap the ..." */
  var ART = { mercury: '', venus: '', earth: '', mars: '', jupiter: '', saturn: '', uranus: '', neptune: '', mito: 'a ', lysosome: 'a ', disc: 'a ' };

  var cache = {}, ready = {}, seenParts = {};

  function str(v) { return v == null ? '' : String(v); }

  function match(day, subject) {
    if (!day) return null;
    var head = (str(day.title) + ' ' + str(day.microTopic)).replace(/\s+/g, ' ');
    var subj = str(subject || day.subject).toLowerCase();
    for (var i = 0; i < LIST.length; i++) {
      var it = LIST[i];
      if (subj && it.subjects.indexOf(subj) < 0) continue;
      if (it.not && it.not.test(head)) continue;
      if (it.words.test(head)) return it;
    }
    return null;
  }

  function paid(tier) { return !!PAID[str(tier).toLowerCase()]; }

  function known(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return true;
    return false;
  }

  function load(id) {
    if (!known(id)) return Promise.reject(new Error('unknown picture'));
    if (cache[id]) return cache[id];
    var p = fetch('/pictures/' + id + '.json')
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        if (!d || d.id !== id || typeof d.art !== 'string' || !d.parts || !d.parts.length) throw new Error('bad picture');
        ready[id] = d;
        return d;
      });
    /* A failed load is not remembered: the next try fetches again. */
    p.catch(function () { delete cache[id]; });
    cache[id] = p;
    return p;
  }

  /* ── what comes back, and when ──────────────────────────────────────────
     Miss it: back tomorrow. Right on a review day: back in 3 days, then 7,
     then it is learned. Only a first try counts. `store` is the page's
     per-account store (SFStore). */
  function readDue(store) {
    try { var d = JSON.parse(store.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; }
    catch (e) { return {}; }
  }
  function today(now) {
    var t = now || new Date();
    return Math.floor((t.getTime() - t.getTimezoneOffset() * 60000) / 86400000);
  }
  function schedule(store, id, part, ok, now) {
    var all = readDue(store), k = id + ':' + part, r = all[k], day = today(now);
    if (!ok) all[k] = { box: 0, at: day + 1 };
    else if (r && r.at <= day) {
      r.box++;
      if (r.box >= GAP.length) delete all[k]; else r.at = day + GAP[r.box];
    }
    try { store.setItem(KEY, JSON.stringify(all)); } catch (e) { /* storage off: the card still plays */ }
  }
  function due(store, now) {
    var all = readDue(store), day = today(now), out = [], k;
    for (k in all) {
      if (!all.hasOwnProperty(k) || !all[k] || !(all[k].at <= day)) continue;
      var bits = k.split(':');
      if (bits.length === 2 && known(bits[0])) out.push({ pic: bits[0], part: bits[1] });
    }
    return out;
  }

  /* ── shared drawing work ────────────────────────────────────────────── */
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function button(label, level, fn) {
    var b = mk('button', 'btn btn-' + level + ' btn-sm', label);
    b.type = 'button';
    b.onclick = function (ev) { fn(ev.detail === 0); };
    return b;
  }

  /* A board: the picture, its overlay layers, and the helpers that point at parts. */
  function board(pic) {
    var B = { pic: pic, names: {}, facts: {}, small: {} };
    pic.parts.forEach(function (a) { B.names[a[0]] = a[2] ? [a[1], a[2]] : [a[1]]; B.facts[a[0]] = a[3]; });
    (pic.small || []).forEach(function (k) { B.small[k] = 1; });
    var stage = mk('div', 'sfx-stage' + (pic.dark ? ' sfx-night' : ''));
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', pic.vb.join(' '));
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', pic.note);
    svg.setAttribute('class', 'sfx-svg');
    var layers = {};
    ['parts', 'flow', 'veil', 'marks'].forEach(function (n) {
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'sfx-' + n);
      if (n !== 'parts') g.setAttribute('pointer-events', 'none');
      svg.appendChild(g); layers[n] = g;
    });
    layers.parts.innerHTML = pic.art;
    layers.veil.innerHTML = pic.veil;
    Array.prototype.forEach.call(layers.parts.querySelectorAll('[data-part]'), function (g, n) {
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', 'Spot ' + (n + 1));          // the label gives no name away
      g.setAttribute('data-sf-enter', 'self');                  // Enter answers, it never turns the card
    });
    stage.appendChild(svg);
    B.stage = stage; B.svg = svg; B.layers = layers;

    B.full = function (k) { var n = B.names[k]; return n[0] + (n[1] ? ' (' + n[1] + ')' : ''); };
    B.the = function (k) { return (ART[k] === undefined ? 'the ' : ART[k]) + B.names[k][0]; };
    B.groups = function (part) { return layers.parts.querySelectorAll('[data-part="' + part + '"]'); };
    function rectOf(node, group) {
      var r = node.getBBox(), m = group.transform.baseVal.consolidate();
      if (!m) return r;
      var xs = [], ys = [], t = m.matrix;
      [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]].forEach(function (q) {
        xs.push(t.a * q[0] + t.c * q[1] + t.e); ys.push(t.b * q[0] + t.d * q[1] + t.f);
      });
      var x = Math.min.apply(null, xs), y = Math.min.apply(null, ys);
      return { x: x, y: y, width: Math.max.apply(null, xs) - x, height: Math.max.apply(null, ys) - y };
    }
    B.box = function (part) {
      var a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      /* a part that comes in several pieces is pointed at on its first piece */
      var one = pic.multi.indexOf(part) >= 0;
      Array.prototype.some.call(B.groups(part), function (g) {
        var r = rectOf(one ? g.querySelector(':scope > circle, :scope > ellipse, :scope > path, :scope > rect') : g, g);
        a = Math.min(a, r.x); b = Math.min(b, r.y); c = Math.max(c, r.x + r.width); d = Math.max(d, r.y + r.height);
        return one;
      });
      return { x: a, y: b, w: c - a, h: d - b, cx: (a + c) / 2, cy: (b + d) / 2 };
    };
    B.el = function (name, attrs, parent) {
      var e = document.createElementNS(NS, name);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      (parent || layers.marks).appendChild(e);
      return e;
    };
    /* An outline drawn over a part: a copy of its shapes, so it works everywhere. */
    B.outline = function (part, color, cls, delay) {
      var g = B.el('g', { 'class': cls || '', 'data-outline': part });
      if (delay) g.style.animationDelay = delay + 'ms';
      /* A cloud or a bush is many overlapping circles. Outlining each draws
         every circle, so these get a line twice as wide with the part laid
         back on top: only the outside edge of the whole shape shows. */
      var puffs = Array.prototype.some.call(B.groups(part), function (src) {
        return src.querySelectorAll(':scope > circle:not([pointer-events]):not([data-skip]):not([fill-opacity="0"])').length > 2;
      });
      [['#ffffff', puffs ? 15 : 8], [color, puffs ? 9 : 4.5]].forEach(function (s) {
        Array.prototype.forEach.call(B.groups(part), function (src) {
          var into = B.el('g', src.getAttribute('transform') ? { transform: src.getAttribute('transform') } : {}, g);
          Array.prototype.forEach.call(src.children, function (n) {
            if (n.getAttribute('pointer-events') === 'none' || n.getAttribute('data-skip')) return;
            if (part === 'trachea' && n.nodeName === 'rect') return;   // outline the tube, not its rings
            var c = n.cloneNode(false);
            c.setAttribute('fill', 'none'); c.setAttribute('stroke', s[0]); c.setAttribute('stroke-width', s[1]);
            c.setAttribute('stroke-linejoin', 'round'); c.removeAttribute('stroke-dasharray'); c.removeAttribute('opacity');
            into.appendChild(c);
          });
        });
      });
      if (puffs) Array.prototype.forEach.call(B.groups(part), function (src) {
        var cover = src.cloneNode(true);
        ['data-part', 'tabindex', 'role', 'aria-label', 'data-sf-enter', 'style'].forEach(function (a) { cover.removeAttribute(a); });
        g.appendChild(cover);
      });
    };
    /* A circle that closes on a small part, so it can be found. */
    B.ring = function (part, color, delay) {
      var b = B.box(part);
      if (Math.max(b.w, b.h) > 70) return;
      var c = B.el('circle', { cx: b.cx, cy: b.cy, r: Math.max(b.w, b.h) / 2 + 10, fill: 'none', stroke: color, 'stroke-width': 3, 'class': 'sfx-ring' });
      c.style.animationDelay = (delay || 0) + 'ms';
    };
    B.tag = function (part, color, delay, here) {
      var b = B.box(part), at = B.el('g', {}), g = B.el('g', { 'class': 'sfx-pop' }, at);
      g.style.animationDelay = (delay || 0) + 'ms';
      var t = B.el('text', { 'text-anchor': 'middle', 'font-family': 'DM Sans, system-ui, sans-serif', 'font-size': 16, 'font-weight': 700, fill: '#1a1d2e' }, g);
      t.textContent = cap(B.names[part][0]);
      var w = (t.getComputedTextLength() || t.textContent.length * 9) + 18;
      var v = pic.vb, spot = here || pic.at[part];
      var x = spot ? spot[0] : b.cx, y = spot ? spot[1] : (b.h > 100 ? b.cy : b.y - 18);
      x = Math.max(v[0] + w / 2 + 4, Math.min(v[0] + v[2] - w / 2 - 4, x));
      if (y < v[1] + 18) y = b.y + b.h + 20;
      y = Math.max(v[1] + 18, Math.min(v[1] + v[3] - 16, y));
      var r = B.el('rect', { x: -w / 2, y: -15, width: w, height: 27, rx: 8, fill: '#ffffff', stroke: color, 'stroke-width': 2 }, g);
      g.insertBefore(r, t);
      t.setAttribute('y', 4);
      at.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    };
    B.clear = function () { layers.marks.textContent = ''; layers.veil.classList.remove('sfx-on'); };
    /* Everything else dims and the chosen part stays bright. */
    B.spotlight = function (part) {
      layers.marks.textContent = '';
      var whole = pic.noclone.indexOf(part) >= 0;      // a background part would hide what sits on it
      layers.veil.classList.toggle('sfx-on', !whole);
      if (!whole) Array.prototype.forEach.call(B.groups(part), function (src) {
        var c = src.cloneNode(true);
        ['data-part', 'tabindex', 'role', 'aria-label', 'data-sf-enter'].forEach(function (a) { c.removeAttribute(a); });
        layers.marks.appendChild(c);
      });
      B.outline(part, '#3567e0', 'sfx-lock');
      if (part === 'trachea') Array.prototype.forEach.call(B.groups(part), function (src) {
        Array.prototype.forEach.call(src.querySelectorAll('rect'), function (r) { layers.marks.appendChild(r.cloneNode(false)); });
      });
      B.tag(part, '#3567e0', 60);
    };
    /* the part under a point on screen, in THIS picture only */
    B.partAt = function (x, y) {
      var e = document.elementFromPoint(x, y);
      var g = e && e.closest && e.closest('[data-part]');
      return g && layers.parts.contains(g) ? g.getAttribute('data-part') : null;
    };
    /* How far a finger may miss (CSS px). A fingertip is ~40px wide and a vocal
       cord is ~6px on a phone, so a tap on empty space reaches 20px on a touch
       screen. A tap that landed on ANOTHER part reaches only 10px: a learner who
       taps the nucleus for the nucleolus has not found it. A mouse is precise. */
    B.slop = function (onPart) {
      var touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      return touch ? (onPart ? 10 : 20) : (onPart ? 6 : 11);
    };
    B.around = function (x, y, max, test) {
      for (var r = 4; r <= max; r += 3) for (var a = 0; a < 16; a++) {
        var p = B.partAt(x + r * Math.cos(a * Math.PI / 8), y + r * Math.sin(a * Math.PI / 8));
        if (p && test(p)) return p;
      }
      return null;
    };
    B.onPick = function (fn) {
      svg.addEventListener('click', function (ev) {
        var g = ev.target.closest && ev.target.closest('[data-part]');
        fn(g && layers.parts.contains(g) ? g.getAttribute('data-part') : null, ev.clientX, ev.clientY, false);
      });
      svg.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var g = ev.target.closest && ev.target.closest('[data-part]');
        if (!g) return;
        ev.preventDefault();
        fn(g.getAttribute('data-part'), undefined, undefined, true);
      });
    };
    return B;
  }

  /* The words above and below a picture, shared by both views. */
  function frame(host, B) {
    var ask = mk('div', 'sfx-ask'); ask.setAttribute('aria-live', 'polite');
    var step = mk('p', 'sfx-step'), q = mk('p', 'sfx-q');
    ask.appendChild(step); ask.appendChild(q);
    var say = mk('p', 'sfx-say'); say.setAttribute('aria-live', 'polite');
    var acts = mk('div', 'sfx-acts');
    var note = mk('p', 'sfx-note', B.pic.note);
    host.appendChild(ask); host.appendChild(B.stage); host.appendChild(say); host.appendChild(acts); host.appendChild(note);
    return {
      acts: acts,
      title: function (small, big) {
        step.textContent = small; q.textContent = big;
        q.className = 'sfx-q' + (big.length > 24 ? ' sfx-long' : '');
      },
      say: function (text, cls) { say.textContent = text; say.className = 'sfx-say' + (cls ? ' sfx-' + cls : ''); }
    };
  }

  /* ── Watch + Learn ──────────────────────────────────────────────────── */
  function explore(host, pic) {
    var B = board(pic), seen = seenParts[pic.id] = seenParts[pic.id] || {};
    host.textContent = '';
    var seg = mk('div', 'sfx-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Mode');
    var thumb = mk('i', 'sfx-thumb'); thumb.setAttribute('aria-hidden', 'true');
    var bWatch = mk('button', null, 'Watch'), bLearn = mk('button', null, 'Learn');
    bWatch.type = bLearn.type = 'button';
    seg.appendChild(thumb); seg.appendChild(bWatch); seg.appendChild(bLearn);
    host.appendChild(seg);
    var F = frame(host, B);
    var mode = 'watch', stepAt = 0, playing = false, clock = 0, lastT = null, raf = 0, movers = [], turns = [], undo = [], playBtn = null;

    function stopFlow() {
      cancelAnimationFrame(raf); raf = 0; playing = false; B.layers.flow.textContent = '';
      undo.forEach(function (f) { f(); }); undo = []; movers = []; turns = [];
    }
    function hideStill(g) { g.style.opacity = '0'; undo.push(function () { g.style.opacity = ''; }); }
    function draw(t) {
      movers.forEach(function (m) {
        var sp = m.spec, u = (((t / sp.dur + m.off) % 1) + 1) % 1, pt = m.path.getPointAtLength(u * m.len), x = pt.x, y = pt.y, k = 1, o = 1;
        if (sp.wobble) x += Math.sin(u * Math.PI * 4 + m.off * 6) * sp.wobble;
        if (sp.grow) k = sp.grow[0] + (sp.grow[1] - sp.grow[0]) * u;
        var f = sp.fade === undefined ? .15 : sp.fade;
        if (f) o = Math.max(0, Math.min(1, u / f, (1 - u) / f));
        if (sp.behind && y < sp.behind[1] && Math.sqrt(Math.pow(x - sp.behind[0], 2) + Math.pow(y - sp.behind[1], 2)) < sp.behind[2]) o = 0;
        if (m.home) { x -= m.home[0]; y -= m.home[1]; }
        m.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + (k !== 1 ? ' scale(' + k.toFixed(2) + ')' : ''));
        m.g.setAttribute('opacity', o.toFixed(2));
      });
      var e = Math.min(1, t / .8);
      e = e < .5 ? 4 * e * e * e : 1 - Math.pow(2 - 2 * e, 3) / 2;
      turns.forEach(function (q) { q.g.setAttribute('transform', 'rotate(' + (q.t.deg * e).toFixed(1) + ' ' + q.t.at[0] + ' ' + q.t.at[1] + ')'); });
    }
    function tick(now) {
      /* The card this picture was on is gone: stop for good. */
      if (!document.contains(B.svg)) { playing = false; return; }
      if (lastT !== null) clock += Math.min(.05, (now - lastT) / 1000);
      lastT = now; draw(clock); raf = requestAnimationFrame(tick);
    }
    function play(on) {
      playing = on; cancelAnimationFrame(raf); lastT = null;
      if (on) raf = requestAnimationFrame(tick);
      if (playBtn) playBtn.textContent = on ? 'Pause' : 'Play';
    }
    function startStep(i, byKey) {
      stopFlow(); B.clear(); stepAt = i; clock = 0;
      var st = pic.steps[i], n = pic.steps.length;
      function track(d) { var p = B.el('path', { d: d, fill: 'none', stroke: 'none' }, B.layers.flow); return { p: p, len: p.getTotalLength() }; }
      (st.hide || []).forEach(function (k) { Array.prototype.forEach.call(B.groups(k), hideStill); });
      (st.clone || []).forEach(function (cl) {
        var src = B.groups(cl.part)[cl.index || 0], t = track(cl.path), wrap = B.el('g', {}, B.layers.flow), copy = src.cloneNode(true);
        ['data-part', 'tabindex', 'role', 'aria-label', 'style', 'data-sf-enter'].forEach(function (a) { copy.removeAttribute(a); });
        wrap.appendChild(copy); hideStill(src);
        movers.push({ g: wrap, path: t.p, len: t.len, spec: { dur: cl.dur, fade: .08 }, off: cl.phase || 0, home: cl.home });
      });
      (st.emit || []).forEach(function (em) {
        var t = track(em.path);
        for (var k = 0; k < em.n; k++) {
          var g = B.el('g', {}, B.layers.flow);
          g.innerHTML = em.shape;
          movers.push({ g: g, path: t.p, len: t.len, spec: em, off: k / em.n + (em.phase || 0), home: null });
        }
      });
      (st.turn || []).forEach(function (tn) {
        Array.prototype.forEach.call(B.groups(tn.part), function (g) {
          turns.push({ g: g, t: tn });
          undo.push(function () { g.removeAttribute('transform'); });
        });
      });
      F.title('Step ' + (i + 1) + ' of ' + n, st.name);
      F.say(st.text);
      if (st.tag) B.tag(st.tag, '#3567e0', 150, st.tagAt);
      F.acts.textContent = '';
      var back = button('Back', 'secondary', function (k) { startStep(stepAt - 1, k); });
      back.disabled = i === 0;
      playBtn = button('Pause', 'secondary', function () { play(!playing); });
      var next = i < n - 1 ? button('Next step', 'primary', function (k) { startStep(stepAt + 1, k); })
                           : button('Learn the parts', 'primary', function () { setMode('learn'); });
      F.acts.appendChild(back); F.acts.appendChild(playBtn); F.acts.appendChild(next);
      if (byKey) next.focus({ preventScroll: true });
      /* With reduced motion the step is a still frame; Play is there for anyone who wants it. */
      var calm = reduced();
      draw(calm ? 1.3 : 0); play(!calm);
    }
    function count() { return Object.keys(seen).length; }
    function setMode(m) {
      stopFlow(); B.clear(); mode = m;
      seg.className = 'sfx-seg' + (m === 'learn' ? ' sfx-two' : '');
      bWatch.setAttribute('aria-pressed', m === 'watch'); bLearn.setAttribute('aria-pressed', m === 'learn');
      host.setAttribute('data-sfx-view', m);
      if (m === 'watch') { startStep(0); return; }
      var all = Object.keys(B.names).length;
      F.title(count() ? count() + ' of ' + all + ' parts explored' : 'Start here', 'Tap any part');
      F.say('You will see its name and what it does.');
      F.acts.textContent = '';
      playBtn = null;
    }
    function learn(part) {
      if (!part) return;
      seen[part] = true;
      B.spotlight(part);
      F.title(count() + ' of ' + Object.keys(B.names).length + ' parts explored', cap(B.full(part)));
      F.say(B.facts[part]);
    }
    B.onPick(function (part, x, y) {
      if (mode === 'watch') { play(!playing); return; }
      /* the part under the finger wins; a near miss only helps when nothing is under it */
      if (!part && x !== undefined) {
        part = B.around(x, y, B.slop(false), function (p) { return B.small[p]; }) ||
               B.around(x, y, B.slop(false), function () { return true; });
      }
      learn(part);
    });
    bWatch.onclick = function () { if (mode !== 'watch') setMode('watch'); };
    bLearn.onclick = function () { if (mode !== 'learn') setMode('learn'); };
    setMode('watch');
  }

  /* ── Find it ────────────────────────────────────────────────────────────
     opts: store, parts (ids that must be asked, e.g. due ones), only (ask just
     those), count (default 6), onDone({total, first, missed:[{part,name}], tapped:[name]}) */
  function find(host, pic, opts) {
    opts = opts || {};
    var B = board(pic);
    host.textContent = '';
    var bar = mk('div', 'sfx-bar'); bar.setAttribute('aria-hidden', 'true');
    var fill = mk('i'); bar.appendChild(fill); host.appendChild(bar);
    var F = frame(host, B);

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var must = (opts.parts || []).filter(function (p) { return B.names[p]; });
    var list = shuffle(must.slice()).slice(0, opts.count || 6);
    if (!opts.only || !list.length) {
      shuffle(pic.ask.slice()).forEach(function (p) {
        if (list.length < (opts.count || 6) && list.indexOf(p) < 0) list.push(p);
      });
    }
    var queue = shuffle(list.slice()).map(function (k) { return { k: k, retry: false }; });
    var total = list.length, done = 0, first = 0, missed = [], tapped = [], target = null, open = false, again = false, timer = 0, over = false;

    function setBar() { fill.style.transform = 'scaleX(' + (total ? done / total : 0) + ')'; }
    function next() {
      clearTimeout(timer);
      if (!document.contains(B.svg)) return;
      B.clear(); F.acts.textContent = ''; F.say('');
      if (!queue.length) { finish(); return; }
      var item = queue.shift();
      target = item.k; again = item.retry; open = true;
      host.setAttribute('data-sfx-target', target);
      F.title(again ? 'You missed this one. Try again.' : done + ' of ' + total + ' done',
              'Tap ' + (ART[target] === undefined ? 'the ' : ART[target]) + B.full(target));
      setBar();
    }
    function right(part) { return part === target || !!(pic.accepts[target] && pic.accepts[target][part]); }
    function answer(part, x, y, byKey) {
      if (!open) return;
      var ok = part && right(part);
      if (!ok && x !== undefined && B.small[target] && B.around(x, y, B.slop(!!part), function (p) { return p === target; })) { ok = true; part = target; }
      if (!part) { F.say('That spot is not a part. Tap one of the shapes.'); return; }
      open = false; B.clear();
      host.classList.toggle('sfx-still', !!byKey);       // keyboard answers do not animate
      if (!again && opts.store) schedule(opts.store, pic.id, target, ok);
      if (ok) {
        done++; if (!again) first++;
        B.outline(target, '#157347', 'sfx-lock'); B.tag(target, '#157347', 80);
        F.say(part !== target ? pic.accepts[target][part] : 'Yes, you found ' + B.the(target) + '.', 'good');
        setBar();
        timer = setTimeout(next, window.SFX_FAST ? 0 : 1300);
      } else {
        if (!again) {
          missed.push({ part: target, name: B.names[target][0] });
          tapped.push(B.names[part][0]);
          queue.splice(Math.min(2, queue.length), 0, { k: target, retry: true });
        } else done++;
        /* red shakes first, then the eye is led to the right place */
        B.outline(part, '#b3261e', 'sfx-shake'); B.outline(target, '#3567e0', 'sfx-lock', 280);
        B.ring(target, '#3567e0', 280); B.tag(target, '#3567e0', 420);
        F.say('Not quite. Red is what you tapped: ' + B.the(part) + '. Blue shows ' + B.the(target) + '.', 'bad');
        var b = button('Got it', 'primary', next);
        F.acts.appendChild(b);
        b.focus({ preventScroll: true });
      }
    }
    function finish() {
      if (over) return;
      over = true; open = false; target = null; done = total; setBar();
      host.removeAttribute('data-sfx-target');
      var names = missed.map(function (m) { return m.part; });
      F.title('Finished', first + ' of ' + total + ' on the first try');
      list.forEach(function (k, i) { B.outline(k, names.indexOf(k) < 0 ? '#157347' : '#3567e0', 'sfx-lock', i * 70); });
      F.say(missed.length ? 'Green parts you knew. The ' + (missed.length === 1 ? 'one you missed comes' : missed.length + ' you missed come') +
                            ' back on another day. Tap a name to see it.' : 'You found every part on the first try.');
      missed.forEach(function (m) {
        F.acts.appendChild(button(cap(m.name), 'secondary', function () { B.clear(); B.spotlight(m.part); F.say(cap(B.full(m.part)) + ': ' + B.facts[m.part]); }));
      });
      if (opts.onDone) opts.onDone({ total: total, first: first, missed: missed, tapped: tapped });
    }
    B.onPick(answer);
    next();
  }

  /* ── slots fill themselves ──────────────────────────────────────────────
     The lesson card stores each of its parts as a STRING and re-inserts it on
     every page turn, so listeners cannot travel with it. A slot is an empty
     div; whenever one appears on the page it is filled here. */
  function fill(host) {
    if (host.getAttribute('data-sfx-on')) return;
    var id = host.getAttribute('data-sfx');
    host.setAttribute('data-sfx-on', '1');
    function go(pic) { if (document.contains(host)) explore(host, pic); }
    if (ready[id]) { go(ready[id]); return; }
    load(id).then(go).catch(function () {
      /* The lesson's words are all still there; only the picture is missing. */
      host.textContent = 'The picture did not load. Reload the page to try again.';
      host.className = 'sfx sfx-failed';
    });
  }
  function scan() { Array.prototype.forEach.call(document.querySelectorAll('.sfx[data-sfx]:not([data-sfx-on])'), fill); }
  function slot(id) { return known(id) ? '<div class="sfx" data-sfx="' + id + '"></div>' : ''; }

  var CSS = [
    '.sfx{display:flex;flex-direction:column;gap:8px;min-width:0;--sfx-out:cubic-bezier(0.23,1,0.32,1);--sfx-both:cubic-bezier(0.77,0,0.175,1)}',
    '.sfx[data-sfx]{min-height:min(560px,70vh)}',
    '.sfx-seg{display:grid;grid-template-columns:1fr 1fr;position:relative;border:1.5px solid rgba(120,130,160,.28);border-radius:12px;padding:3px}',
    '.sfx-thumb{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/2);border-radius:9px;background:#3567e0;transition:transform 200ms var(--sfx-both)}',
    '.sfx-two .sfx-thumb{transform:translateX(100%)}',
    '.sfx-seg button{position:relative;border:0;background:none;height:36px;font:600 14px "DM Sans",system-ui,sans-serif;color:var(--ink,#1a1d2e);cursor:pointer;transition:color 200ms ease}',
    '.sfx-seg button[aria-pressed="true"]{color:#fff}',
    '.sfx-bar{height:4px;background:rgba(120,130,160,.22);border-radius:4px;overflow:hidden}',
    '.sfx-bar i{display:block;height:100%;width:100%;background:#3567e0;transform-origin:left;transform:scaleX(0);transition:transform 250ms var(--sfx-out)}',
    /* a fixed height, so a long name never moves the picture under a finger */
    '.sfx-ask{min-height:58px}',
    '.sfx-step{margin:0;font-size:13px;color:var(--muted,#5b6275)}',
    '.sfx-q{margin:0;font:400 25px/1.2 "Instrument Serif",Georgia,serif;color:var(--ink,#1a1d2e)}',
    '.sfx-q.sfx-long{font-size:20px}',
    '.sfx-stage{background:#f7f9fe;border:1px solid rgba(120,130,160,.28);border-radius:14px;padding:6px}',
    '.sfx-stage.sfx-night{background:#0b1026}',        /* the space pictures bring their own night */
    '.sfx-svg{display:block;width:100%;height:auto;max-height:max(300px,52vh);touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}',
    '.sfx-svg [data-part]{cursor:pointer;outline:none}',
    '.sfx-svg [data-part]:focus-visible{opacity:.6}',
    '.sfx-say{margin:0;min-height:44px;font-size:15px;line-height:1.45;color:var(--ink,#1a1d2e);font-weight:500}',
    '.sfx-say.sfx-good{color:#157347}.sfx-say.sfx-bad{color:#b3261e}',
    'body.dark .sfx-say.sfx-good{color:#6fd39b}body.dark .sfx-say.sfx-bad{color:#ff9b92}',
    '.sfx-acts{display:flex;flex-wrap:wrap;gap:8px}.sfx-acts:empty{display:none}',
    '.sfx-note{margin:0;font-size:12px;color:var(--muted,#5b6275)}',
    '.sfx-failed{min-height:0!important;font-size:14px;color:var(--muted,#5b6275)}',
    /* Motion: only transform and opacity, and nothing moves while someone is just looking. */
    '.sfx-veil{opacity:0;transition:opacity 200ms var(--sfx-out)}.sfx-veil.sfx-on{opacity:1}',
    '.sfx-lock,.sfx-shake,.sfx-ring,.sfx-pop{transform-box:fill-box;transform-origin:center}',
    '.sfx-lock{animation:sfxLock 220ms var(--sfx-out) both}',
    '.sfx-shake{animation:sfxShake 260ms var(--sfx-out)}',
    '.sfx-ring{animation:sfxRing 800ms var(--sfx-out) both;opacity:0}',
    '.sfx-pop{animation:sfxPop 180ms var(--sfx-out) both}',
    '@keyframes sfxLock{from{opacity:0;transform:scale(1.09)}}',
    '@keyframes sfxShake{20%{transform:translateX(-6px)}45%{transform:translateX(5px)}70%{transform:translateX(-2px)}}',
    '@keyframes sfxRing{0%{opacity:0;transform:scale(2.4)}40%{opacity:1;transform:scale(1)}75%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}',
    '@keyframes sfxPop{from{opacity:0;transform:translateY(6px) scale(.95)}}',
    '@keyframes sfxFade{from{opacity:0}}',
    '.sfx-still .sfx-marks *{animation:none!important}.sfx-still .sfx-ring{display:none}',
    '@media (prefers-reduced-motion:reduce){.sfx-lock,.sfx-shake,.sfx-pop{animation:sfxFade 200ms ease both}.sfx-ring{display:none}.sfx-thumb,.sfx-bar i{transition:none}}'
  ].join('');

  function boot() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    if (window.MutationObserver) new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    scan();
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);

  window.SFExplore = {
    all: LIST, match: match, paid: paid, load: load, slot: slot,
    find: find, due: due, schedule: schedule, ready: ready
  };
})();
