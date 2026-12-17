/**
 * Imports recordings listed in scripts/import/data/recordings.yml (RT §10, step 2):
 * copies (or converts) the audio into src/content/media/audio/ and writes one entry each.
 * Usage: npx tsx scripts/import/recordings.ts [manifest] [--force]
 * The manifest defaults to scripts/import/data/recordings.yml.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { archivePath, contentRoot, overwrite, writeContentFile } from '../lib/archive';
import { yamlEntry } from '../lib/content-files';
import {
  type RecordingManifestItem,
  audioFileName,
  needsConversion,
  recordingData,
} from '../lib/import-recordings';

const manifest =
  process.argv.slice(2).find((arg) => !arg.startsWith('--')) ??
  'scripts/import/data/recordings.yml';
const items = parse(readFileSync(manifest, 'utf8')) as RecordingManifestItem[];
const audioDir = join(contentRoot, 'media', 'audio');
mkdirSync(audioDir, { recursive: true });

function durationSeconds(path: string): number {
  const output = execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    path,
  ]).toString();
  return Number(output.trim());
}

let written = 0;
for (const item of items) {
  const source = archivePath(item.source);
  const target = join(audioDir, audioFileName(item));
  if (!existsSync(target) || overwrite) {
    if (needsConversion(item)) {
      execFileSync('ffmpeg', [
        '-v',
        'error',
        '-y',
        '-i',
        source,
        '-vn',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '128k',
        target,
      ]);
    } else {
      copyFileSync(source, target);
    }
  }
  const entry = join(contentRoot, 'recordings', `${item.id}.yml`);
  if (
    writeContentFile(entry, yamlEntry(recordingData(item, durationSeconds(target)))) === 'written'
  ) {
    written += 1;
  }
}
console.log(`recordings: ${items.length} items (${written} entries written)`);
