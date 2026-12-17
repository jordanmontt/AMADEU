/**
 * Applies the canonical edition of Sangre y Sueño, a Word document, to its texts (ADR 0057,
 * ADR 0060): titles, sections and order for every text, and its verses and notes. Without
 * --force it only reports what it would change; with --force it writes the texts and deletes
 * the ones the manifest lists as removed.
 * Usage: npx tsx scripts/import/canonical.ts [--force]
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { parse } from 'yaml';
import { contentRoot, overwrite } from '../lib/archive';
import { docxFootnotes, docxParagraphs, splitDocx, styleNames } from '../lib/canonical';
import { markdownEntry } from '../lib/content-files';
import {
  type ExistingText,
  type Manifest,
  planCanonical,
  plainTitles,
} from '../lib/import-canonical';

const manifest = parse(readFileSync('scripts/import/data/canonical.yml', 'utf8')) as Manifest & {
  document: string;
  removed?: Record<string, string>;
};
const document = resolve(process.env.CANONICAL_DOCX ?? manifest.document);
if (!existsSync(document)) {
  throw new Error(`Not found: ${document} (set CANONICAL_DOCX)`);
}

/** One part of the .docx (a zip file), read with the system's `unzip`. */
function docxPart(name: string): string {
  return execFileSync('unzip', ['-p', document, name], { encoding: 'utf8', maxBuffer: 64e6 });
}

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
const textsDir = join(contentRoot, 'texts');

/** Texts the edition dropped, created by an earlier import of a draft (see the manifest). */
const removed = Object.keys(manifest.removed ?? {});

const existing = new Map<string, ExistingText>(
  readdirSync(textsDir)
    .filter((file) => file.endsWith('.md') && !removed.includes(basename(file, '.md')))
    .map((file) => {
      const [, frontmatter = '', body = ''] =
        FRONTMATTER.exec(readFileSync(join(textsDir, file), 'utf8')) ?? [];
      return [basename(file, '.md'), { data: parse(frontmatter) as Record<string, unknown>, body }];
    }),
);

const book = splitDocx(
  docxParagraphs(docxPart('word/document.xml'), styleNames(docxPart('word/styles.xml'))),
  docxFootnotes(docxPart('word/footnotes.xml')),
  plainTitles(manifest),
);
const printed = new Map(
  manifest.sections.map((section) => [section.id, book.get(section.heading) ?? []] as const),
);
const plan = planCanonical(manifest, printed, existing);

for (const change of ['created', 'replaced', 'reordered'] as const) {
  const ids = plan.texts.filter((text) => text.change === change).map((text) => text.id);
  console.log(`${change} (${String(ids.length)}): ${ids.join(', ')}`);
}
for (const id of removed) {
  console.log(`removed: ${id}: ${manifest.removed?.[id] ?? ''}`);
}
for (const { printed: title, reason } of plan.skipped) {
  console.log(`skipped: «${title}»: ${reason}`);
}
if (!overwrite) {
  console.log('Dry run: run with --force to write the files.');
} else {
  for (const text of plan.texts) {
    writeFileSync(join(textsDir, `${text.id}.md`), markdownEntry(text.data, text.body));
  }
  for (const id of removed) {
    rmSync(join(textsDir, `${id}.md`), { force: true });
  }
  console.log(`Wrote ${String(plan.texts.length)} texts.`);
}
