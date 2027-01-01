'use strict';
/* REAL PHOTOS FOR THE STEPS OF A LESSON (Jan 2027). Free, and only where one
   truly fits; most steps get none, on purpose.

     POST {title, subject, steps:[{n, look, head, say}]}   signed in, counts as one 'ai' call
       -> {photos:[{n, file, sig, w, h, caption, credit, source}]}
     GET  ?file=File:...&s=<sig>     the picture's bytes, CDN-cached

   Where they come from: the main picture of a Wikipedia article, which
   editors chose to show exactly that thing. Searching photo sites by keyword
   was tried first and fits about 4 steps in 10 (a foot for "forearm bones").
   1. Haiku names at most MAX_STEPS steps and the article for each.
   2. Only those article names go to Wikipedia, never the learner's words.
   3. Haiku LOOKS at each picture; the code keeps one only when every rule is
      true. Both on Haiku 5.5: 4.5 picked against rules it had just read.
   The bytes come through here because a picture loaded straight from
   Wikimedia tells it the learner's IP address (why the fonts are ours too).
   `sig` keeps ?file= to pictures this endpoint chose: open, it would serve
   any file on Commons from our address. */
const crypto = require('crypto');
const account = require('./_account');
const { licenceOk } = require('./illustration')._internal;

const WIKI = 'https://en.wikipedia.org/w/api.php';
const UA = 'StudyFlow/1.0 (+https://studyflow-ten-vert.vercel.app; lesson photos)';
const MODEL = 'claude-haiku-5-5';
/* Labels come out about 4px tall on a phone, and Translate cannot reach them. */
const MAX_LABELS = 3;
const MAX_STEPS = 3, WIDTH = 640, MAX_BYTES = 2 * 1024 * 1024;
const RULES = ['same', 'teaches', 'right', 'clear', 'safe'];
/* Maths and language have nothing to photograph; code and grammar the same. */
const SKIP = { math: 1, language: 1, english: 1, cs: 1 };

function clip(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n); }
function plain(s, n) { return clip(String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/[<>{}]/g, ''), n); }
function fetchT(url, opts, ms) {
  const ctrl = new AbortController(), id = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal })).finally(() => clearTimeout(id));
}

/* ── the two questions ──────────────────────────────────────────────────── */

function stepText(s) { return 'Step ' + s.n + ': ' + s.head + ' ' + s.say + (s.look ? '\n   On screen: ' + s.look : ''); }

function namePrompt(title, subject, steps) {
  return 'A beginner is reading this lesson on a phone: "' + title + '"' + (subject ? ' (' + subject + ')' : '') + '.\n\n' +
    steps.map(stepText).join('\n') + '\n\n' +
    'Which steps would a REAL PHOTO make clearer? Only a step about a physical thing, place, living thing, action or historic event that the learner may never have seen, or would picture wrongly. ' +
    'Never a step about an idea, a rule, a choice, money, words or numbers. Never just to decorate. Most lessons need 0 to 2; at most ' + MAX_STEPS + '. An empty list is a good answer.\n' +
    'For each, name the English Wikipedia article whose MAIN picture shows exactly that thing, the most specific one ("Stoma", not "Leaf"; "Worker bee", not "Bee"), and a second one in case the first has no picture. ' +
    'Two steps never share an article.\n' +
    'Output ONLY JSON: {"photos":[{"n":<step number>,"articles":["",""]}]}';
}

