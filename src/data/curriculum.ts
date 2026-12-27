import rawCurriculum from './curriculum.json';
import type { Curriculum, Level, Unit } from '../types';

export const curriculum = rawCurriculum as unknown as Curriculum;
export const levels = curriculum.levels;
export const units = curriculum.units;
export const firstAid = curriculum.firstAid;
export const totalPhrases = units.reduce((total, unit) => total + unit.phrases.length, 0);
export const DEFAULT_LEVEL_ID = 'robotics-english';

export function getUnit(unitId: string): Unit | undefined {
  return units.find((unit) => unit.id === unitId);
}

export function getLevel(levelId: string): Level | undefined {
  return levels.find((level) => level.id === levelId);
}

export function getLevelForUnit(unit: Unit): Level | undefined {
  return getLevel(unit.levelId);
}

export function getUnitsForLevel(levelId: string): Unit[] {
  return units.filter((unit) => unit.levelId === levelId);
}
