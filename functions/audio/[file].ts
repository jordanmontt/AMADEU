/**
 * Cloudflare Pages Function for `/audio/<file>` (ADR 0064). Pages serves the static file
 * but ignores `Range`; this answers with the part the browser asked for, so the audio plays
 * on iPhone and every browser can jump to any point of a recording.
 *
 * Only `/audio/*` runs this Function: Wrangler routes nothing else to it.
 */
import { partOfFile } from '../../src/lib/byte-range';

interface Context {
  request: Request;
  env: { ASSETS: { fetch: (request: Request) => Promise<Response> } };
}

export async function onRequest({ request, env }: Context): Promise<Response> {
  return partOfFile(request, await env.ASSETS.fetch(request));
}
