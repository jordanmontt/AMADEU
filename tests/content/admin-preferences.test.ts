/**
 * The admin panel opens in Spanish (ADR 0059): public/admin/preferences.js stores Spanish as
 * Sveltia's language before Sveltia starts, unless the person chose another language.
 */
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const script = readFileSync('public/admin/preferences.js', 'utf8');
const KEY = 'sveltia-cms.prefs';

/** Runs the script on a fresh storage holding `stored`, and gives back what it holds after. */
function preferencesAfter(stored?: string): unknown {
  const items = new Map<string, string>(stored === undefined ? [] : [[KEY, stored]]);
  const localStorage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  };
  runInNewContext(script, { globalThis: { localStorage }, JSON });
  return JSON.parse(items.get(KEY) ?? 'null');
}

describe('admin panel language (RF-65)', () => {
  it('is Spanish the first time someone opens the panel', () => {
    expect(preferencesAfter()).toEqual({ locale: 'es-ES' });
  });

  it('replaces "follow the browser" with Spanish and keeps the other settings', () => {
    expect(preferencesAfter(JSON.stringify({ locale: 'auto', theme: 'dark' }))).toEqual({
      locale: 'es-ES',
      theme: 'dark',
    });
  });

  it('keeps a language the person chose', () => {
    expect(preferencesAfter(JSON.stringify({ locale: 'fr' }))).toEqual({ locale: 'fr' });
  });

  it('starts over from Spanish when the stored settings are unreadable', () => {
    expect(preferencesAfter('{not json')).toEqual({ locale: 'es-ES' });
  });
});
