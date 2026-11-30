# 0067. Re-encoded audio is kept between builds

- **Status:** Accepted
- **Date:** 2026-11-30
- **Requirements:** RF-70, RT-35

## Context

The build re-encodes every recording over Cloudflare's 25 MiB limit with ffmpeg ([ADR 0045](0045-long-audio-recompressed-at-build.md)). There are seven, all readings and recitals, and they took 80 of the build's 110 seconds in CI. The build runs twice for every push to `main`: once in the checks and once to publish. A save in the panel took 5½ to 7½ minutes to go live; RF-70 asks for one or two.

Re-encoding is deterministic: the same recording with the same settings gives the same bytes (checked on 2026-11-30 by building twice and comparing).

## Decision

- The build keeps each re-encoded copy in `node_modules/.cache/reduced-audio/`, named by the SHA-256 of the recording and by the reduction (`<sha256>-64k-1ch.mp3`). A build reads a stored copy instead of running ffmpeg again (`src/lib/reduced-audio-cache.ts`).
- CI keeps that folder between runs with `actions/cache`, keyed by the hash of the audio files and falling back to the latest copy set. When the key matches exactly, every copy is there, so ffmpeg is not installed.
- Astro's `build.concurrency` was the other option. Astro advises against it unless caching is impossible, and it would still re-encode on every build.

## Consequences

- With the copies stored, the build takes about 4 seconds locally instead of 89. The first build after a long recording is added or replaced still re-encodes that one.
- A replaced recording or a new reduction gets a new name, so a stale copy is never published. Old copies stay in the cache until GitHub evicts it (7 days unused).
- RF-70 is still not met: setting up the jobs and the end-to-end tests take 2 to 2½ minutes, and the publish job adds about 1. The decision on RF-70 stays open ([deployment.md](../deployment.md)).
