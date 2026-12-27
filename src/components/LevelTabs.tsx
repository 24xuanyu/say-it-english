import {
  DEFAULT_LEVEL_ID,
  getUnitsForLevel,
  levels,
} from '../data/curriculum';
import {
  getDueUnits,
  type Progress,
} from '../lib/progress';

interface LevelTabsProps {
  selectedLevelId: string;
  onSelect: (levelId: string) => void;
  progress: Progress;
  now: Date;
}

export function LevelTabs({
  selectedLevelId,
  onSelect,
  progress,
  now,
}: LevelTabsProps) {
  return (
    <div className="level-tabs" role="group" aria-label="练习等级">
      {levels.map((level) => {
        const levelUnits = getUnitsForLevel(level.id);
        const completed = levelUnits.filter(
          (unit) => progress.completedUnits[unit.id],
        ).length;
        const dueCount = getDueUnits(progress, levelUnits, now).length;
        const active = selectedLevelId === level.id;

        return (
          <button
            key={level.id}
            type="button"
            className={`level-tab ${active ? 'is-active' : ''}`}
            aria-pressed={active}
            onClick={() => onSelect(level.id)}
          >
            <span className="level-tab__head">
              <span className="level-tab__code">{level.code}</span>
              <span className="level-tab__name">{level.name}</span>
              {level.id === DEFAULT_LEVEL_ID && (
                <span className="level-tab__rec">推荐</span>
              )}
            </span>
            <span className="level-tab__meta">
              <span>
                {completed}/{levelUnits.length} 课
              </span>
              {dueCount > 0 && (
                <span className="level-tab__due" title={`有 ${dueCount} 课到期复习`}>
                  待复习 {dueCount}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
