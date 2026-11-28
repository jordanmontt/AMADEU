/**
 * The admin's helper pages (ADR 0059): read-only overviews of everything in the archive,
 * published or not, to find an entry by sight and open it in the panel. Sveltia shows only
 * text; these pages show the images and play the recordings.
 */
import type { ArtworkEntry, Collections, RecordingEntry, TextEntry } from './collections';

/** The texts of one section of a work, in their order. */
export interface SectionOverview {
  readonly id: string;
  readonly title: string;
  readonly texts: readonly TextEntry[];
}

/** A work with its sections in order, published or not. */
export interface WorkOverview {
  readonly id: string;
  readonly title: string;
  readonly published: boolean;
  readonly sections: readonly SectionOverview[];
}

const byOrder = <T extends { readonly data: { readonly order: number } }>(a: T, b: T): number =>
  a.data.order - b.data.order;

/**
 * Every work in its order, each with its sections in order and their texts in order. Works
 * without texts are left out; a text whose section does not exist is listed under its id.
 */
export function worksOverview(content: Collections): WorkOverview[] {
  return [...content.works]
    .sort(byOrder)
    .map((work) => {
      const texts = content.texts.filter((text) => text.data.work === work.id);
      const known = [...work.data.sections].sort((a, b) => a.order - b.order);
      const orphans = [...new Set(texts.map((text) => text.data.section))]
        .filter((id) => !known.some((section) => section.id === id))
        .map((id) => ({ id, title: id }));
      return {
        id: work.id,
        title: work.data.title,
        published: work.data.status === 'published',
        sections: [...known, ...orphans]
          .map((section) => ({
            id: section.id,
            title: section.title,
            texts: texts.filter((text) => text.data.section === section.id).sort(byOrder),
          }))
          .filter((section) => section.texts.length > 0),
      };
    })
    .filter((work) => work.sections.length > 0);
}

const byTitle = (a: { data: { title: string } }, b: { data: { title: string } }): number =>
  a.data.title.localeCompare(b.data.title, 'es');

/** Every image, in title order. */
export function artworksOverview(content: Collections): ArtworkEntry[] {
  return [...content.artworks].sort(byTitle);
}

/** Every recording in title order, with the titles of the texts it is a version of. */
export function recordingsOverview(
  content: Collections,
): { recording: RecordingEntry; texts: string[] }[] {
  const titles = new Map(content.texts.map((text) => [text.id, text.data.title]));
  return [...content.recordings].sort(byTitle).map((recording) => ({
    recording,
    texts: recording.data.texts.map((id) => titles.get(id) ?? id),
  }));
}
