import Gtts from 'gtts';

const MAX_SPEECH_TEXT_LENGTH = 4000;
const MAX_CHUNK_LENGTH = 90;

export default function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const { text, language = 'en' } = request.body || {};
  if (typeof text !== 'string' || !text.trim()) {
    return response.status(400).json({ error: 'Speech text required' });
  }
  if (language !== 'en' && language !== 'hi') {
    return response.status(400).json({ error: 'Invalid language' });
  }
  if (text.length > MAX_SPEECH_TEXT_LENGTH) {
    return response.status(413).json({ error: 'Speech text too long' });
  }

  const speechText = chunkText(text);
  const audioStream = new Gtts(speechText, language).stream();
  response.setHeader('Content-Type', 'audio/mpeg');
  response.setHeader('Cache-Control', 'no-store');
  audioStream.on('error', () => {
    if (!response.headersSent) {
      response.status(502).json({ error: 'Audio generation failed' });
    } else {
      response.destroy();
    }
  });
  audioStream.pipe(response);
}

function chunkText(text) {
  const sentences = text
    .split(/(?<=[।!?])\s+|(?<!\d)\.\s+|\n+/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  const chunks = sentences.flatMap(splitLongSentence);
  return chunks.join('\n');
}

function splitLongSentence(sentence) {
  const chunks = [];
  let remaining = sentence;
  while (remaining.length > MAX_CHUNK_LENGTH) {
    let breakAt = remaining.lastIndexOf(' ', MAX_CHUNK_LENGTH);
    if (breakAt <= 0) breakAt = MAX_CHUNK_LENGTH;
    chunks.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}
