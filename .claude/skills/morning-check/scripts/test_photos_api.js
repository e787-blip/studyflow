// api/photos.js: the real file with Wikipedia and the model answered here.
// Only a picture that passes EVERY rule comes back; nothing of the learner's
// goes to Wikipedia; the picture address serves only what we chose.
const path = require('path'), R = path.resolve(__dirname, '../../../../api');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'ok   ' : 'FAIL ') + m); };
process.env.ANTHROPIC_API_KEY = 'k';
const acc = require(R + '/_account.js'), gate = { user: { email: 'a@b.c' }, cap: true, spent: 0 };
acc.requireUser = async (q, r) => { if (!gate.user) { r.status(401).json({ error: 'sign_in_required' }); return null; } return gate.user; };
acc.allow = async r => { if (!gate.cap) { r.status(429).json({ error: 'daily_limit' }); return false; } gate.spent++; return true; };
const P = require(R + '/photos.js'), I = P._internal;
console.log = (l => (...a) => /^\[photos/.test(String(a[0])) || l(...a))(console.log); console.error = () => {};
const good = { same: true, teaches: true, right: true, clear: true, safe: true, labels: 0, caption: 'One stoma' };
let W;
const world = o => { W = Object.assign({ names: [{ n: 1, articles: ['Stoma', 'Guard cell'] }], look: () => good, file: {}, urls: [], asked: [] }, o); };
const J = (b, s) => ({ ok: (s || 200) < 400, status: s || 200, url: '', headers: { get: () => 'application/json' }, json: async () => b });
global.fetch = async (u, opt) => {
  u = String(u); W.urls.push(u);
  if (/anthropic/.test(u)) {
    const b = JSON.parse(opt.body), c = b.messages[0].content, pics = c.filter(x => x.type === 'image').length; W.asked.push(b);
    if (W.modelDown) return J({}, 529);
    const out = pics ? { photos: Array.from({ length: pics }, (_, i) => Object.assign({ photo: i + 1 }, W.look(i))) } : { photos: W.names };
    return J({ content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'Here: ' + (W.prose ? 'no idea' : JSON.stringify(out)) }] });
  }
  const q = new URL(u).searchParams;
  if (q.get('prop') === 'pageimages|pageprops') return J({ query: { redirects: [{ from: 'Guard cell', to: 'Stoma guard' }], pages: q.get('titles').split('|').map(t => t === 'Guard cell' ? 'Stoma guard' : t).map(t => t === 'Mercury' ? { title: t, pageimage: 'M.jpg', pageprops: { disambiguation: '' } } : t === 'Nothing' ? { title: t, missing: true } : { title: t, pageimage: t.replace(/ /g, '_') + '.jpg' }) } });
  if (q.get('prop') === 'imageinfo') return J({ query: { pages: q.get('titles').split('|').map(t => ({ title: t, missing: true, imageinfo: [Object.assign({ mime: 'image/jpeg', width: 900, height: 700, thumbwidth: 640, thumbheight: 498, thumburl: 'https://thumb.wikimedia.org/' + encodeURIComponent(t), descriptionurl: 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(t),
    extmetadata: { LicenseShortName: { value: W.lic || 'CC BY-SA 4.0' }, Artist: { value: W.by || '<a href="x">James St. John</a><script>1</script>' } } }, W.file)] })) } });
  if (/wikimedia\.org\//.test(u)) return { ok: !W.noBytes, status: W.noBytes ? 500 : 200, url: u, headers: { get: () => W.type || 'image/jpeg' }, arrayBuffer: async () => new Uint8Array(W.size || 50).buffer };
  throw new Error('unexpected ' + u);
};
const call = async (method, o) => { const r = { code: 200, h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, send(b) { this.body = b; return this; }, end() { return this; } }; await P(Object.assign({ method, query: {}, headers: {} }, o), r); return r; };
const steps = [{ n: 1, look: '', head: 'Leaves have tiny holes.', say: 'PRIVATE-NOTE they are called stomata.' }, { n: 2, head: 'They open.', say: 'x' }];
const post = b => call('POST', { body: Object.assign({ title: 'Leaves', subject: 'science', steps }, b) });
(async () => {
  world(); let r = await post(); const p = r.body.photos[0];
  ok(r.code === 200 && r.body.photos.length === 1 && p.n === 1 && p.file === 'File:Stoma.jpg', 'a fitting photo comes back, one a step');
  ok(p.credit === 'James St. John, CC BY-SA 4.0' && /^https:\/\/commons/.test(p.source) && p.w === 640, 'credited to the whole name, with its source: ' + p.credit);
  ok(W.urls.filter(u => !/anthropic/.test(u)).every(u => !/PRIVATE|Leaves|stomata/.test(u)), 'nothing of the lesson goes to Wikipedia');
  ok(W.asked.length === 2 && W.asked.every(b => b.model === 'claude-haiku-5-5'), 'two calls, both the model that obeys its rules');
  world({ lic: 'Public domain', by: 'The original uploader was Cornischong at lb.wikipedia.' }); ok((await post()).body.photos[0].credit === 'Unknown author, public domain', 'whoever uploaded an old print is not named as its maker');
  ok(/private parts/.test(I.lookPrompt('t', steps, [{ n: 1, img: { type: 'image/jpeg', data: '' } }]).pop().text), 'the check looks for private parts, on a drawing too');
  for (const k of I.RULES) { world({ look: () => Object.assign({}, good, { [k]: false }) }); ok(!(await post()).body.photos.length, 'refused when "' + k + '" is false'); world({ look: () => { const g = Object.assign({}, good); delete g[k]; return g; } }); ok(!(await post()).body.photos.length, '  and when it was not answered'); }
  world({ look: () => Object.assign({}, good, { labels: 9 }) }); ok(!(await post()).body.photos.length, 'refused when it is full of printed labels');
  world({ look: i => i ? good : Object.assign({}, good, { same: false }) }); ok((await post()).body.photos[0].file === 'File:Stoma guard.jpg', 'the second article is used when the first fails, through a redirect');
  for (const [f, m] of [[{ mime: 'image/svg+xml' }, 'an SVG'], [{ mime: 'image/gif' }, 'a GIF'], [{ width: 200, height: 150 }, 'a tiny file'], [{ width: 3000, height: 600 }, 'a long strip'], [{ thumburl: 'https://evil.example/x.jpg' }, 'a picture from elsewhere'], [{ thumburl: 'https://evilwikimedia.org/x.jpg' }, 'a look-alike host']]) { world({ file: f }); r = await post(); ok(r.code === 200 && !r.body.photos.length, 'refused: ' + m); }
  for (const l of ['CC BY-NC 4.0', 'CC BY-ND 2.0', 'GFDL', 'Fair use']) { world({ lic: l }); ok(!(await post()).body.photos.length, 'refused: licence ' + l); }
  world({ names: [{ n: 1, articles: ['Mercury', 'Nothing'] }] }); ok(!(await post()).body.photos.length, 'refused: a disambiguation page and a missing one');
  world({ names: [{ n: 9, articles: ['Stoma'] }, { n: 2, articles: ['File:Secret', 'a|b', 'User:Me', '<b>'] }] }); ok(!(await post()).body.photos.length && W.urls.length === 1, 'a made-up step and bad names never reach Wikipedia');
  world({ names: [] }); r = await post(); ok(r.code === 200 && !r.body.photos.length && W.asked.length === 1, 'nothing to picture: an empty answer, one call');
  world({ look: () => Object.assign({}, good, { caption: '<img src=x onerror=1>{a} leaf' }) }); ok(!/[<>{}]/.test((await post()).body.photos[0].caption), 'no markup in a caption');
  for (const o of [{ modelDown: 1 }, { prose: 1 }, { noBytes: 1 }]) { world(o); r = await post(); ok(r.code === 503 && !r.body.photos, 'a failure is a failure, not "no photos": ' + Object.keys(o)[0]); }
  world(); let was = gate.spent; r = await post({ subject: 'math' }); ok(r.code === 200 && !W.urls.length && gate.spent === was, 'maths asks nobody and costs nothing');
  gate.user = null; ok((await post()).code === 401, 'sign-in needed'); gate.user = { email: 'a@b.c' }; gate.cap = false; ok((await post()).code === 429, 'counts toward the daily limit'); gate.cap = true;
  ok((await post({ steps: [] })).code === 400 && (await call('PUT')).code === 405, 'bad requests');
  const get = (f, s) => call('GET', { query: { file: f, s } });
  world(); r = await get(p.file, p.sig); ok(r.code === 200 && r.h['Content-Type'] === 'image/jpeg' && /s-maxage/.test(r.h['Cache-Control']) && r.body.length === 50, 'the picture is served from our address and cached');
  world(); ok((await get('File:Other.jpg', p.sig)).code === 403 && (await get(p.file, 'x')).code === 403 && (await get(p.file)).code === 403 && !W.urls.length, 'any other file is refused before a fetch');
  world({ type: 'text/html' }); r = await get(p.file, p.sig); ok(r.code === 503 && !/public/.test(r.h['Cache-Control']), 'not a picture: refused, not cached');
  world({ size: 3e6 }); ok((await get(p.file, p.sig)).code === 503, 'too big: refused');
  console.log(fails ? fails + ' FAILED' : 'PHOTOS API OK');
})();
