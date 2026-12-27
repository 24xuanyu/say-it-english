import { existsSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LEVEL_ID,
  curriculum,
  firstAid,
  getLevel,
  getUnitsForLevel,
  levels,
  totalPhrases,
  units,
} from '../src/data/curriculum';

describe('curriculum content', () => {
  it('contains five progressive levels with four phrases per unit', () => {
    expect(levels).toHaveLength(5);
    expect(units).toHaveLength(24);
    expect(totalPhrases).toBe(96);
    expect(firstAid).toHaveLength(4);
    expect(levels.map((level) => level.code)).toEqual(['L1', 'L2', 'L3', 'L4', 'L5']);
    expect(levels.map((level) => level.name)).toEqual([
      '基础开口',
      '四级进阶',
      '复试核心',
      '复试冲刺',
      '机器人专业英语',
    ]);
    expect(levels.filter((level) => level.exam).map((level) => level.id)).toEqual([
      'interview-core',
      'interview-sprint',
      'robotics-english',
    ]);
    expect(DEFAULT_LEVEL_ID).toBe('robotics-english');
    expect(getLevel(DEFAULT_LEVEL_ID)?.name).toBe('机器人专业英语');

    expect(levels.map((level) => getUnitsForLevel(level.id).length)).toEqual([
      6, 4, 4, 4, 6,
    ]);
    const roboticsUnits = getUnitsForLevel('robotics-english');
    expect(roboticsUnits.map((unit) => unit.title)).toEqual([
      '自动控制原理',
      '嵌入式系统',
      '机器人学',
      '课程项目：把理论做成系统',
      '上科大 080900：专业匹配与研究方向',
      '英文个人陈述与简历',
    ]);
    expect(
      roboticsUnits
        .flatMap((unit) => unit.phrases.map((phrase) => phrase.text))
        .join(' '),
    ).toMatch(/closed-loop/i);
    expect(roboticsUnits[1].phrases.map((phrase) => phrase.text).join(' ')).toMatch(
      /microcontroller/i,
    );
    expect(roboticsUnits[2].phrases.map((phrase) => phrase.text).join(' ')).toMatch(
      /kinematics/i,
    );
    expect(roboticsUnits[4].description).toContain('上海科技大学 080900');
    expect(roboticsUnits[4].challenge.prompt).toContain('电子科学与技术');
    for (const level of levels) {
      const levelUnits = getUnitsForLevel(level.id);
      expect(levelUnits.map((unit) => unit.number)).toEqual(
        Array.from({ length: levelUnits.length }, (_, index) =>
          String(index + 1).padStart(2, '0'),
        ),
      );
    }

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
      expect(unit.levelId).toBeTruthy();
      if (unit.levelId !== 'foundation') {
        expect(unit.challenge.adapt?.length ?? 0).toBeGreaterThan(8);
      }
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
    expect(requiredFiles).toHaveLength(248);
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
