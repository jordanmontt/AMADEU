# Upstream issues

Bugs and missing features found in the tools AMADEU depends on (Astro, Sveltia CMS, Cloudflare, Playwright, …). This is the project's only list: entries are not kept anywhere else. An entry stays here until the issue is fixed upstream and our workaround is removed.

Each entry says where the problem is, what we observed (*verified* or *suspected*), what would fix it, what we did meanwhile, and its status: `candidate` (nothing opened yet), `opened <link>` or `resolved`. Opening an issue upstream is the developer's decision.

## Cloudflare Pages ignores Range requests, so iPhones cannot play the audio

- **Repository:** `cloudflare/cloudflare-docs` (documentation); the behaviour is in Cloudflare Pages, which has no public repository
- **Component:** Pages static asset serving
- **Observed:** *verified* on 2026-11-30 on https://marcelo-de-urioste.pages.dev/: a GET with `Range: bytes=0-1` on `/audio/ya-que-la-vida-es-asi-casera.mp3` returns `200` and the whole file (3,091,644 bytes), with no `Content-Range` or `Accept-Ranges`. The same happens for `/favicon.png`, so it is not specific to audio or to our headers. Safari on iOS starts every media load with that probe and needs a `206` reply, so the Foundation reported that the audio does not play on phones; browsers that do play it cannot seek, so the slider jumps back. A Cloudflare docs pull request (cloudflare/cloudflare-docs#34856) reports the same for Workers static assets and says Pages documents it.
- **Expected / proposal:** answer Range requests on static assets with `206 Partial Content`, as any web server does.
- **Our workaround:** a Pages Function on `/audio/*` that reads the file and answers with the part asked for (`functions/audio/[file].ts`, `src/lib/byte-range.ts`, ADR 0064), chosen by the developer on 2026-11-30.
- **Status:** candidate
- **Date found:** 2026-11-30

## eslint-plugin-jsx-a11y does not declare ESLint 10 support

- **Repository:** `jsx-eslint/eslint-plugin-jsx-a11y`
- **Component:** `package.json` peerDependencies
- **Observed:** *verified* on 2026-11-24 with eslint-plugin-jsx-a11y 6.10.2: peer range is `eslint@^3 || … || ^9`, so `npm install` fails with ERESOLVE next to eslint 10.15.0, which `eslint-plugin-astro` 3.2.1 requires.
- **Expected / proposal:** release a version that supports ESLint 10 (or widen the peer range if it already works).
- **Our workaround:** none needed: use `eslint-plugin-jsx-a11y-x` (es-tooling), which `eslint-plugin-astro` documents as an equivalent drop-in.
- **Status:** candidate
- **Date found:** 2026-11-24

## `.astro` imports are untyped outside Astro's own type checker

- **Repository:** `withastro/astro` (types) and/or `ota-meshi/eslint-plugin-astro` (suspected)
- **Component:** `astro/client.d.ts` (no `declare module '*.astro'`)
- **Observed:** *verified* on 2026-11-24 with astro 7.4.13, typescript 6.0.3, typescript-eslint 8.74.0. `astro check` accepts `import WorkContents from './WorkContents.astro'` in a `.test.ts` file, but plain `tsc` reports TS2307 and typescript-eslint types the import as an error type, so `no-unsafe-argument` fires on `container.renderToString(WorkContents, …)`.
- **Expected / proposal:** ship an ambient `*.astro` module declaration, or document how typed linting should resolve `.astro` imports from `.ts` files.
- **Our workaround:** `src/astro-modules.d.ts` in AMADEU declares `*.astro` (approved on 2026-11-24). Cost: component props are not type-checked in component tests.
- **Status:** candidate
- **Date found:** 2026-11-24

## Astro JSX elements are typed `any`, defeating typed linting in `.astro` files

- **Repository:** `withastro/astro`
- **Component:** `astroHTML.JSX.Element` (`astro/astro-jsx`)
- **Observed:** *verified* on 2026-11-24: `.map(item => <li>…</li>)` in `.astro` files triggers `@typescript-eslint/no-unsafe-return` because elements are `HTMLElement | any`.
- **Expected / proposal:** a stricter element type when no other JSX framework is installed.
- **Our workaround:** `src/jsx.d.ts` narrows `JSX.Element` to `HTMLElement`, as documented by eslint-plugin-astro.
- **Status:** candidate
- **Date found:** 2026-11-24

## Dev server 404s endpoints with a file extension under `trailingSlash: 'always'`

- **Repository:** `withastro/astro`
- **Component:** dev server routing of static endpoints (`src/pages/audio/[file].ts` with params like `x.mp3`)
- **Observed:** *verified* on 2026-11-24 with astro 7.4.13: under `astro dev`, `GET /audio/x.mp3` answers 404 and `GET /audio/x.mp3/` answers 200. The build and `astro preview` serve `/audio/x.mp3` correctly.
- **Expected / proposal:** dev exempts routes whose last segment has a file extension from `trailingSlash: 'always'`, as the build does.
- **Our workaround:** `trailingSlash: 'ignore'` in AMADEU's `astro.config.mjs` (AMADEU ADR 0050). Cost: dev no longer flags links missing their final slash.
- **Status:** candidate
- **Date found:** 2026-11-24

## ClientRouter runs a page's inline scripts before its external scripts have loaded

