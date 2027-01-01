import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import createEmotionServer from '@emotion/server/create-instance';
import { AppContent } from './App';
import { FALLBACK_GARAGES } from './data/garagesData';

export const PUBLIC_ROUTES = [
  '/',
  '/garages',
  '/fix-it',
  '/privacy',
  '/privacy-policy',
  '/terms',
  '/imprint',
  '/legal',
  '/impressum',
  ...FALLBACK_GARAGES.map((garage) => `/garages/${garage.slug}`),
];

export function renderRoute(url) {
  const cache = createCache({ key: 'css' });
  const { extractCriticalToChunks, constructStyleTagsFromChunks } =
    createEmotionServer(cache);

  const html = renderToString(
    <CacheProvider value={cache}>
      <StaticRouter location={url}>
        <AppContent />
      </StaticRouter>
    </CacheProvider>
  );

  const chunks = extractCriticalToChunks(html);
  const styleTags = constructStyleTagsFromChunks(chunks);

  return { html, styleTags };
}
