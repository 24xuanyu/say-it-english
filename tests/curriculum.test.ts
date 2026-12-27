import { existsSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { curriculum, firstAid, totalPhrases, units } from '../src/data/curriculum';

describe('curriculum content', () => {
  it('contains six progressive units with four phrases each', () => {
    expect(units).toHaveLength(6);
    expect(totalPhrases).toBe(24);
    expect(firstAid).toHaveLength(4);
    expect(units.map((unit) => unit.number)).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
    ]);

    const allIds = [
      ...units.flatMap((unit) => unit.phrases.map((phrase) => phrase.id)),
      ...firstAid.map((phrase) => phrase.id),
    ];
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it('keeps every learning field filled and chunks faithful to the sentence', () => {
    for (const unit of units) {
      expect(unit.phrases).toHaveLength(4);
      expect(unit.title.length).toBeGreaterThan(1);
      expect(unit.challenge.steps.length).toBeGreaterThan(1);
      expect(unit.challenge.sample.length).toBeGreaterThan(10);
      expect(unit.challenge.sampleTranslation.length).toBeGreaterThan(8);
      for (const phrase of unit.phrases) {
        expect(phrase.text.length).toBeGreaterThan(2);
        expect(phrase.chunks.join(' ')).toBe(phrase.text);
        expect(phrase.meaning.length).toBeGreaterThan(1);
        expect(phrase.phonetic.startsWith('/')).toBe(true);
        expect(phrase.phonetic.endsWith('/')).toBe(true);
        expect(phrase.tip.length).toBeGreaterThan(8);
      }
    }

    for (const phrase of firstAid) {
      expect(phrase.text.length).toBeGreaterThan(8);
      expect(phrase.meaning.length).toBeGreaterThan(3);
      expect(phrase.phonetic.startsWith('/')).toBe(true);
      expect(phrase.phonetic.endsWith('/')).toBe(true);
      expect(phrase.tip.length).toBeGreaterThan(6);
    }
  });
});

describe('bundled pronunciation audio', () => {
  const audioDir = resolve(process.cwd(), 'public/audio');
  const requiredFiles = [
    ...units.flatMap((unit) => [
      ...unit.phrases.flatMap((phrase) => [
        `${phrase.id}-normal.mp3`,
        `${phrase.id}-slow.mp3`,
      ]),
      `${unit.id}-challenge.mp3`,
      `${unit.id}-challenge-slow.mp3`,
    ]),
    ...firstAid.flatMap((phrase) => [
      `${phrase.id}-normal.mp3`,
      `${phrase.id}-slow.mp3`,
    ]),
  ];

  it('ships both speeds for every phrase and challenge sample', () => {
    expect(requiredFiles).toHaveLength(68);
    for (const file of requiredFiles) {
      const fullPath = resolve(audioDir, file);
      expect(existsSync(fullPath), `missing ${file}`).toBe(true);
      expect(statSync(fullPath).size, `empty ${file}`).toBeGreaterThan(3_000);
    }
    expect(readdirSync(audioDir).filter((file) => file.endsWith('.mp3')).sort()).toEqual(
      [...requiredFiles].sort(),
    );
  });
});
