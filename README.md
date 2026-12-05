# Farm Lens
https://andaaz-pi.vercel.app/
## Setup

1. Create a Groq API key.
2. Copy `.env.example` to `.env.local` and add the Groq API key.
3. Install dependencies.

```bash
npm install
npx vercel dev
```

Plain `npm run dev` serves the React app but not `/api/analyze`.

## Deploy

Deploy with Vercel and add `GROQ_API_KEY` and `GROQ_MODEL` in project environment variables. Farm Lens is public and does not require user sign-in. Anyone can submit photos for analysis, which can consume the project's Groq quota.

The interface defaults to English and includes an English/Hindi switch. New crop reports and generated audio use the selected language. Hindi and English audio use the `gtts` package and Google's unofficial Translate TTS endpoint. It needs no TTS key, but Google may rate-limit or change the endpoint.

If you use a custom domain, update the canonical URL, Open Graph URLs, `public/robots.txt`, `public/sitemap.xml`, and the canonical URL in `src/hooks/usePageMeta.js`. Submit the sitemap in Google Search Console.
