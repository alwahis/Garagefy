import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppContent } from './App';
import theme from './theme';
import { translations } from './i18n/translations';
import { FALLBACK_GARAGES } from './data/garagesData';

// Stub leaflet so JSDOM/Node tests don't require canvas/SVG layout internals
jest.mock('leaflet', () => ({
  map: jest.fn(() => ({
    setView: jest.fn(),
    fitBounds: jest.fn(),
    remove: jest.fn(),
  })),
  tileLayer: jest.fn(() => ({ addTo: jest.fn() })),
  layerGroup: jest.fn(() => ({ addTo: jest.fn(), clearLayers: jest.fn() })),
  divIcon: jest.fn(() => ({})),
  marker: jest.fn(() => ({
    bindPopup: jest.fn(),
    addTo: jest.fn(),
    openPopup: jest.fn(),
  })),
}));

function markupForRoute(path) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AppContent />
    </MemoryRouter>
  );
}

describe('Garagefy Design System Tokens', () => {
  test('uses strict 4-colour brand palette (yellow #FFD426, black, white, blue) with no off-brand green palette', () => {
    expect(theme.colors.sun[400]).toBe('#FFD426');
    expect(theme.colors.ink[900]).toBe('#111111');
    expect(theme.colors.brand[600]).toBe('#0B5ED7');
    expect(theme.colors.brand[800]).toBe('#012EAF');
    expect(theme.colors.emerald).toBeUndefined();
  });

  test('enforces 8-point control heights on Button sizes', () => {
    expect(theme.components.Button.sizes.xs.h).toBe('32px');
    expect(theme.components.Button.sizes.sm.h).toBe('40px');
    expect(theme.components.Button.sizes.md.h).toBe('48px');
    expect(theme.components.Button.sizes.lg.h).toBe('56px');
  });

  test('uses flat primary buttons without glow box-shadows', () => {
    expect(theme.components.Button.variants.primary.boxShadow).toBe('none');
  });
});

describe('Translations Parity (EN / FR / DE / LB)', () => {
  const enKeys = Object.keys(translations.en).sort();

  ['fr', 'de', 'lb'].forEach((lang) => {
    test(`${lang.toUpperCase()} has complete key parity with EN`, () => {
      const langKeys = Object.keys(translations[lang]).sort();
      expect(langKeys).toEqual(enKeys);
    });
  });

  test('all 4 languages include plain-language Verified checked & not-guaranteed disclosures', () => {
    ['en', 'fr', 'de', 'lb'].forEach((lang) => {
      expect(translations[lang].verifiedTitle).toBeTruthy();
      expect(translations[lang].verifiedCheckedDesc).toBeTruthy();
      expect(translations[lang].verifiedNotGuaranteeDesc).toBeTruthy();
      expect(translations[lang].verifiedShortInline).toBeTruthy();
    });
  });
});

describe('Real Garages Visibility & Verified Transparency', () => {
  let consoleErrorSpy;

  beforeAll(() => {
    const originalError = console.error;
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation((...args) => {
      if (typeof args[0] === 'string' && args[0].includes('useLayoutEffect does nothing on the server')) {
        return;
      }
      originalError(...args);
    });
  });

  afterAll(() => {
    consoleErrorSpy.mockRestore();
  });

  test('Home page displays real partner garages and explains what Verified means', () => {
    const view = markupForRoute('/');
    expect(view).toContain('Auto-Carrosserie Sàrl');
    expect(view).toContain('Carrosserie Contern');
    expect(view).toContain('/garages/auto-carrosserie-sarl');
    expect(view).toContain('What “Verified Independent” means');
    expect(view).toContain('does not guarantee repair quality');
  });

  test('Garages directory displays all 33 real garages and full Verified explanation', () => {
    const view = markupForRoute('/garages');
    expect(FALLBACK_GARAGES.length).toBe(33);
    FALLBACK_GARAGES.forEach((garage) => {
      expect(view).toContain(`/garages/${garage.slug}`);
    });
    expect(view).toContain('What we check:');
    expect(view).toContain('What it does not guarantee:');
    expect(view).toContain('Garagefy does not inspect workmanship');
  });

  test('GarageDetail page renders workshop info, Verified explanation, and nearby real shops', () => {
    const sample = FALLBACK_GARAGES[0];
    const view = markupForRoute(`/garages/${sample.slug}`);
    expect(view).toContain(sample.name);
    expect(view).toContain(sample.town);
    expect(view).toContain('What we check:');
    expect(view).toContain('What it does not guarantee:');
  });

  test('FixIt page renders quote form, real partner network summary, and Verified disclosure', () => {
    const view = markupForRoute('/fix-it');
    expect(view).toContain('Request Body Shop Quotes');
    expect(view).toContain('Real independent shops receiving your request');
    expect(view).toContain('Auto-Carrosserie Sàrl');
    expect(view).toContain('What “Verified Independent” means');
    expect(view).toContain('name="vin"');
    expect(view).toContain('name="plateNumber"');
    expect(view).toContain('name="carBrand"');
  });

  test('Legal pages render cleanly without crashing', () => {
    expect(markupForRoute('/privacy')).toContain('Privacy Policy');
    expect(markupForRoute('/terms')).toContain('Terms of Service');
    expect(markupForRoute('/imprint')).toContain('Legal Notice / Imprint');
  });
});
