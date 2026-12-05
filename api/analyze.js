const LANGUAGE_INSTRUCTIONS = {
  en: 'Reply only in clear, simple English, plain text with no markdown. Use these numbered sections: 1. Problem 2. Ideal crop conditions 3. Fertilizer and irrigation 4. Treatment and spraying time.',
  hi: 'Reply only in simple Hindi, plain text, no markdown or symbols, using these numbered sections: 1. समस्या 2. फसल के लिए आदर्श स्थितियाँ 3. खाद और सिंचाई 4. उपचार और छिड़काव का समय.'
};
const SHARED_ANALYSIS_INSTRUCTIONS = 'You are an agriculture expert advising Indian farmers. Identify the crop, growth stage, soil condition and any disease, pest or nutrient problem from the photos. Suggest neem-based or other integrated pest management first. Mention chemical pesticides only if CIBRC-registered in India and tell the farmer to follow the label dose and waiting period. Do not advise spraying if rain is forecast within 24 hours. If unsure, say so and advise visiting the nearest Krishi Vigyan Kendra.';
const MAX_IMAGE_BASE64_LENGTH = 2 * 1024 * 1024;
const MAX_WEATHER_JSON_LENGTH = 10000;
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const { crop, soil, weather, language = 'en' } = request.body || {};
  if (language !== 'en' && language !== 'hi') {
    return response.status(400).json({ error: 'Invalid language' });
  }
  if (!isValidImage(crop) || !isValidImage(soil)) {
    return response.status(400).json({ error: 'Invalid photo' });
  }
  if (!crop && !soil) return response.status(400).json({ error: 'Photo required' });
  const weatherJson = JSON.stringify(weather || {});
  if (weatherJson.length > MAX_WEATHER_JSON_LENGTH) {
    return response.status(400).json({ error: 'Invalid weather data' });
  }
  if (!process.env.GROQ_API_KEY || !process.env.GROQ_MODEL) {
    return response.status(500).json({ error: 'विश्लेषण सेवा अभी उपलब्ध नहीं है' });
  }

  const imageParts = [];
  if (crop) imageParts.push(createImagePart(crop));
  if (soil) imageParts.push(createImagePart(soil));

  const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL,
      temperature: 0.3,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'text',
            text: `${SHARED_ANALYSIS_INSTRUCTIONS} ${LANGUAGE_INSTRUCTIONS[language]}\nWeather data: ${weatherJson}`
          },
          ...imageParts
        ]
      }]
    })
  });

  if (!upstream.ok) {
    return response.status(upstream.status).json({ error: 'विश्लेषण सेवा उपलब्ध नहीं है' });
  }
  const result = await upstream.json();
  const report = result.choices?.[0]?.message?.content;
  if (!report) return response.status(502).json({ error: 'Report unavailable' });
  return response.status(200).json({ report });
}

function isValidImage(image) {
  if (image === null || image === undefined) return true;
  return typeof image === 'string'
    && image.length <= MAX_IMAGE_BASE64_LENGTH
    && BASE64_PATTERN.test(image);
}

function createImagePart(base64) {
  return {
    type: 'image_url',
    image_url: { url: `data:image/jpeg;base64,${base64}` }
  };
}
