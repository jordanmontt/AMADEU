/**
 * Read model of the published archive: ordering, relations and permanent links.
 *
 * Pages ask the catalog what to show; they never sort or join collections themselves.
 * A catalog only holds published entries (see `publishedCollections`), so a relation whose
 * target is not published is simply not found and not shown.
 */
import type {
  ArtworkEntry,
  Collections,
  Entry,
  PersonEntry,
  RecordingEntry,
  TextEntry,
  VideoEntry,
  WorkEntry,
  WorkEventEntry,
} from './content/collections';
import { publishedCollections } from './content/publication';
import { RECORDING_GROUPS, type RecordingGroupName, type Section } from './content/schemas';
import { artworkPath, permalinkPath, textPath, videoPath, workPath } from './routes';

/** Recordings that share a collection (an LP, the home recordings, recitals…). */
/** A person's part in a recording, ready to show: "dirección musical: Ana Pérez". */
export interface Credit {
  readonly role: string;
  readonly name: string;
}

/** A text and the recording that plays it in a work's playlist. */
export interface PlaylistItem {
  readonly text: TextEntry;
  readonly recording: RecordingEntry;
}

export interface RecordingGroup {
  /** The collection's name, or `undefined` for recordings that belong to none. */
  readonly collection: RecordingGroupName | undefined;
  readonly recordings: readonly RecordingEntry[];
}

/** An event of a work's chronology with the published materials it speaks of (RF-88). */
export interface ChronicleEvent {
  readonly event: WorkEventEntry;
  readonly recordings: readonly RecordingEntry[];
  readonly artworks: readonly ArtworkEntry[];
  readonly videos: readonly VideoEntry[];
  readonly texts: readonly TextEntry[];
}

/**
 * A section of the gallery (RF-89): the pictures of a work, of a series, or the rest, which
 * has no title.
 */
export interface GalleryGroup {
  readonly title: string | undefined;
  readonly description?: string | undefined;
  readonly artworks: readonly ArtworkEntry[];
}

/** Picks the entries named by `ids` that are in `byId`, in the order of `ids`. */
function entriesNamed<T>(ids: readonly string[], byId: ReadonlyMap<string, T>): T[] {
  return ids.flatMap((id) => {
    const entry = byId.get(id);
    return entry === undefined ? [] : [entry];
  });
}

/** A permanent link: `/id/<id>/` leads to `target`, the entry's current URL. */
export interface Permalink {
  readonly id: string;
  readonly path: string;
  readonly target: string;
}

const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

function byTitle(a: Entry<{ title: string }>, b: Entry<{ title: string }>): number {
  return collator.compare(a.data.title, b.data.title);
}

function byOrderThenTitle(
  a: Entry<{ order: number; title: string }>,
  b: Entry<{ order: number; title: string }>,
): number {
  return a.data.order - b.data.order || byTitle(a, b);
}

/** Dated entries first, oldest first; undated entries last, by title. */
function byDate(
  a: Entry<{ date?: string | undefined }>,
  b: Entry<{ date?: string | undefined }>,
): number {
  const dateA = a.data.date ?? '￿';
  const dateB = b.data.date ?? '￿';
  return dateA.localeCompare(dateB);
}

function byDateThenTitle(
  a: Entry<{ date?: string | undefined; title: string }>,
  b: Entry<{ date?: string | undefined; title: string }>,
): number {
  return byDate(a, b) || byTitle(a, b);
}

/** Kinds of artwork a text page shows in sections of their own, not among its drawings. */
const APART_FROM_DRAWINGS: ReadonlySet<string> = new Set(['score', 'manuscript']);

/** Sorts after every source file, so artworks not traced to the archive come last. */
const NOT_IN_THE_ARCHIVE = '￿';

/** Where a group goes in Escuchar: the archive's order, recordings without a group last. */
function groupPosition(group: RecordingGroupName | undefined): number {
  return group === undefined ? RECORDING_GROUPS.length : RECORDING_GROUPS.indexOf(group);
}

function indexById<T extends { readonly id: string }>(entries: readonly T[]): Map<string, T> {
  return new Map(entries.map((entry) => [entry.id, entry]));
}

export class Catalog {
  private readonly content: Collections;
  private readonly worksById: Map<string, WorkEntry>;
  private readonly artworksById: Map<string, ArtworkEntry>;
  private readonly textsById: Map<string, TextEntry>;
  private readonly peopleById: Map<string, PersonEntry>;
  private readonly recordingsById: Map<string, RecordingEntry>;
  private readonly videosById: Map<string, VideoEntry>;

