/**
 * Keeps the reduced copy of each recording over 25 MiB (ADR 0045, ADR 0067), so a build
 * re-encodes a recording only when the recording or its reduction changed. Re-encoding the
 * seven long recordings took 80 of the build's 110 seconds, twice per publication (RF-70).
 *
 * A copy is named by the SHA-256 of the recording's bytes and by the reduction, so a replaced
 * recording or another bitrate never reads a stale copy, whatever the file is called.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AudioPublishing } from './audio';

export type AudioReduction = Extract<AudioPublishing, { kind: 'reduced' }>;

export type AudioEncoder = (source: string, reduction: AudioReduction) => Promise<Buffer>;

export class ReducedAudioCache {
  constructor(private readonly folder: string) {}

  async reduced(source: string, reduction: AudioReduction, encode: AudioEncoder): Promise<Buffer> {
    const bytes = await readFile(source);
    const copy = join(this.folder, this.copyName(bytes, reduction));
    const stored = await readFile(copy).catch(() => undefined);
    if (stored) {
      return stored;
    }
    const encoded = await encode(source, reduction);
    await this.store(copy, encoded);
    return encoded;
  }

  private copyName(bytes: Buffer, reduction: AudioReduction): string {
    const digest = createHash('sha256').update(bytes).digest('hex');
    return `${digest}-${reduction.bitrateKbps}k-${reduction.channels}ch.mp3`;
  }

  /** Writes beside the final name, then renames, so an interrupted build leaves no half copy. */
  private async store(copy: string, encoded: Buffer): Promise<void> {
    await mkdir(this.folder, { recursive: true });
    const partial = `${copy}.${process.pid}.partial`;
    await writeFile(partial, encoded);
    await rename(partial, copy);
  }
}
