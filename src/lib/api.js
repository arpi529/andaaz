export async function analyzePhotos(payload) {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) throw new Error('api');
  const data = await response.json();
  if (!data.report) throw new Error('api');
  return data.report;
}
