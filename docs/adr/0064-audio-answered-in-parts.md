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
- The part is cut from the file as it streams, without holding the file in memory, and reading stops after the last byte asked for.
- Wrangler deploys the `functions/` folder with the site and routes only `/audio/*` to it; every other path stays static.

## Consequences

- Audio plays on iPhone, and the progress bar can jump in every browser. Checked on a preview deployment before merging.
- Every audio request runs the Function. The free plan allows 100,000 a day and 10 ms of processing per request; reading a file as it streams spends little processing, but a jump near the end of a long recital reads the bytes before it. If the limit is reached, those requests fail until the next day.
- The Function is our code standing in for a missing Cloudflare feature. If Pages starts answering ranges itself, its `206` passes through unchanged and the Function can be removed.
- The local development server and the E2E build do not run the Function; the Function's logic is checked by unit tests.
