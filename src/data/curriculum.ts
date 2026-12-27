import rawCurriculum from './curriculum.json';
import type { Curriculum, Unit } from '../types';

export const curriculum = rawCurriculum as unknown as Curriculum;
export const units = curriculum.units;
export const firstAid = curriculum.firstAid;
export const totalPhrases = units.reduce((total, unit) => total + unit.phrases.length, 0);

export function getUnit(unitId: string): Unit | undefined {
  return units.find((unit) => unit.id === unitId);
}