  /** Builds a catalog from already-published content. Prefer `Catalog.published()`. */
  constructor(content: Collections) {
    this.content = content;
    this.worksById = indexById(content.works);
    this.artworksById = indexById(content.artworks);
    this.textsById = indexById(content.texts);
    this.peopleById = indexById(content.people);
    this.recordingsById = indexById(content.recordings);
    this.videosById = indexById(content.videos);
  }

  /** The catalog of everything that may be published from `all`. */
  static published(all: Collections): Catalog {
    return new Catalog(publishedCollections(all));
  }

  /** Published and upcoming works, in their editorial order. */
  works(): WorkEntry[] {
    return [...this.content.works].sort(byOrderThenTitle);
  }

  /** Works with their own pages. */
  publishedWorks(): WorkEntry[] {
    return this.works().filter((work) => work.data.status === 'published');
  }

  /** Works announced as "próximamente". */
  upcomingWorks(): WorkEntry[] {
    return this.works().filter((work) => work.data.status === 'upcoming');
  }

  /** The events of a work's chronology, in order, with their published materials (RF-88). */
  chronicleOf(work: WorkEntry): ChronicleEvent[] {
    return this.content.events
      .filter((event) => event.data.work === work.id)
      .sort((a, b) => a.data.order - b.data.order)
      .map((event) => ({
        event,
        recordings: entriesNamed(event.data.recordings, this.recordingsById),
        artworks: entriesNamed(event.data.artworks, this.artworksById),
        videos: entriesNamed(event.data.videos, this.videosById),
        texts: entriesNamed(event.data.texts, this.textsById),
      }));
  }

  sectionsOf(work: WorkEntry): Section[] {
    return [...work.data.sections].sort(
      (a, b) => a.order - b.order || collator.compare(a.title, b.title),
    );
  }

  textsIn(work: WorkEntry, section: Section): TextEntry[] {
    return this.content.texts
      .filter((text) => text.data.work === work.id && text.data.section === section.id)
      .sort(byOrderThenTitle);
  }

  /**
   * The tracks of a part that is a record (`section.recordings`), in track order, each with
   * the published text it sings, if any. A part made of texts has none.
   */
  tracksIn(section: Section): { recording: RecordingEntry; text: TextEntry | undefined }[] {
    const group = section.recordings;
    if (group === undefined) return [];
    return this.recordings()
      .filter((recording) => recording.data.collection === group)
      .sort(
        (a, b) =>
          (a.data.trackNumber ?? Infinity) - (b.data.trackNumber ?? Infinity) || byTitle(a, b),
      )
      .map((recording) => ({ recording, text: this.textsOfRecording(recording)[0] }));
  }

  /** Every text of a work, section by section. */
  textsOf(work: WorkEntry): TextEntry[] {
    return this.sectionsOf(work).flatMap((section) => this.textsIn(work, section));
  }

  /**
   * Texts of a work that can be both heard and seen (an available recording and at least
   * one illustration), in editorial order: the best entry points for a first visit.
   */
  showcaseTexts(work: WorkEntry): TextEntry[] {
    return this.textsOf(work).filter(
      (text) => this.recordingVersions(text).length > 0 && this.illustrationsOf(text).length > 0,
    );
  }

  /**
   * The first version of every text of a work that has one, in editorial order: what
   * "listen to the whole work" plays (RF-14). The first version is the best recorded one,
   * since the groups go from the 1984 disc to the home recordings.
   */
  playlistOf(work: WorkEntry): PlaylistItem[] {
    return this.textsOf(work).flatMap((text) => {
      const [first] = this.recordingVersions(text);
      return first === undefined ? [] : [{ text, recording: first }];
    });
  }

  /** A published artwork by its id, if it is published. */
  artwork(id: string): ArtworkEntry | undefined {
    return this.artworksById.get(id);
  }

  /** The work a published text belongs to; publishing guarantees it is published too. */
  workOf(text: TextEntry): WorkEntry {
    const work = this.worksById.get(text.data.work);
    if (work === undefined) {
      throw new Error(`Text "${text.id}" belongs to work "${text.data.work}", which is missing`);
    }
    return work;
  }

  /** The section of its work a published text sits in; integrity checks guarantee it. */
  sectionOf(text: TextEntry): Section {
    const section = this.workOf(text).data.sections.find((each) => each.id === text.data.section);
    if (section === undefined) {
      throw new Error(`Text "${text.id}" is in section "${text.data.section}", which is missing`);
    }
    return section;
  }

