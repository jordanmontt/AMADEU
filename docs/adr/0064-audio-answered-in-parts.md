# 0064. Audio is answered in parts by a Pages Function

- **Status:** Accepted
- **Date:** 2026-11-30
- **Requirements:** RF-47, RF-48, RT-21

## Context

On 2026-11-30 the Foundation reported that the audio does not play on phones, and asked for the progress bar's handle to be draggable.

A browser asks for part of a media file with a `Range` header and expects `206 Partial Content`. Cloudflare Pages ignores the header: on the live site, `Range: bytes=0-1` on an MP3 (and on the favicon) returns `200` and the whole file, with no `Accept-Ranges`. Safari on iPhone starts every audio load with exactly that two-byte request and does not play the file when it gets the whole of it. Other browsers play, but cannot jump to another point of a recording, so the handle springs back. Cloudflare documents the same behaviour for Workers static assets. It is logged in [docs/upstream-issues.md](../upstream-issues.md).

Options considered:

- **R2 storage**, which answers ranges natively: it needs a payment card on the Cloudflare account, and no card is registered anywhere (RT-20).
- **Internet Archive** as the audio host: the Foundation would upload audio outside the panel, and the site would depend on a third party for playback.
- **Another host** for the whole site: a large move for one missing feature.
- **A Pages Function on `/audio/*`**: a few lines of our own, on the free plan, with the audio still published from the repository.

## Decision

- A Pages Function, `functions/audio/[file].ts`, answers every request under `/audio/`. It fetches the static file from Pages and passes it through `partOfFile` (`src/lib/byte-range.ts`), which returns the part asked for (`206`), `416` for a range outside the file, or the whole file. Every answer carries `Accept-Ranges: bytes`.
- Only a single range is answered; several ranges, another unit or an `If-Range` that names another version get the whole file, as RFC 9110 allows.
- The Function reads the whole file and takes the part from it. Pages does not always tell a Function the file's length (Wrangler's local server sends it without one), so reading it is the only reliable way to know the size; a Pages file is at most 25 MiB ([ADR 0045](0045-long-audio-recompressed-at-build.md)), which fits in memory.
- Wrangler deploys the `functions/` folder with the site and routes only `/audio/*` to it; every other path stays static.

## Consequences

- Audio plays on iPhone, and the progress bar can jump in every browser. While the site is in development everything goes straight to `main`, so the developer checks it on the published site, on Android (Chrome and Firefox); Rafo checks it on an iPhone later.
- Every audio request runs the Function and reads the whole file. The free plan allows 100,000 requests a day and 10 ms of processing each; copying a 25 MiB file takes a few milliseconds, so a long recital is the case to watch. If a limit is reached, those requests fail.
- The Function is our code standing in for a missing Cloudflare feature. If Pages starts answering ranges itself, its `206` passes through unchanged and the Function can be removed.
- `astro dev` and the E2E build do not run the Function; its logic is checked by unit tests, and `npx wrangler pages dev dist` runs the built site with it (checked on 2026-11-30: `206` for the first two bytes, the last 100 bytes and an open range, `416` past the end, and seeking to 150 s in Chromium).
