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

/**
 * The response to `request` built from `whole`, the response for the whole file: the part
 * asked for (`206`), `416` when the range lies outside the file, or the whole file when the
 * request asks for no part, or for a version of the file other than this one (`If-Range`).
 * Every answer says that parts can be asked for (`Accept-Ranges`).
 *
 * The file is read whole to know its size: Pages does not always send its length to a
 * Function, and a Pages file is at most 25 MiB (ADR 0045), so it fits in memory.
 */
export async function partOfFile(request: Request, whole: Response): Promise<Response> {
  const headers = new Headers(whole.headers);
  headers.set('Accept-Ranges', 'bytes');
  const range = request.headers.get('Range');
  const ifRange = request.headers.get('If-Range');
  const sameVersion = ifRange === null || ifRange === whole.headers.get('ETag');
  if (request.method !== 'GET' || whole.status !== 200 || range === null || !sameVersion) {
    return new Response(whole.body, { status: whole.status, headers });
  }
  const file = new Uint8Array(await whole.arrayBuffer());
  const asked = requestedRange(range, file.length);
  if (asked.kind === 'whole') {
    headers.set('Content-Length', String(file.length));
    return new Response(file, { status: 200, headers });
  }
  if (asked.kind === 'unsatisfiable') {
    headers.delete('Content-Length');
    headers.set('Content-Range', `bytes */${file.length}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${asked.start}-${asked.end}/${file.length}`);
  headers.set('Content-Length', String(asked.end - asked.start + 1));
  return new Response(file.subarray(asked.start, asked.end + 1), { status: 206, headers });
}
