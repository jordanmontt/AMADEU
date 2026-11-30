/**
 * Answers a request for part of a file (an HTTP `Range` request, RFC 9110 §14) from the
 * response for the whole file (ADR 0064).
 *
 * Cloudflare Pages ignores `Range` and always sends the whole file. Safari on iPhone starts
 * every audio load by asking for the first two bytes and refuses to play when it gets the
 * whole file instead, and other browsers cannot jump to another point of the recording. The
 * Pages Function `functions/audio/[file].ts` passes the static file through `partOfFile`.
 */

/** What a `Range` header asks for in a file of a known size. Positions are inclusive. */
export type RangeRequest =
  { kind: 'whole' } | { kind: 'part'; start: number; end: number } | { kind: 'unsatisfiable' };

const SINGLE_RANGE = /^bytes=(\d*)-(\d*)$/;

/**
 * The one range asked for in a file of `size` bytes. A header we do not handle (another
 * unit, several ranges, a malformed value) asks for the whole file, which RFC 9110 allows.
 */
export function requestedRange(header: string, size: number): RangeRequest {
  const match = SINGLE_RANGE.exec(header.trim());
  if (match === null) return { kind: 'whole' };
  const [, first = '', last = ''] = match;
  if (first === '' && last === '') return { kind: 'whole' };
  if (first === '') {
    const suffix = Number(last);
    if (suffix === 0 || size === 0) return { kind: 'unsatisfiable' };
    return { kind: 'part', start: Math.max(0, size - suffix), end: size - 1 };
  }
  const start = Number(first);
  if (start >= size) return { kind: 'unsatisfiable' };
  const end = last === '' ? size - 1 : Math.min(Number(last), size - 1);
  if (end < start) return { kind: 'whole' };
  return { kind: 'part', start, end };
}

/** Passes on only the bytes from `start` to `end` (inclusive) of a stream, then stops reading. */
function bytesBetween(start: number, end: number): TransformStream<Uint8Array, Uint8Array> {
  let position = 0;
  return new TransformStream({
    transform(chunk, controller) {
      const from = Math.max(0, start - position);
      const to = Math.min(chunk.length, end + 1 - position);
      if (from < to) controller.enqueue(chunk.subarray(from, to));
      position += chunk.length;
      if (position > end) controller.terminate();
    },
  });
}

/**
 * The response to `request` built from `whole`, the response for the whole file: the part
 * asked for (`206`), `416` when the range lies outside the file, or `whole` itself when the
 * request asks for no part, or for a version of the file other than this one (`If-Range`).
 * Every answer says that parts can be asked for (`Accept-Ranges`).
 */
export function partOfFile(request: Request, whole: Response): Response {
  const headers = new Headers(whole.headers);
  headers.set('Accept-Ranges', 'bytes');
  const range = request.headers.get('Range');
  const size = Number(whole.headers.get('Content-Length'));
  const ifRange = request.headers.get('If-Range');
  const sameVersion = ifRange === null || ifRange === whole.headers.get('ETag');
  if (
    request.method !== 'GET' ||
    whole.status !== 200 ||
    whole.body === null ||
    range === null ||
    !Number.isInteger(size) ||
    !sameVersion
  ) {
    return new Response(whole.body, { status: whole.status, headers });
  }
  const asked = requestedRange(range, size);
  if (asked.kind === 'whole') return new Response(whole.body, { status: 200, headers });
  if (asked.kind === 'unsatisfiable') {
    void whole.body.cancel();
    headers.delete('Content-Length');
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${asked.start}-${asked.end}/${size}`);
  headers.set('Content-Length', String(asked.end - asked.start + 1));
  return new Response(whole.body.pipeThrough(bytesBetween(asked.start, asked.end)), {
    status: 206,
    headers,
  });
}