  /** The artwork that represents a work (home page, cards), when it has a published one. */
  coverOf(work: WorkEntry): ArtworkEntry | undefined {
    return work.data.cover === undefined ? undefined : this.artworksById.get(work.data.cover);
  }

  /** Published texts that an entry points to, in editorial order (work, section, text). */
  private publishedTexts(ids: readonly string[]): TextEntry[] {
    const texts = ids.flatMap((id) => {
      const text = this.textsById.get(id);
      return text === undefined ? [] : [text];
    });
    const position = new Map(
      this.publishedWorks()
        .flatMap((work) => this.textsOf(work))
        .map((text, index) => [text.id, index]),
    );
    return texts.sort((a, b) => (position.get(a.id) ?? 0) - (position.get(b.id) ?? 0));
  }

  /** The texts a recording is a version of. */
  textsOfRecording(recording: RecordingEntry): TextEntry[] {
    return this.publishedTexts(recording.data.texts);
  }

  /** The texts an artwork illustrates. */
  textsIllustratedBy(artwork: ArtworkEntry): TextEntry[] {
    return this.publishedTexts(artwork.data.texts);
  }

  /** The multi-panel sheet a panel was cut from, when the sheet is published. */
  sheetOf(panel: ArtworkEntry): ArtworkEntry | undefined {
    return panel.data.sheet === undefined ? undefined : this.artworksById.get(panel.data.sheet);
  }

  /**
   * Recordings grouped by collection, in the order of the archive's list of groups
   * (`RECORDING_GROUPS`), recordings without a collection last.
   */
  recordingsByCollection(): RecordingGroup[] {
    const groups = new Map<RecordingGroupName | undefined, RecordingEntry[]>();
    for (const recording of this.recordings()) {
      const key = recording.data.collection;
      groups.set(key, [...(groups.get(key) ?? []), recording]);
    }
    return [...groups]
      .map(([collection, recordings]) => ({ collection, recordings }))
      .sort((a, b) => groupPosition(a.collection) - groupPosition(b.collection));
  }

  /**
   * Every published recording of a text, none above the others (RF-17), in the order of the
   * Escuchar groups, then by date; empty when there is none (RF-18).
   */
  recordingVersions(text: TextEntry): RecordingEntry[] {
    return this.content.recordings
      .filter((recording) => recording.data.texts.includes(text.id))
      .sort(
        (a, b) =>
          groupPosition(a.data.collection) - groupPosition(b.data.collection) ||
          byDateThenTitle(a, b),
      );
  }

  /**
   * Who did what on a recording (RF-17), with each person's name. Integrity checks guarantee
   * that every credited person exists.
   */
  creditsOf(recording: RecordingEntry): Credit[] {
    return recording.data.credits.map(({ person, role }) => {
      const entry = this.peopleById.get(person);
      if (entry === undefined) {
        throw new Error(`Recording "${recording.id}" credits person "${person}", who is missing`);
      }
      return { role, name: entry.data.name };
    });
  }

  /**
   * Photographs of Marcelo for his biography (RF-34): published photos and posters, oldest
   * first. A photo appears once its rights are cleared.
   */
  photographs(): ArtworkEntry[] {
    return this.artworks().filter(
      (artwork) => artwork.data.kind === 'photo' || artwork.data.kind === 'poster',
    );
  }

  /**
   * Artworks that illustrate a text (their `texts` field points to it), scores aside, oldest
   * first. Among artworks of the same date, each sheet comes right before its panels, in the
   * order of the archive (RF-79); the ones not traced to the archive come last, by title.
   */
  illustrationsOf(text: TextEntry): ArtworkEntry[] {
    return this.inArchiveOrder(
      this.artworksOf(text).filter((artwork) => !APART_FROM_DRAWINGS.has(artwork.data.kind)),
    );
  }

  /** The score pages of a text, in the order of the archive (RF-84). */
  scoresOf(text: TextEntry): ArtworkEntry[] {
    return this.inArchiveOrder(
      this.artworksOf(text).filter((artwork) => artwork.data.kind === 'score'),
    );
  }

  /**
   * The pages of the songbooks and manuscripts where a text was typed or written, oldest
   * first (RF-86).
   */
  manuscriptsOf(text: TextEntry): ArtworkEntry[] {
    return this.inArchiveOrder(
      this.artworksOf(text).filter((artwork) => artwork.data.kind === 'manuscript'),
    );
  }

