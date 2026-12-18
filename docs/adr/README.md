# Architecture Decision Records

Each design decision is recorded in a short file with context, decision, consequences and rejected alternatives ([ADR format](https://adr.github.io/)).

- Decisions are **never deleted**. When one changes, write a new ADR and mark the old one as "Superseded by NNNN".
- Numbers are sequential and never reused.
- ADRs are written in English (see [0039](0039-language-split.md)). Requirement IDs (`RF-…`, `RT-…`) point to the [functional](../01-requerimientos-funcionales.md) and [technical](../02-technical-requirements.md) requirements.

| # | Decision | Status |
|---|---|---|
| [0001](0001-v1-scope-sangre-y-sueno.md) | v1 scope: only the Sangre y Sueño universe | Accepted |
| [0002](0002-organize-by-work.md) | Organize by work, with cross-cutting media views | Accepted |
| [0003](0003-transcribed-text-and-facsimile.md) | Transcribed text first, facsimile optional | Accepted |
| [0004](0004-handcrafted-svg-animations.md) | Handcrafted SVG animations of drawings | Accepted; vectorization superseded by 0051 |
| [0005](0005-prototype-as-funding-demo.md) | The prototype doubles as a funding demo | Accepted |
| [0006](0006-android-single-book-no-lock.md) | The Android app contains one book and is not locked | Accepted |
| [0007](0007-spanish-only-i18n-ready.md) | Spanish-only UI in v1, ready for English | Accepted |
| [0008](0008-no-database.md) | No database: the repository is the database | Accepted |
| [0009](0009-heavy-media-outside-github.md) | Heavy media outside GitHub: R2, YouTube, Internet Archive | Partially superseded |
| [0010](0010-editorial-visual-identity.md) | Editorial, archival visual identity | Accepted |
| [0011](0011-persistent-audio-player.md) | Persistent audio player with a queue | Accepted |
| [0012](0012-song-versions.md) | One primary version and other versions per song | Accepted |
| [0013](0013-dublin-core-record.md) | Visible archival record based on Dublin Core | Accepted |
| [0014](0014-client-side-search.md) | Static client-side search (Pagefind) | Accepted |
| [0015](0015-normal-zoom-no-iiif.md) | Normal zoom in the gallery; deep zoom (IIIF) later | Accepted |
| [0016](0016-videos-own-section.md) | Own video section with every available video | Accepted |
| [0017](0017-per-item-rights.md) | Per-item rights status; only cleared items are published | Accepted |
| [0018](0018-astro-pwa-capacitor.md) | Astro + PWA; Android from the same project via Capacitor | Accepted |
| [0019](0019-cloudflare-pages-and-domain.md) | Cloudflare Pages and a Foundation-owned domain | Partially superseded |
| [0020](0020-foundation-owned-accounts.md) | Accounts owned by the Foundation (except the repository, for now) | Accepted |
| [0021](0021-provisional-text-tomo-i.md) | Provisional text from Tomo I until the canonical text exists | Accepted; refined by 0057 |
| [0022](0022-permanent-id-and-redirects.md) | Permanent ID, alternative titles, explicit order and redirects | Partially superseded |
| [0023](0023-generic-work-structure.md) | Generic work structure: work → sections → texts | Accepted |
| [0024](0024-automated-initial-import.md) | Automated initial import; the Foundation curates | Accepted |
| [0025](0025-goatcounter.md) | Analytics with GoatCounter | Accepted |
| [0026](0026-accessibility-wcag-aa.md) | Accessibility: WCAG 2.2 AA | Accepted |
| [0027](0027-documentation-language.md) | Documentation in Spanish, code in English | Superseded |
| [0028](0028-sveltia-cms.md) | Sveltia CMS as the admin panel | Partially superseded |
| [0029](0029-admin-username-password.md) | Admin login with username and password (Sveltia CMS Additions) | Partially superseded |
| [0030](0030-image-optimization-on-upload.md) | Images optimized on upload; masters on Internet Archive | Superseded |
| [0031](0031-direct-publishing.md) | Direct publishing without approval | Accepted |
| [0032](0032-single-qr-code.md) | A single QR code for the whole book | Accepted |
| [0033](0033-pwa-offline-texts.md) | PWA: texts offline, media online | Accepted |
| [0034](0034-songs-without-recording.md) | Songs without a recording show a note | Accepted |
| [0035](0035-licences.md) | Licences: MIT for code, all rights reserved for content | Accepted |
| [0036](0036-minimal-ci-quality.md) | Minimal automated quality in CI | Superseded |
| [0037](0037-permalink-by-id.md) | Permanent link by ID, no redirect history | Accepted |
| [0038](0038-works-at-root-path.md) | Works live at the root of the URL | Accepted |
| [0039](0039-language-split.md) | Foundation-facing docs in Spanish; everything technical in English | Accepted |
| [0040](0040-testing-strategy.md) | Testing strategy: four levels, isolated and mandatory | Accepted |
| [0041](0041-e2e-browsers.md) | E2E tests in Chromium, Firefox and WebKit | Accepted |
| [0042](0042-code-quality-tooling.md) | Code quality tooling and conventions | Accepted |
| [0043](0043-architecture-documentation.md) | Architecture documented with arc42 and C4 (Mermaid) | Accepted |
| [0044](0044-media-in-the-repository.md) | Images and audio live in this repository (no payment card) | Accepted |
| [0045](0045-long-audio-recompressed-at-build.md) | Audio over 25 MiB is recompressed at build time (known limitation) | Accepted |
| [0046](0046-pending-tasks-derived-from-content.md) | The Foundation's pending tasks are derived from the content | Accepted |
| [0047](0047-initial-import.md) | Initial import from reviewable manifests, with initial rights statuses | Accepted |
| [0048](0048-watercolour-visual-identity.md) | Visual identity: "Acuarela" (watercolour) | Accepted |
| [0049](0049-persistent-player-implementation.md) | Persistent player: client-side navigation, one custom element, data-attribute buttons | Accepted |
| [0050](0050-trailing-slash-ignore.md) | URLs end in a slash by convention, not by the `trailingSlash` setting | Accepted |
| [0051](0051-raster-layer-animations.md) | Drawing animations from raster layers cut from the scan | Accepted; refined by 0054 |
| [0052](0052-service-worker-after-the-build.md) | Service worker generated with Workbox after the build and the search index | Accepted |
| [0053](0053-filters-in-the-browser.md) | Filters of Escuchar, Galería and Leer run in the browser, kept in the URL | Accepted |
| [0054](0054-animations-on-watercolour.md) | Animations on watercolours: a handwriting layer, washes and windows; "Cordillera Real" on the home page | Accepted |
| [0055](0055-admin-panel-configuration.md) | Admin panel: a static Sveltia configuration checked against the schemas | Accepted; image folder replaced by 0063 |
| [0056](0056-deployment-pipeline-and-hosting-files.md) | Deployment from CI, Cloudflare files generated at build, settings from the environment | Accepted |
| [0057](0057-canonical-edition-import.md) | Canonical edition: its order, titles and notes; verses only where the PDF has them | Accepted; refined by 0060 |
| [0058](0058-e2e-build-own-root.md) | The E2E site is built from its own Astro root | Accepted |
| [0059](0059-admin-login-with-additions.md) | Admin login with Sveltia CMS Additions; Sveltia 5, in Spanish | Accepted |
| [0060](0060-canonical-edition-from-word.md) | The canonical edition is imported from the editor's Word document | Accepted; refined by 0069 |
| [0061](0061-no-automatic-dependency-updates.md) | No automatic dependency updates | Accepted |
| [0062](0062-unused-media-files-are-pending-tasks.md) | Media files that no entry uses are pending tasks, not errors | Accepted |
| [0063](0063-image-paths-through-an-alias.md) | Artwork images are named through the `@media` alias | Accepted |
| [0064](0064-audio-answered-in-parts.md) | Audio is answered in parts by a Pages Function | Accepted |
| [0065](0065-fixed-recording-groups.md) | Recordings are listed in a fixed list of groups | Accepted |
| [0066](0066-every-version-at-the-same-level.md) | A song shows every version at the same level | Accepted |
| [0067](0067-keep-re-encoded-audio-between-builds.md) | Re-encoded audio is kept between builds | Accepted |
| [0068](0068-tell-people-when-a-change-is-not-published.md) | Editors are told when a change is not published | Accepted |
| [0069](0069-encuentros-is-its-own-text.md) | "Encuentros" is its own text, and text boxes are not text | Accepted |
| [0070](0070-poem-beside-its-drawings.md) | A text page shows the whole poem beside its drawings | Accepted |
| [0071](0071-drawings-carry-their-archive-signature.md) | Drawings with verses carry their archive signature and keep its order | Accepted |
| [0072](0072-scores-are-their-own-kind.md) | Scores are their own kind of image, shown apart from the drawings | Accepted |
| [0073](0073-songbook-and-manuscript-pages-are-their-own-kind.md) | Songbook and manuscript pages are their own kind of image, oldest first | Accepted |
| [0074](0074-a-work-has-a-chronology.md) | A work has a chronology: its events, in order, with what the archive keeps of each | Accepted |
| [0075](0075-the-gallery-is-ordered-by-work-and-series.md) | The gallery is ordered by work, then by series | Accepted |
