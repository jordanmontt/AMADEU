import { describe, expect, it } from 'vitest';
import { audioFileName, needsConversion, recordingData } from '../../scripts/lib/import-recordings';
import { recordingSchema } from '../../src/lib/content/schemas';

const item = {
  source: '000 ARCHIVO MARCELO 2/Audios Marcelo/Cordillera Real.mp3',
  id: 'cordillera-real-casera',
  title: 'Cordillera Real',
  kind: 'song',
  texts: ['cordillera-de-los-andes'],
  collection: 'Grabación casera 1',
  date: '1993/1995',
  rights: 'cleared' as const,
};

describe('recording import', () => {
  it('names the published audio after the entry id', () => {
    expect(audioFileName(item)).toBe('cordillera-real-casera.mp3');
  });

  it('converts only non-MP3 sources', () => {
    expect(needsConversion(item)).toBe(false);
    expect(needsConversion({ ...item, source: 'Videos/America.mp4' })).toBe(true);
  });

  it('builds a valid recording entry with a rounded duration and only the given fields', () => {
    const data = recordingData(item, 131.6);

    expect(data).toEqual({
      title: 'Cordillera Real',
      texts: ['cordillera-de-los-andes'],
      kind: 'song',
      date: '1993/1995',
      collection: 'Grabación casera 1',
      durationSeconds: 132,
      audio: 'cordillera-real-casera.mp3',
      rights: 'cleared',
    });
    expect(recordingSchema.safeParse(data).success).toBe(true);
  });
});
