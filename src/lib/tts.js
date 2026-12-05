export async function requestSpeechAudio(text, language, signal) {
  const response = await fetch('/api/speech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
    signal
  });
  if (!response.ok) throw new Error('tts');
  return response.blob();
}