  private artworksOf(text: TextEntry): ArtworkEntry[] {
    return this.content.artworks.filter((artwork) => artwork.data.texts.includes(text.id));
  }

  private inArchiveOrder(artworks: ArtworkEntry[]): ArtworkEntry[] {
    return artworks.sort(
      (a, b) =>
        byDate(a, b) ||
        collator.compare(this.placeInArchive(a), this.placeInArchive(b)) ||
        byTitle(a, b),
    );
  }

  /** Where an artwork sits in the archive, by source file: a panel sits right after its sheet. */
  private placeInArchive(artwork: ArtworkEntry): string {
    const ownPlace = artwork.data.sourceFile ?? NOT_IN_THE_ARCHIVE;
    const sheet = this.artworksById.get(artwork.data.sheet ?? '');
    if (sheet === undefined) {
      return ownPlace;
    }
    return `${sheet.data.sourceFile ?? NOT_IN_THE_ARCHIVE}/${ownPlace}`;
  }

  /** The scanned pages of a text, in the order listed on the text. */
  facsimileOf(text: TextEntry): ArtworkEntry[] {
    return text.data.facsimile.flatMap((id) => {
      const page = this.artworksById.get(id);
      return page === undefined ? [] : [page];
    });
  }

  /** The panels cut from a multi-panel sheet. */
  panelsOf(sheet: ArtworkEntry): ArtworkEntry[] {
    return this.content.artworks.filter((artwork) => artwork.data.sheet === sheet.id).sort(byTitle);
  }

  artworks(): ArtworkEntry[] {
    return [...this.content.artworks].sort(byDateThenTitle);
  }

  /**
   * The gallery in sections (RF-89): the pictures of each published work (of its texts, its
   * printed pages, its cover and its chronology), then each series in its order, then the
   * rest. Each picture is in one section only, the first that claims it.
   */
  galleryGroups(): GalleryGroup[] {
    const placed = new Set<string>();
    const take = (artworks: readonly ArtworkEntry[]): ArtworkEntry[] => {
      const fresh = artworks.filter((artwork) => !placed.has(artwork.id));
      for (const artwork of fresh) {
        placed.add(artwork.id);
      }
      return this.inArchiveOrder(fresh);
    };
    const works = this.publishedWorks().map((work) => ({
      title: work.data.title,
      artworks: take(this.artworksOfWork(work)),
    }));
    const series = [...this.content.series]
      .sort((a, b) => a.data.order - b.data.order)
      .map((entry) => ({
        title: entry.data.title,
        description: entry.data.description,
        artworks: take(
          this.content.artworks.filter((artwork) => artwork.data.series === entry.data.title),
        ),
      }));
    const rest = { title: undefined, artworks: take(this.content.artworks) };
    return [...works, ...series, rest].filter((group) => group.artworks.length > 0);
  }

  /** Every picture a work shows: of its texts, its printed pages, its cover and its events. */
  private artworksOfWork(work: WorkEntry): ArtworkEntry[] {
    const texts = this.content.texts.filter((text) => text.data.work === work.id);
    const ids = new Set([
      ...texts.flatMap((text) => text.data.facsimile),
      ...(work.data.cover === undefined ? [] : [work.data.cover]),
      ...this.chronicleOf(work).flatMap(({ artworks }) => artworks.map((artwork) => artwork.id)),
    ]);
    const textIds = new Set(texts.map((text) => text.id));
    return this.content.artworks.filter(
      (artwork) => ids.has(artwork.id) || artwork.data.texts.some((id) => textIds.has(id)),
    );
  }

  videos(): VideoEntry[] {
    return [...this.content.videos].sort(byDateThenTitle);
  }

  recordings(): RecordingEntry[] {
    return [...this.content.recordings].sort(byDateThenTitle);
  }

  /** Permanent links of every entry that has a page (ADR 0037). */
  permalinks(): Permalink[] {
    const link = (id: string, target: string): Permalink => ({
      id,
      path: permalinkPath(id),
      target,
    });
    return [
      ...this.publishedWorks().flatMap((work) => [
        link(work.id, workPath(work)),
        ...this.textsOf(work).map((text) => link(text.id, textPath(work, text))),
      ]),
      ...this.artworks().map((artwork) => link(artwork.id, artworkPath(artwork))),
      ...this.videos().map((video) => link(video.id, videoPath(video))),
    ];
  }
}
