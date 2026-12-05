import { useEffect } from 'react';
import { ROUTES } from '../constants';

const DESCRIPTIONS = {
  en: {
    [ROUTES.home]: 'Get simple crop and soil advice based on photos and local weather.',
    [ROUTES.dashboard]: 'Choose a crop or soil photo to get farming advice.',
    [ROUTES.report]: 'Your crop advice report with local weather.',
    [ROUTES.privacy]: 'Privacy information about photos and data in Farm Lens.'
  },
  hi: {
    [ROUTES.home]: 'फसल और मिट्टी की फोटो से मौसम के अनुसार सरल हिंदी कृषि सलाह पाएँ।',
    [ROUTES.dashboard]: 'फसल या मिट्टी की फोटो चुनकर विशेषज्ञ हिंदी सलाह पाएँ।',
    [ROUTES.report]: 'मौसम सहित फसल सलाह रिपोर्ट।',
    [ROUTES.privacy]: 'Farm Lens में पहचान और फोटो के उपयोग की गोपनीयता जानकारी।'
  }
};

export function usePageMeta(path, language) {
  useEffect(() => {
    const indexable = path === ROUTES.home || path === ROUTES.privacy;
    const description = DESCRIPTIONS[language][path] || 'Farm Lens farming advice';
    document.documentElement.lang = language;
    document.title = path === ROUTES.privacy
      ? `${language === 'hi' ? 'गोपनीयता' : 'Privacy'} - Farm Lens`
      : 'Farm Lens';
    updateDescription(description);
    updateCanonical(path);
    updateRobots(indexable);
  }, [path, language]);
}

function updateDescription(description) {
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'description';
    document.head.appendChild(meta);
  }
  meta.content = description;
}

function updateCanonical(path) {
  const canonical = document.querySelector('link[rel="canonical"]');
  const displayPath = path === ROUTES.home ? '/' : path;
  canonical?.setAttribute('href', `https://andaaz-pi.vercel.app${displayPath}`);
}

function updateRobots(indexable) {
  let meta = document.querySelector('meta[name="robots"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'robots';
    document.head.appendChild(meta);
  }
  meta.content = indexable ? 'index,follow' : 'noindex,nofollow';
}
