'use strict';
const { requireUser, tierOf, allow } = require('./_account');

const MAX_MESSAGES = 10;
/* The study tutor is a VIP feature. lesson.html only shows its button to a
   VIP, but the button was the whole lock: the endpoint answered anyone. */
const CHAT_TIERS = { vip: 1 };
const FETCH_TIMEOUT_MS = 15000;

function fetchWithTimeout(url, opts = {}) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  return fetch(url, { ...opts, signal: ctrl.signal }).finally(() => clearTimeout(id));
}

function sanitizeContext(c) {
  // Prevents prompt injection — strips any instruction-like patterns from user content
  const strip = s => typeof s === 'string'
    ? s.replace(/ignore\s+all\s+previous/gi, '[redacted]')
         .replace(/system\s*:/gi, '[redacted]')
         .substring(0, 500)
    : '';
  const short = (s, n) => strip(s).replace(/\s+/g, ' ').trim().substring(0, n);
  const SCREENS = ['question', 'lesson', 'flashcards', 'walkthrough', 'results', 'other'];
  const pic = c.picture && typeof c.picture === 'object' && Array.isArray(c.picture.labels)
    ? {
        caption: short(c.picture.caption, 80),
        labels: c.picture.labels.slice(0, 14).map(l => short(String(l), 40)).filter(Boolean)
      }
    : null;
  return {
    subject:         strip(c.subject),
    lessonTitle:     strip(c.lessonTitle),
    lessonContent:   strip(c.lessonContent),
    currentQuestion: strip(c.currentQuestion),
    accuracy:        typeof c.accuracy === 'number' ? Math.max(0, Math.min(100, c.accuracy)) : null,
    correctCount:    typeof c.correctCount === 'number' ? c.correctCount : undefined,
    missedQuestions: Array.isArray(c.missedQuestions)
      ? c.missedQuestions.slice(0, 3).map(q => strip(String(q)))
      : [],
    // What is on the learner's screen (lesson.html chatScene, Oct 2026).
    screen:      SCREENS.includes(c.screen) ? c.screen : 'other',
    answered:    c.answered === true,
    correct:     typeof c.correct === 'boolean' ? c.correct : null,
    // The page only sends these once the question has been answered.
    yourAnswer:  c.answered === true ? short(c.yourAnswer, 160) : '',
    rightAnswer: c.answered === true ? short(c.rightAnswer, 200) : '',
    picture:     pic && pic.labels.length ? pic : null,
    grade:       short(c.grade, 30),
    // How their teacher does it (sf-method.js), read from their own notes.
    teacherWay:  short(c.teacherWay, 900),
    // A small JPEG of the picture on screen (lesson.html chatSnap). Anything
    // that is not a plain base64 JPEG of sane size is dropped, never forwarded.
    image: typeof c.image === 'string'
      && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.image)
      && c.image.length < 350000 ? c.image.slice('data:image/jpeg;base64,'.length) : ''
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || 'https://studyflow-ten-vert.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const user = await requireUser(req, res);
  if (!user) return;
  let tier = 'free';
  try { tier = await tierOf(user); } catch (e) { console.error('[chat.js] tier', e.message); }
  if (!CHAT_TIERS[tier])
    return res.status(403).json({ error: 'vip_required', message: 'The study tutor is part of VIP.' });
  if (!(await allow(res, user, 'chat'))) return;

  const { messages, context } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0)
    return res.status(400).json({ error: 'messages must be a non-empty array' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Server misconfiguration' });

  const c = sanitizeContext(context || {});

  // Validate message structure before sending to Claude
  const validMessages = messages
    .slice(-MAX_MESSAGES)
    .filter(m => m && typeof m.role === 'string' && typeof m.content === 'string')
    .map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content.slice(0, 1000) }));
  /* The conversation must open on the student's turn. The page sends its
     last 10 messages, and from the 6th question on that window starts on
     one of the tutor's replies - a reply to nothing, which the API refuses,
     so the tutor went quiet after five questions. */
  while (validMessages.length && validMessages[0].role === 'assistant') validMessages.shift();

  if (validMessages.length === 0)
    return res.status(400).json({ error: 'No valid messages' });

  if (c.image && c.picture) {
    const last = validMessages[validMessages.length - 1];
    if (last.role === 'user') last.content = [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: c.image } },
      { type: 'text', text: last.content }
    ];
  }

  const systemLines = [
    'You are an expert AI study tutor built into StudyFlow helping a student during a live study session.',
    '',
    '=== SESSION CONTEXT ===',
    c.subject         && `Subject: ${c.subject}`,
    c.lessonTitle     && `Today\'s lesson: ${c.lessonTitle}`,
    c.lessonContent   && `Lesson content: ${c.lessonContent}`,
    c.grade           && `Student's grade: ${c.grade}`,
    c.teacherWay      && `How their teacher does it, from their notes. Explain it this way and no other:\n${c.teacherWay}`,
    `On screen right now: ${c.screen === 'question' ? 'a practice question' : c.screen === 'results' ? 'the end-of-session results' : c.screen === 'flashcards' ? 'the key-term flashcards' : c.screen === 'walkthrough' ? 'a step-by-step walkthrough' : c.screen === 'lesson' ? 'the lesson card' : 'the session'}`,
    c.currentQuestion && `Current question: "${c.currentQuestion}"`,
    c.screen === 'question' && (c.answered
      ? `The student has answered it${c.correct === true ? ' correctly' : c.correct === false ? ' incorrectly' : ''}.`
      : 'The student has NOT answered it yet.'),
    c.yourAnswer      && `Their answer: "${c.yourAnswer}"`,
    c.rightAnswer     && `The right answer: "${c.rightAnswer}"`,
    c.picture         && `A picture is showing${c.picture.caption ? ` ("${c.picture.caption}")` : ''}, labelled: ${c.picture.labels.join(', ')}`,
    c.accuracy !== null && `Session accuracy: ${c.accuracy}%`,
    c.missedQuestions.length > 0 && `Struggled with: ${c.missedQuestions.join(' | ')}`,
    c.correctCount !== undefined  && `Correct so far: ${c.correctCount}`,
    '',
    '=== YOUR RULES ===',
    '1. Be specific — reference actual lesson content. No generic answers.',
    '2. Keep responses to 2-4 sentences. Clear and direct. For steps, up to 5 short numbered lines.',
    '3. If accuracy < 60%, be extra encouraging and simplify.',
    '4. For math/science, show the formula or working when relevant.',
    '5. Never say "I don\'t know" — always help based on context.',
    '6. Use "you" not "one" — warm and personal.',
    '7. If accuracy ≥ 80%, brief praise then answer.',
    '8. If the student has NOT answered the current question, never give, confirm or rule out its answer, even if asked. Give a hint or a guiding question instead.',
    '9. If a picture is showing, point to its parts by their labels when that helps.',
    c.image && c.picture && '11. You can SEE the picture (attached to the student\'s latest message). Use it for shape, position and what points to what, and name parts by their labels so the app can highlight them. Trust the label list over blurry pixels, and say so if something is unclear. The picture never changes rule 8.',
    '10. FORMAT: plain sentences only. No Markdown: no asterisks, no bold, no pound-sign headings, no tables, no LaTeX. Write × and ÷ for maths. Steps go on their own lines as "1.", "2.", "3.".',
  ].filter(Boolean).join('\n');

  try {
    const response = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 350,
        system: systemLines,
        messages: validMessages
      })
    });

    const data = await response.json();
    if (!data.content?.[0]?.text)
      return res.status(500).json({ error: 'No response from AI' });

    return res.status(200).json({ reply: data.content[0].text });
  } catch (err) {
    if (err.name === 'AbortError')
      return res.status(504).json({ error: 'AI tutor timeout — please try again' });
    console.error('[chat.js]', err.message);
    return res.status(500).json({ error: 'Chat unavailable' });
  }
};