- **Repository:** `withastro/astro`
- **Component:** `astro:transitions` ClientRouter, script re-execution after a swap
- **Observed:** *verified* on 2026-11-24 with astro 7.4.13: a page with `<script is:inline src="/pagefind/pagefind-ui.js">` followed by an inline script using `PagefindUI` works on a full load but throws `ReferenceError: PagefindUI is not defined` after client-side navigation.
- **Expected / proposal:** run swapped-in scripts in document order, waiting for each external script, or document the difference.
- **Our workaround:** none needed: the search page uses `astro:page-load` and loads Pagefind's script itself (`src/pages/buscar/index.astro`).
- **Status:** candidate
- **Date found:** 2026-11-24

## Playwright's Firefox crashes when axe's `target-size` rule runs on a page with the player's queue open

- **Repository:** `microsoft/playwright` (Firefox build) or `dequelabs/axe-core` (suspected; not narrowed down)
- **Component:** axe-core 4.14.1 rule `target-size`, Playwright 1.65.1 Firefox
- **Observed:** *verified* on 2026-11-24: `new AxeBuilder({ page }).withRules(['target-size']).analyze()` ends with `frame.evaluate: Page crashed` every time the queue list (`#player-queue`) is open; Chromium and WebKit pass.
- **Expected / proposal:** no content-process crash; a minimal reproduction is still to be made.
- **Our workaround:** in Firefox only, `tests/e2e/player.spec.ts` skips `target-size` on the open queue (the user's choice, 2026-11-24).
- **Status:** candidate
- **Date found:** 2026-11-24

## Playwright's Firefox cannot play audio on a Linux runner without a sound card

- **Repository:** `microsoft/playwright`
- **Component:** Firefox on Linux (`npx playwright install --with-deps firefox`, GitHub `ubuntu-latest`)
- **Observed:** *verified* on 2026-11-24 with Playwright 1.65.1: every MP3 longer than a couple of seconds stops right after `play()` with MediaError 3 "OnMediaSinkAudioError". Chromium and WebKit play the same files on the same runner.
- **Expected / proposal:** have `--with-deps` set up a null audio sink, or document that Firefox needs one.
- **Our workaround:** AMADEU's CI starts PulseAudio with a null sink before the Firefox E2E job (`.github/workflows/ci.yml`).
- **Status:** candidate
- **Date found:** 2026-11-24

## Astro writes content image imports to `<root>/.astro/` even when `cacheDir` is set, so two content sets in one project overwrite each other

- **Repository:** `withastro/astro`
- **Component:** `.astro/content-assets.mjs`; `dotAstroDir` in `astro/dist/core/config/settings.js`, always `new URL('.astro/', config.root)`
- **Observed:** *verified* on 2026-11-28 with Astro 7.4. We build the E2E site from another content folder with its own `cacheDir`. That build still rewrites `.astro/content-assets.mjs` with the test content's images. A dev server running at the same time then gets `LocalImageUsedWrongly` for every real image ("Received `../media/images/cuadro-19.webp`") until `astro sync` regenerates the file. `cacheDir` keeps the data store apart, but not the generated modules and types.
- **Expected / proposal:** a config option for the generated-files directory, or putting the generated content modules under `cacheDir`, so two builds of one project with different content do not share them.
- **Our workaround:** AMADEU builds the E2E site with its own Astro root, `tests/e2e/site/`, and the project's `srcDir`, `publicDir` and `outDir` (`astro.config.mjs`, AMADEU ADR 0058; chosen by the user on 2026-11-28). Cost: one extra folder and absolute paths in the fixture build's config.
- **Status:** candidate
- **Date found:** 2026-11-28

## Picking an existing image saves the global `public_folder` path even when the field has its own relative `public_folder`

- **Repository:** `sveltia/sveltia-cms`
- **Component:** `resolvePublicFolder` and `getAssetPublicURL` in `src/lib/services/assets/info.js`; asset folder matching in `src/lib/services/assets/folders.js` (v5.0.3)
- **Observed:** *verified* in production on 2026-11-28 with Sveltia 5.0.3, and again on 2026-12-11 with 5.7.2 on the `test-repo` backend; the cause read in the source. Global `media_folder: src/content/media/images`, `public_folder: /src/content/media/images`; an image field with `media_folder: ../media/images` and `public_folder: ../media/images`, which name the same directory. Uploading through the field stores `../media/images/x.jpg`, as configured. Picking an image that already exists stores `/src/content/media/images/cuadro-10.webp`, the global public path. The asset is matched to the global folder, which has no `collectionName`, so `resolvePublicFolder` returns the global folder and never looks at the field's. Astro's `image()` cannot read that value, so the site build fails.
- **Expected / proposal:** when an asset is picked in a field that has its own `media_folder`/`public_folder` covering the asset's directory, store the path with the field's `public_folder`, as an upload does. Alternatively, allow a relative global `public_folder`.
- **Our workaround:** AMADEU names images through a Vite alias, `@media/images/<file>`, set as the global `public_folder`; the image field has no folder of its own, so uploads and picks store the same path (AMADEU ADR 0063, chosen by the user on 2026-11-28). Cost: every artwork path changed, and the YAML value must be quoted.
- **Status:** resolved in Sveltia 5.7.3 (https://github.com/sveltia/sveltia-cms/issues/1239, closed 2026-12-11). *Verified* on 2026-12-12 with 5.7.3 on the `test-repo` backend: picking an existing image stores `../media/images/photo.webp`, the field's `public_folder`. **Our workaround is still in place**: the panel runs 5.0.3. Removing it is an open item in [deployment.md](deployment.md#open-items-for-the-developer); delete this entry then.
- **Date found:** 2026-11-28
