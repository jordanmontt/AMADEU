import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Verses from './Verses.astro';

async function render(body: string): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(Verses, { props: { body } });
}

describe('Verses', () => {
  it('shows one paragraph per stanza and one line per verse (RF-16)', async () => {
    const html = await render('uno\ndos\n\ntres\n');

    expect(html.match(/<p\b/g)).toHaveLength(2);
    expect(html).toMatch(/uno<br[^>]*>dos/);
  });

  it('turns a note call into a superscript link to its note, out of the search index (RF-21)', async () => {
    const html = await render('querida[^4] ciudad\n');

    expect(html).toMatch(
      /querida<sup class="call" data-pagefind-ignore[^>]*><a href="#nota-4" id="llamada-4" aria-label="Nota 4"[^>]*>4<\/a><\/sup> ciudad/,
    );
  });

  it('keeps the spaces that indent a verse (RF-16)', async () => {
    const html = await render('qué tal vez veamos cristalizar\n            si lo damos\n');

    // The page keeps them visible with `white-space: pre-wrap` (tests/e2e/text-page.spec.ts).
    expect(html).toContain('            si lo damos');
  });
});
