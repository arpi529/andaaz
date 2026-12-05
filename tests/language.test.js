import assert from 'node:assert/strict';
import test from 'node:test';
import analyzeHandler from '../api/analyze.js';
import speechHandler from '../api/speech.js';
import { requestSpeechAudio } from '../src/lib/tts.js';

test('analysis prompt uses the selected report language', async (t) => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.GROQ_API_KEY;
  const originalModel = process.env.GROQ_MODEL;
  const prompts = [];
  process.env.GROQ_API_KEY = 'test-key';
  process.env.GROQ_MODEL = 'test-model';
  globalThis.fetch = async (_url, options) => {
    const request = JSON.parse(options.body);
    prompts.push(request.messages[0].content[0].text);
    return {
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'Test report' } }] })
    };
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = originalApiKey;
    if (originalModel === undefined) delete process.env.GROQ_MODEL;
    else process.env.GROQ_MODEL = originalModel;
  });

  for (const language of ['en', 'hi', undefined]) {
    const response = createResponse();
    await analyzeHandler({
      method: 'POST',
      body: { crop: 'YQ==', soil: null, weather: {}, language }
    }, response);
    assert.equal(response.statusCode, 200);
  }

  assert.match(prompts[0], /Reply only in clear, simple English/);
  assert.match(prompts[1], /Reply only in simple Hindi/);
  assert.match(prompts[2], /Reply only in clear, simple English/);
});

test('analysis endpoint rejects unsupported languages', async () => {
  const response = createResponse();
  await analyzeHandler({
    method: 'POST',
    body: { crop: 'YQ==', soil: null, language: 'fr' }
  }, response);
  assert.equal(response.statusCode, 400);
});

test('speech endpoint rejects unsupported languages', () => {
  const response = createResponse();
  speechHandler({
    method: 'POST',
    body: { text: 'Hello, farmer.', language: 'fr' }
  }, response);
  assert.equal(response.statusCode, 400);
});

test('speech request includes the selected language', async (t) => {
  const originalFetch = globalThis.fetch;
  let requestBody;
  globalThis.fetch = async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return { ok: true, blob: async () => new Blob() };
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  await requestSpeechAudio('English report', 'en');
  assert.deepEqual(requestBody, { text: 'English report', language: 'en' });
});

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}
