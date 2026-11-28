/**
 * Shows the admin panel in Spanish (ADR 0059). Sveltia CMS ignores the `locale` option of
 * its configuration and follows the browser's language. It keeps each person's settings in
 * localStorage, under `sveltia-cms.prefs`, with `locale: 'auto'` for "follow the browser".
 * Before Sveltia starts, this sets Spanish unless the person chose another language.
 * tests/content/admin-preferences.test.ts runs it.
 */
(function preferSpanish(storage) {
  const KEY = 'sveltia-cms.prefs';
  const SPANISH = 'es-ES';
  let prefs;
  try {
    prefs = JSON.parse(storage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    prefs = {};
  }
  if (prefs.locale === undefined || prefs.locale === 'auto') {
    storage.setItem(KEY, JSON.stringify({ ...prefs, locale: SPANISH }));
  }
})(globalThis.localStorage);
