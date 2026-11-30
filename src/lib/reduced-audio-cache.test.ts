import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type AudioReduction, ReducedAudioCache } from './reduced-audio-cache';

const MONO_64: AudioReduction = { kind: 'reduced', bitrateKbps: 64, channels: 1 };

let folder: string;

beforeEach(async () => {
  await mkdir(join('node_modules', '.cache'), { recursive: true });
  folder = await mkdtemp(join('node_modules', '.cache', 'reduced-audio-test-'));
});

afterEach(() => rm(folder, { recursive: true, force: true }));

async function recording(name: string, bytes: string): Promise<string> {
  const path = join(folder, name);
  await writeFile(path, bytes);
  return path;
}

/** Stands in for ffmpeg: counts its runs and answers what the recording holds, reduced. */
function fakeEncoder() {
  const runs: string[] = [];
  return {
    runs,
    encode: (source: string, plan: AudioReduction): Promise<Buffer> => {
      runs.push(source);
      return Promise.resolve(Buffer.from(`${source} at ${plan.bitrateKbps} kbps`));
    },
  };
}

describe('ReducedAudioCache (ADR 0067: a build does not re-encode a recording it already re-encoded)', () => {
  it('re-encodes a long recording once, then every later build reads the stored copy', async () => {
    const source = await recording('recital.mp3', 'a long recital');
    const encoder = fakeEncoder();

    const first = await new ReducedAudioCache(join(folder, 'cache')).reduced(
      source,
      MONO_64,
      encoder.encode,
    );
    const second = await new ReducedAudioCache(join(folder, 'cache')).reduced(
      source,
      MONO_64,
      encoder.encode,
    );

    expect(second).toEqual(first);
    expect(first.toString()).toBe(`${source} at 64 kbps`);
    expect(encoder.runs).toHaveLength(1);
  });

  it('re-encodes again when the recording is replaced', async () => {
    const source = await recording('recital.mp3', 'a long recital');
    const encoder = fakeEncoder();
    const cache = new ReducedAudioCache(join(folder, 'cache'));
    await cache.reduced(source, MONO_64, encoder.encode);

    await writeFile(source, 'a better transfer of the recital');
    await cache.reduced(source, MONO_64, encoder.encode);

    expect(encoder.runs).toHaveLength(2);
  });

  it('re-encodes again when the reduction changes', async () => {
    const source = await recording('recital.mp3', 'a long recital');
    const encoder = fakeEncoder();
    const cache = new ReducedAudioCache(join(folder, 'cache'));
    await cache.reduced(source, MONO_64, encoder.encode);

    const result = await cache.reduced(
      source,
      { kind: 'reduced', bitrateKbps: 48, channels: 1 },
      encoder.encode,
    );

    expect(encoder.runs).toHaveLength(2);
    expect(result.toString()).toBe(`${source} at 48 kbps`);
  });

  it('keeps two recordings with the same name in different folders apart', async () => {
    await mkdir(join(folder, 'other'));
    const one = await recording('recital.mp3', 'the 1981 recital');
    const other = await recording(join('other', 'recital.mp3'), 'the 1986 reading');
    const encoder = fakeEncoder();
    const cache = new ReducedAudioCache(join(folder, 'cache'));

    await cache.reduced(one, MONO_64, encoder.encode);
    const result = await cache.reduced(other, MONO_64, encoder.encode);

    expect(result.toString()).toBe(`${other} at 64 kbps`);
  });
});