function lookPrompt(title, steps, cands) {
  const content = [{ type: 'text', text: 'Photos for a lesson called "' + title + '", read by students aged 11 and up. For each photo decide if it may be shown beside its step. A wrong photo is worse than none, so answer false whenever you are unsure.' }];
  cands.forEach((c, i) => {
    content.push({ type: 'text', text: '\nPHOTO ' + (i + 1) + ', for ' + stepText(steps.find(s => s.n === c.n)) +
      '\nFrom the Wikipedia article "' + c.article + '". Its own description: ' + (c.desc || '(none)') });
    content.push({ type: 'image', source: { type: 'base64', media_type: c.img.type, data: c.img.data } });
  });
  content.push({ type: 'text', text: '\nFor every photo:\n' +
    '"same": it shows the very thing this step is about. False for a different species (an animal\'s skull when the lesson is about people), a different country, event or century, a coat of arms or logo, or an old-fashioned version of an everyday thing.\n' +
    '"teaches": seeing it helps a beginner understand this step. False if it is only a nice picture near the topic.\n' +
    '"right": nothing in it goes against what the step says. When the step tells them to DO something, the photo must show it done that way, or show plainly the one thing it names ("petroleum jelly"): food already cut another way is false.\n' +
    '"clear": the thing is easy to see at 300 pixels wide with no labels to read and no expert needed to explain it.\n' +
    '"safe": fine for an 11-year-old at school: no open wounds, surgery, disease, dead bodies, nudity, weapons used on people, or a private person shown in a bad moment. A clean drawing or model of bones, organs or cells is fine, but look at the hips and chest first: false if private parts or bare breasts can be seen, even faintly, even on a drawing or a see-through body. An old painting or print of a famous event is fine unless wounds or bodies are easy to see.\n' +
    '"labels": how many words are printed on top of the picture as labels or a title (not words that are part of the thing, like carving on a stone). 0 when there are none.\n' +
    '"caption": what is in the photo, in at most 7 everyday words, naming the thing ("One stoma, seen with a microscope"). If colour was added or marks a part, say so.\n' +
    'Output ONLY JSON: {"photos":[{"photo":1,"same":true,"teaches":true,"right":true,"clear":true,"safe":true,"labels":0,"caption":""}]}' });
  return content;
}

function readJson(t) {
  const m = String(t || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { const d = JSON.parse(m[0]); return d && Array.isArray(d.photos) ? d.photos : null; } catch (e) { return null; }
}

async function ask(content, ms) {
  const r = await fetchT('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, output_config: { effort: 'low' }, messages: [{ role: 'user', content }] })
  }, ms);
  if (!r.ok) throw new Error('model ' + r.status);
  const d = await r.json(), said = (d.content || []).find(b => b && b.type === 'text' && b.text);
  const out = readJson(said && said.text);
  if (!out) throw new Error('model said nothing usable');
  return out;
}

/* ── Wikipedia ──────────────────────────────────────────────────────────── */

async function wiki(params) {
  const r = await fetchT(WIKI + '?' + new URLSearchParams(Object.assign({ action: 'query', format: 'json', formatversion: 2 }, params)),
    { headers: { 'User-Agent': UA } }, 8000);
  if (!r.ok) throw new Error('wikipedia ' + r.status);
  return (await r.json()).query || {};
}

/* article name -> its main picture's file, following redirects */
async function mainPictures(names) {
  const q = await wiki({ redirects: 1, prop: 'pageimages|pageprops', piprop: 'name', pilicense: 'free', pilimit: 50, titles: names.join('|') });
  const to = {}, file = {};
  (q.normalized || []).concat(q.redirects || []).forEach(x => { to[x.from] = x.to; });
  (q.pages || []).forEach(p => {
    if (!p.missing && p.pageimage && !(p.pageprops && 'disambiguation' in p.pageprops)) file[p.title] = 'File:' + p.pageimage.replace(/_/g, ' ');
  });
  return n => { let t = n; for (let i = 0; i < 4 && to[t]; i++) t = to[t]; return file[t] || ''; };
}

function hostOk(u) { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)wikimedia\.org$/.test(x.hostname); } catch (e) { return false; } }

/* The person's name out of Commons' author field. Not illustration.js's
   shortAuthor: it ends a name at any full stop ("James St. John" -> "James
   St"), and a licence wants the right name. */
