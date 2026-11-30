import { describe, expect, it } from 'vitest';
import { partOfFile, requestedRange } from './byte-range';

const FILE = Uint8Array.from({ length: 10 }, (_, index) => index);

/** The whole file as Cloudflare Pages sends it, in chunks of three bytes. */
function wholeFile(headers: Record<string, string> = {}): Response {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (let at = 0; at < FILE.length; at += 3) controller.enqueue(FILE.slice(at, at + 3));
      controller.close();
    },
  });
  return new Response(body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': String(FILE.length),
      ETag: '"v1"',
      'Cache-Control': 'public, max-age=604800',
      ...headers,
    },
  });
}

function request(headers: Record<string, string> = {}, method = 'GET'): Request {
  return new Request('https://archivo.test/audio/cancion.mp3', { method, headers });
}

async function bytes(response: Response): Promise<number[]> {
  return [...new Uint8Array(await response.arrayBuffer())];
}

describe('requestedRange', () => {
  it('reads a range with both ends, an open end, and a suffix', () => {
    expect(requestedRange('bytes=0-1', 10)).toEqual({ kind: 'part', start: 0, end: 1 });
    expect(requestedRange('bytes=4-', 10)).toEqual({ kind: 'part', start: 4, end: 9 });
    expect(requestedRange('bytes=-3', 10)).toEqual({ kind: 'part', start: 7, end: 9 });
  });

  it('stops a range at the end of the file', () => {
    expect(requestedRange('bytes=5-99', 10)).toEqual({ kind: 'part', start: 5, end: 9 });
    expect(requestedRange('bytes=-99', 10)).toEqual({ kind: 'part', start: 0, end: 9 });
  });

  it('refuses a range that starts after the file', () => {
    expect(requestedRange('bytes=10-', 10)).toEqual({ kind: 'unsatisfiable' });
    expect(requestedRange('bytes=-0', 10)).toEqual({ kind: 'unsatisfiable' });
  });

  it('answers with the whole file to headers it does not handle', () => {
    for (const header of ['bytes=0-1,4-5', 'items=0-1', 'bytes=-', 'bytes=5-2', 'nonsense']) {
      expect(requestedRange(header, 10)).toEqual({ kind: 'whole' });
    }
  });
});

describe('partOfFile', () => {
  it('sends the two bytes Safari asks for first, so the audio plays on iPhone (RF-47)', async () => {
    const response = await partOfFile(request({ Range: 'bytes=0-1' }), wholeFile());
    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Range')).toBe('bytes 0-1/10');
    expect(response.headers.get('Content-Length')).toBe('2');
    expect(await bytes(response)).toEqual([0, 1]);
  });

  it('cuts the part even when the whole file comes without its length, as Pages sends it to a Function (RF-47)', async () => {
    const withoutLength = wholeFile();
    withoutLength.headers.delete('Content-Length');
    const response = await partOfFile(request({ Range: 'bytes=0-1' }), withoutLength);
    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Range')).toBe('bytes 0-1/10');
    expect(await bytes(response)).toEqual([0, 1]);
  });

  it('sends the rest of the recording from any point, so the progress bar can jump (RF-48)', async () => {
    const response = await partOfFile(request({ Range: 'bytes=4-' }), wholeFile());
    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Range')).toBe('bytes 4-9/10');
    expect(await bytes(response)).toEqual([4, 5, 6, 7, 8, 9]);
  });

  it('keeps the file headers and says that parts can be asked for', async () => {
    const response = await partOfFile(request({ Range: 'bytes=2-7' }), wholeFile());
    expect(response.headers.get('Content-Type')).toBe('audio/mpeg');
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=604800');
    expect(response.headers.get('ETag')).toBe('"v1"');
    expect(response.headers.get('Accept-Ranges')).toBe('bytes');
  });

  it('sends the whole file when no part is asked for', async () => {
    const response = await partOfFile(request(), wholeFile());
    expect(response.status).toBe(200);
    expect(response.headers.get('Accept-Ranges')).toBe('bytes');
    expect(await bytes(response)).toEqual([...FILE]);
  });

  it('sends the whole file when the part was asked for an older version of it', async () => {
    const response = await partOfFile(
      request({ Range: 'bytes=0-1', 'If-Range': '"v0"' }),
      wholeFile(),
    );
    expect(response.status).toBe(200);
    expect(await bytes(response)).toEqual([...FILE]);
  });

  it('answers 416 to a range outside the file', async () => {
    const response = await partOfFile(request({ Range: 'bytes=10-' }), wholeFile());
    expect(response.status).toBe(416);
    expect(response.headers.get('Content-Range')).toBe('bytes */10');
  });

  it('passes other answers on unchanged: HEAD, not found, not modified', async () => {
    const head = await partOfFile(request({ Range: 'bytes=0-1' }, 'HEAD'), wholeFile());
    expect(head.status).toBe(200);
    expect(head.headers.get('Accept-Ranges')).toBe('bytes');
    const missing = await partOfFile(
      request({ Range: 'bytes=0-1' }),
      new Response('', { status: 404 }),
    );
    expect(missing.status).toBe(404);
    const unchanged = await partOfFile(request(), new Response(null, { status: 304 }));
    expect(unchanged.status).toBe(304);
  });
});
