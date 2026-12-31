'use strict';
/* The whole prompt must fit, or the model never sees the part that matters.
   app.html builds roughly 21k characters and puts the JSON skeleton, the
   QUESTION TYPE LOCK and the "output only JSON" instruction at the END - so a
   12000-char cap discarded exactly the things the response is graded against,
   and the model was left guessing the shape from the prose above it. It was
   silently dropping ~7k characters even before the extended formats were
   added, which is the most likely reason day payloads arrived with fields
   missing and keyTerms sometimes as strings rather than objects.

   Claude Haiku 4.5 takes a 200k-token context; 12000 chars is about 3k tokens.
   60000 leaves generous headroom over the current prompt plus the 3500-char
   notes budget app.html allows. */
const { requireUser, allow } = require('./_account');

const MAX_PROMPT_CHARS = 60000;
/* A real day comes back in about forty seconds - measured, not guessed -
   so a 45s abort left five seconds of headroom and days were being killed
   just short of the finish. vercel.json now asks for the full 60s the
   platform allows; this stops a little short of it so the function returns
   a JSON error rather than being killed by the platform, which the client
   cannot tell apart from a network failure. */
const FETCH_TIMEOUT_MS = 55000;

function fetchWithTimeout(url, opts, ms) {
  opts = opts || {};
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms || FETCH_TIMEOUT_MS);
  return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(id));
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || 'https://studyflow-ten-vert.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  /* Signed-in learners and teachers only. This answered anyone, so anyone
     could spend the Anthropic key from a script (api/_account.js). */
  const user = await requireUser(req, res);
  if (!user) return;
  /* And a daily cap per account (api/_account.js DAILY): a sign-in alone
     still let one account run the model all day. 429 daily_limit. */
  if (!(await allow(res, user, 'ai'))) return;

  const { prompt, job } = req.body || {};
  if (!prompt || typeof prompt !== 'string' || !prompt.trim())
    return res.status(400).json({ error: 'prompt must be a non-empty string' });

  const trimmedPrompt = prompt.slice(0, MAX_PROMPT_CHARS);
  /* Truncation here is never harmless - it removes the tail, which is where
     the schema lives. Say so rather than failing silently. */
  if (prompt.length > MAX_PROMPT_CHARS) {
    console.warn('[generate.js] prompt truncated:', prompt.length, '->', MAX_PROMPT_CHARS,
                 '- the JSON skeleton may have been cut off');
  }
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Server misconfiguration' });

  const t0 = Date.now();
  try {
    /* The second look at a lesson and its repair (app.html checkBites) go to Haiku 5.5: on
       lessons with known mistakes (Dec 31) 4.5 found none of the wrong facts
       and 5.5 at low effort found most, in 6-9s, for less money. It thinks
       first, so its answer is the first TEXT block, not content[0]. */
    let checking = job === 'check';
    const ask = (ms) => fetchWithTimeout('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: checking ? 'claude-haiku-5-5' : 'claude-haiku-4-5-20251001',
        ...(checking ? { output_config: { effort: 'low' } } : {}),
        max_tokens: 8096,
        system: [
          'You are a study plan generator. STRICT RULES:',
          '1. Output ONLY valid compact JSON — no whitespace between tokens, no line breaks, no markdown, no code fences.',
          '2. Never truncate — output the COMPLETE JSON even if it means shorter values.',
          '3. Every empty string "" must be replaced with REAL content from the student notes.',
          '4. All string values must be under 180 characters.',
          '5. Never add commentary, explanations, or text outside the JSON object.',
          '6. The JSON must start with { and end with } on the very last character you output.'
        ].join(' '),
        messages: [{ role: 'user', content: trimmedPrompt }]
      })
    }, ms);

    let response = await ask(FETCH_TIMEOUT_MS);
    if (checking && !response.ok) { console.warn('[generate.js] the check model answered', response.status, '- using the usual one'); checking = false; response = await ask(FETCH_TIMEOUT_MS - (Date.now() - t0)); }

    /* Anthropic's per-minute limits (429) and its overload answer (529) are
       not errors a learner can fix, and a day is two long calls back to back.
       Wait the time Anthropic asks for, once, if the 60s the platform allows
       still has room for a whole second call (Nov 2026). */
    if (response.status === 429 || response.status === 529) {
      const wait = Math.min(Math.max(parseFloat(response.headers.get('retry-after')) || 6, 2), 12) * 1000;
      const left = 57000 - (Date.now() - t0);
      console.warn('[generate.js] Anthropic', response.status, 'waiting', wait, 'ms; left', left);
      if (left > wait + 15000) {
        await new Promise((r) => setTimeout(r, wait));
        response = await ask(57000 - (Date.now() - t0) - 1500);
      }
    }

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error('[generate.js] Anthropic error', response.status, errText.slice(0, 200),
                    'ms=' + (Date.now() - t0), 'retry-after=' + (response.headers.get('retry-after') || ''));
      /* What Anthropic said, short, so the page can show the real reason. */
      let detail = '';
      try { const j = JSON.parse(errText); detail = j && j.error ? String(j.error.type || '') + ' ' + String(j.error.message || '') : ''; } catch (e) { /* not JSON */ }
      detail = (response.status + ' ' + detail).trim().slice(0, 160);
      if (response.status === 429 || response.status === 529) {
        return res.status(503).json({ error: 'ai_busy', message: 'The AI service is busy right now.', detail });
      }
      return res.status(502).json({ error: 'AI service error: ' + response.status, detail });
    }

    const data = await response.json();
    const said = (data.content || []).find((b) => b && b.text);
    if (!said || data.stop_reason === 'refusal') {
      return res.status(500).json({ error: 'No response from AI' });
    }

    const stopReason = data.stop_reason || '';
    const text = said.text;

    // Log truncations for monitoring
    if (stopReason === 'max_tokens') {
      console.warn('[generate.js] Response truncated at max_tokens — client will repair');
    }

    /* One line per call, for the Vercel logs: how long it took, how much it
       wrote, and what Anthropic says is left of the per-minute limits. A day
       is two calls now; these numbers say whether they may run together. */
    const usage = data.usage || {};
    const h = (n) => response.headers.get('anthropic-ratelimit-' + n) || '';
    console.log('[generate.js] ' + JSON.stringify({
      ms: Date.now() - t0, in: usage.input_tokens, out: usage.output_tokens, stop: stopReason,
      chars: trimmedPrompt.length, job: checking ? 'check' : '',
      limits: {
        requests: h('requests-remaining') + '/' + h('requests-limit'),
        inputTokens: h('input-tokens-remaining') + '/' + h('input-tokens-limit'),
        outputTokens: h('output-tokens-remaining') + '/' + h('output-tokens-limit')
      }
    }));

    return res.status(200).json({
      result: text,
      truncated: stopReason === 'max_tokens',
      ms: Date.now() - t0,
      out: usage.output_tokens
    });

  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: 'AI service timeout — please try again' });
    }
    console.error('[generate.js]', err.message);
    return res.status(500).json({ error: 'Failed to generate plan' });
  }
};