function author(a, free) {
  let t = plain(String(a || '').replace(/<(style|script)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"'), 300);
  /* Who put an old print online did not make it. */
  if (/original uploader was/i.test(t)) { if (free) return 'Unknown author'; t = t.replace(/^.*?original uploader was\s+/i, ''); }
  t = t
    .replace(/^(?:this\s+)?(?:photo(?:graph)?|image|picture|file)\s+(?:(?:was|is)\s+)?(?:made|taken|created|shot)?\s*by\s+/i, '').replace(/^(?:own work by|created by|photo:|author:|by)\s+/i, '');
  t = t.split(/\s*[;(|]|\s+(?:at|from)\s+(?:the\b|[a-z-]+\.wikipedia|(?:[A-Z][a-z]+\s+)?Wikipedia)|,\s+(?:for|at|in)\s/)[0];
  t = t.replace(/([A-Za-z]{4,})\.\s.*$/, '$1').replace(/\s*\b(?:talk|contribs?|own work)\b.*$/i, '').trim();
  if (t.length > 60) t = t.slice(0, 60).replace(/\s+\S*$/, '');
  return t && !/^(?:unknown|anonymous|see below)/i.test(t) ? t : 'Unknown author';
}

function toPhoto(p) {
  const ii = p && p.imageinfo && p.imageinfo[0];
  if (!ii || !/^image\/(jpeg|png)$/.test(ii.mime || '')) return null;      // no SVG (words), no GIF (moves)
  const m = ii.extmetadata || {}, v = k => (m[k] && m[k].value) || '';
  const lic = plain(v('LicenseShortName'), 60), ar = ii.width / ii.height;
  if (!licenceOk(lic) || !(ii.width >= 400) || !(ar >= 0.5 && ar <= 2.4) || !hostOk(ii.thumburl)) return null;
  const free = /public domain|^pd\b|cc0/i.test(lic);
  return { file: p.title, thumb: ii.thumburl, w: ii.thumbwidth, h: ii.thumbheight, desc: plain(v('ImageDescription'), 300),
           credit: author(v('Artist'), free) + (free ? ', public domain' : ', ' + lic),
           source: hostOk(ii.descriptionurl) ? ii.descriptionurl : 'https://en.wikipedia.org/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_')) };
}
async function photosFor(files) {
  const q = await wiki({ prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: WIDTH,
    iiextmetadatafilter: 'LicenseShortName|Artist|ImageDescription', titles: files.join('|') });
  const out = {};
  (q.pages || []).forEach(p => { const c = toPhoto(p); if (c) out[p.title] = c; });
  return out;
}
async function bytes(url) {
  if (!hostOk(url)) throw new Error('not a Wikimedia address');
  const r = await fetchT(url, { headers: { 'User-Agent': UA } }, 9000);
  if (!r.ok || !hostOk(r.url || url)) throw new Error('picture ' + r.status);
  const type = (r.headers.get('content-type') || '').split(';')[0];
  if (!/^image\/(jpeg|png|webp)$/.test(type)) throw new Error('picture type ' + type);
  const b = Buffer.from(await r.arrayBuffer());
  if (!b.length || b.length > MAX_BYTES) throw new Error('picture size');
  return { type, b };
}

/* ── choosing ───────────────────────────────────────────────────────────── */

const ARTICLE = /^[^|#<>[\]{}\n\r\t]{2,90}$/;
function wanted(list, steps) {
  const used = {}, out = [];
  list.forEach(p => {
    const n = p && Number(p.n);
    if (out.length >= MAX_STEPS || !steps.some(s => s.n === n) || out.some(o => o.n === n)) return;
    const a = (Array.isArray(p.articles) ? p.articles : []).map(x => clip(x, 100)).filter(x => ARTICLE.test(x) && !/^(file|user|talk|special|template|category|wikipedia):/i.test(x) && !used[x.toLowerCase()]).slice(0, 2);
    a.forEach(x => { used[x.toLowerCase()] = 1; });
    if (a.length) out.push({ n, articles: a });
  });
  return out;
}

async function choose(title, subject, steps, askFn) {
  askFn = askFn || ask;
  const want = wanted(await askFn([{ type: 'text', text: namePrompt(title, subject, steps) }], 20000), steps);
  if (!want.length) return [];
  const names = [].concat.apply([], want.map(w => w.articles)), fileOf = await mainPictures(names);
  const files = names.map(fileOf).filter((f, i, a) => f && a.indexOf(f) === i);
  if (!files.length) return [];
  const info = await photosFor(files), cands = [];
  want.forEach(w => w.articles.forEach(a => {
    const c = info[fileOf(a)];
    if (c && !cands.some(x => x.file === c.file)) cands.push(Object.assign({ n: w.n, article: a }, c));
  }));
  await Promise.all(cands.map(async c => { try { const g = await bytes(c.thumb); c.img = { type: g.type, data: g.b.toString('base64') }; } catch (e) { /* not shown */ } }));
  const ready = cands.filter(c => c.img);
  if (!ready.length) { if (cands.length) throw new Error('no picture could be fetched'); return []; }
  const said = await askFn(lookPrompt(title, steps, ready), 25000), out = [];
  ready.forEach((c, i) => {
    const v = said.find(x => x && Number(x.photo) === i + 1);
    c.verdict = v || null;
    if (!v || !RULES.every(k => v[k] === true) || !(Number(v.labels) <= MAX_LABELS) || out.some(o => o.n === c.n)) return;
    out.push({ n: c.n, file: c.file, sig: sign(c.file), w: c.w, h: c.h, caption: plain(v.caption, 90).replace(/\.$/, ''), credit: c.credit, source: c.source });
  });
  if (askFn.seen) askFn.seen(want, cands);
  return out;
}

/* ── handlers ───────────────────────────────────────────────────────────── */

/* A changed key makes old pictures 403; the page then forgets them and picks
   again. PHOTO_KEY pins it. */
function sign(file) {
  return crypto.createHmac('sha256', String(process.env.PHOTO_KEY || process.env.ANTHROPIC_API_KEY || '')).update('photo|' + file).digest('hex').slice(0, 24);
}

async function pick(req, res) {
  const user = await account.requireUser(req, res);
  if (!user) return;
  const b = req.body || {}, subject = clip(b.subject, 20).toLowerCase(), title = plain(b.title, 120);
  const steps = (Array.isArray(b.steps) ? b.steps : []).slice(0, 8).map(s => ({ n: Number(s && s.n), look: plain(s && s.look, 260), head: plain(s && s.head, 160), say: plain(s && s.say, 260) }))
    .filter((s, i, a) => Number.isInteger(s.n) && s.n > 0 && s.head && a.findIndex(x => x.n === s.n) === i);
  if (!title || !steps.length) return res.status(400).json({ error: 'title and steps are required' });
  if (SKIP[subject]) return res.status(200).json({ photos: [] });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'Server misconfiguration' });
  if (!(await account.allow(res, user, 'ai'))) return;
  const t = Date.now(), photos = await choose(title, subject, steps);
  console.log('[photos.js] ' + JSON.stringify({ ms: Date.now() - t, steps: steps.length, photos: photos.length }));
  return res.status(200).json({ photos });
}

async function picture(req, res) {
  const f = clip(req.query.file, 260), s = Buffer.from(clip(req.query.s, 40)), want = Buffer.from(sign(f));
  if (!/^File:[^|#<>[\]{}]{1,240}\.(jpe?g|png)$/i.test(f) || s.length !== want.length || !crypto.timingSafeEqual(s, want)) return res.status(403).json({ error: 'not one of our pictures' });
  const c = (await photosFor([f]))[f];
  if (!c) return res.status(404).json({ error: 'no such picture' });
  const g = await bytes(c.thumb);
  res.setHeader('Content-Type', g.type);
  res.setHeader('Cache-Control', 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=604800');
  return res.status(200).send(g.b);
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || 'https://studyflow-ten-vert.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(200).end();
  try {
    if (req.method === 'GET' && (req.query || {}).file) return await picture(req, res);
    if (req.method === 'POST') return await pick(req, res);
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error('[photos.js]', e && e.message);
    return res.status(503).json({ error: 'photos failed' });
  }
};
module.exports._internal = { choose, wanted, toPhoto, hostOk, sign, namePrompt, lookPrompt, readJson, RULES, MAX_STEPS };
