'use strict';
// api/extract.js — Extract text from images using Claude Vision
// Supports: JPG, PNG, WebP, GIF, HEIC
/* CommonJS like every other endpoint (it was the one ES module), so it can
   share the sign-in check in api/_account.js. Its CORS header was '*': any
   site could have had its visitors' browsers read photos through our key. */
const { requireUser, allow } = require('./_account');

const LAYOUT_PROMPT = `This is one page of a student's class material. Describe ONLY how the work is done and set out on it, so
someone can copy the teacher's way exactly.

Start with the line HOW THIS PAGE DOES IT: then
- copy every worked line exactly, in order, keeping what is written under or beside each side, as plain text (no
  bold or other markdown); count repeated marks such as dots one by one
- note boxes, circles, arrows, colours that mean something, tables, T-charts, number lines, diagrams and graphs,
  with their labels
- copy any instruction about how work or answers must be shown

If the page shows no particular way of doing anything, reply with exactly: NONE
Never add a step the page does not show. Do not summarise the page's topic.`;

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || 'https://studyflow-ten-vert.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const user = await requireUser(req, res);
  if (!user) return;
  if (!(await allow(res, user, 'ai'))) return;   // a scanned PDF is one call a page

  try {
    const { imageData, mediaType, filename, mode } = req.body;
    if (!imageData || !mediaType) {
      return res.status(400).json({ error: 'imageData and mediaType are required' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 4000,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: imageData
              }
            },
            {
              type: 'text',
              /* 'layout' is for a PDF page whose words were already read: only how
                 the work is done on it. Any other value is the ordinary reader;
                 the page never chooses the words of the prompt. */
              text: mode === 'layout' ? LAYOUT_PROMPT : `You are a study notes extractor. Extract ALL text and content from this image that would be useful for studying.

This could be:
- Handwritten notes from class
- Photos of textbook pages
- Slides or presentations
- Diagrams with labels
- Whiteboard photos
- Typed notes or documents

Instructions:
- Extract ALL visible text, preserving structure (headings, bullet points, lists)
- For diagrams, describe what they show AND list all text labels
- Keep vocabulary terms, definitions, formulas, and key concepts
- Maintain the original organization as much as possible
- Teachers want work done their way. If the page shows work done a particular way, also add a section headed
  HOW THIS PAGE DOES IT: copy the worked lines exactly, keeping what is written under or beside each side, and
  note boxes, circles, arrows, tables, T-charts, number lines, graphs and how answers are marked. Worked lines are
  plain text: no bold or other markdown, and count repeated marks such as dots one by one
- Do NOT add your own commentary — just extract the content
- Return ONLY the extracted notes, nothing else

Filename: ${filename || 'image'}`
            }
          ]
        }]
      })
    });

    const data = await response.json();
    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const extractedText = data.content[0].text;
    return res.status(200).json({ text: extractedText, tokens: data.usage?.input_tokens });

  } catch (err) {
    console.error('Extract error:', err);
    return res.status(500).json({ error: 'Failed to extract text from image' });
  }
};
