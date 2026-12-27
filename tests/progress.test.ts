import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  completeUnit,
  createEmptyProgress,
  getCompletedUnitCount,
  getDueUnits,
  getLearnedPhraseCount,
  getRecentDays,
  getStreak,
  getTodayRecordingCount,
  isUnitDue,
  loadProgress,
  localDateKey,
  recordSpeaking,
  saveProgress,
  type Progress,
  type StorageLike,
  type UnitProgress,
} from '../src/lib/progress';

class MemoryStorage implements StorageLike {
  private data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

function dayKey(year: number, month: number, day: number): string {
  return localDateKey(new Date(year, month - 1, day, 12));
}

describe('recordSpeaking', () => {
  it('records a successful attempt in total, per-day, and activity history', () => {
    const now = new Date(2026, 11, 27, 16, 30);
    const first = recordSpeaking(createEmptyProgress(), now, 2350);
    const second = recordSpeaking(first, now, 1800);

    expect(second.recordingCount).toBe(2);
    expect(second.totalRecordingMs).toBe(4150);
    expect(second.activityDays).toEqual(['2026-12-27']);
    expect(second.dailyRecordings).toEqual({ '2026-12-27': 2 });
    expect(getTodayRecordingCount(second, now)).toBe(2);
  });

  it('ignores empty or invalid recordings', () => {
    const progress = createEmptyProgress();
    expect(recordSpeaking(progress, new Date(2026, 0, 1), 0)).toBe(progress);
    expect(recordSpeaking(progress, new Date(2026, 0, 1), -50)).toBe(progress);
    expect(recordSpeaking(progress, new Date(2026, 0, 1), Number.NaN)).toBe(progress);
  });
});

describe('getStreak', () => {
  const now = new Date(2026, 11, 27, 9, 0);

  it('counts consecutive speaking days ending today', () => {
    expect(
      getStreak(
        [dayKey(2026, 12, 25), dayKey(2026, 12, 26), dayKey(2026, 12, 27)],
        now,
      ),
    ).toBe(3);
  });

  it('keeps a streak alive until the end of today when only yesterday is active', () => {
    expect(
      getStreak([dayKey(2026, 12, 25), dayKey(2026, 12, 26)], now),
    ).toBe(2);
  });

  it('returns zero after a full missed day', () => {
    expect(
      getStreak([dayKey(2026, 12, 24), dayKey(2026, 12, 25)], now),
    ).toBe(0);
  });

  it('handles duplicate keys and year boundaries', () => {
    expect(
      getStreak(
        [
          dayKey(2025, 12, 30),
          dayKey(2025, 12, 31),
          dayKey(2026, 1, 1),
          dayKey(2026, 1, 1),
        ],
        new Date(2026, 0, 1, 8, 0),
      ),
    ).toBe(3);
  });

  it('is zero with no speaking days', () => {
    expect(getStreak([], now)).toBe(0);
  });
});

describe('completeUnit and spaced review', () => {
  it('schedules the first review for the next local day', () => {
    const now = new Date(2026, 11, 27, 16, 30);
    const next = completeUnit(createEmptyProgress(), 'hello', now);
    const record = next.completedUnits.hello;

    expect(record.completedAt).toBe(now.toISOString());
    expect(record.reviews).toBe(0);
    expect(new Date(record.nextReviewAt).getTime()).toBe(
      new Date(2026, 11, 28, 0, 0, 0, 0).getTime(),
    );
  });

  it('moves the review interval through 1, 3, 7, 14, and 30 days', () => {
    let progress = completeUnit(
      createEmptyProgress(),
      'hello',
      new Date(2026, 11, 27, 16),
    );
    const firstCompletedAt = progress.completedUnits.hello.completedAt;
    const expectedOffsets = [3, 7, 14, 30, 30, 30];
    const reviewDays = [28, 31, 38, 52, 82, 112];

    expectedOffsets.forEach((offset, index) => {
      const now = new Date(2026, 11, reviewDays[index], 10);
      progress = completeUnit(progress, 'hello', now);
      const record = progress.completedUnits.hello;
      expect(record.reviews).toBe(index + 1);
      expect(record.completedAt).toBe(firstCompletedAt);
      expect(new Date(record.nextReviewAt).getTime()).toBe(
        new Date(2026, 11, reviewDays[index] + offset, 0, 0, 0, 0).getTime(),
      );
    });
  });

  it('detects due reviews and preserves curriculum order', () => {
    const dueRecord: UnitProgress = {
      completedAt: '2026-12-20T08:00:00.000Z',
      lastPracticedAt: '2026-12-20T08:00:00.000Z',
      nextReviewAt: new Date(2026, 11, 27, 0, 0, 0, 0).toISOString(),
      reviews: 0,
    };
    const futureRecord: UnitProgress = {
      ...dueRecord,
      nextReviewAt: new Date(2026, 11, 28, 0, 0, 0, 0).toISOString(),
    };
    const progress: Progress = {
      ...createEmptyProgress(),
      completedUnits: { hello: dueRecord, smalltalk: futureRecord },
    };
    const now = new Date(2026, 11, 27, 12);

    expect(isUnitDue(dueRecord, now)).toBe(true);
    expect(isUnitDue(futureRecord, now)).toBe(false);
    expect(isUnitDue(undefined, now)).toBe(false);
    expect(
      getDueUnits(progress, [{ id: 'hello' }, { id: 'smalltalk' }], now),
    ).toEqual([{ id: 'hello' }]);
  });

  it('reports completion and learned-phrase counts for known units', () => {
    const progress = completeUnit(
      createEmptyProgress(),
      'hello',
      new Date(2026, 11, 27, 12),
    );
    const allUnits = [
      { id: 'hello', phrases: [{}, {}, {}, {}] },
      { id: 'smalltalk', phrases: [{}, {}, {}, {}] },
    ];
    expect(getCompletedUnitCount(progress)).toBe(1);
    expect(getLearnedPhraseCount(progress, allUnits)).toBe(4);
  });
});

describe('getRecentDays', () => {
  it('returns seven local days, oldest first, crossing a month boundary', () => {
    const now = new Date(2026, 2, 2, 18);
    const days = getRecentDays(['2026-02-27', '2026-03-01', '2026-03-02'], now, 7);

    expect(days).toHaveLength(7);
    expect(days[0].key).toBe('2026-02-24');
    expect(days[6].key).toBe('2026-03-02');
    expect(days[6].isToday).toBe(true);
    expect(days.find((day) => day.key === '2026-02-27')?.active).toBe(true);
    expect(days.find((day) => day.key === '2026-02-28')?.active).toBe(false);
    expect(days.find((day) => day.key === '2026-03-01')?.active).toBe(true);
  });
});

describe('local progress storage', () => {
  it('round-trips progress and completes empty profiles', () => {
    const storage = new MemoryStorage();
    const now = new Date(2026, 11, 27, 16);
    let progress = createEmptyProgress();
    progress = recordSpeaking(progress, now, 1500);
    progress = completeUnit(progress, 'hello', now);

    saveProgress(progress, storage);
    expect(STORAGE_KEY).toBe('say-it-progress-v1');

    const loaded = loadProgress(storage);
    expect(loaded.completedUnits.hello?.completedAt).toBe(now.toISOString());
    expect(loaded.activityDays).toEqual(['2026-12-27']);
    expect(loaded.recordingCount).toBe(1);
    expect(getStreak(loaded.activityDays, now)).toBe(1);
  });

  it('recovers gracefully from corrupted or unrelated data', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{broken json');
    expect(loadProgress(storage)).toEqual(createEmptyProgress());
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, recordingCount: 10 }));
    expect(loadProgress(storage)).toEqual(createEmptyProgress());
  });

  it('drops invalid fields instead of trusting the whole payload', () => {
    const storage = new MemoryStorage();
    const valid: UnitProgress = {
      completedAt: '2026-12-20T08:00:00.000Z',
      lastPracticedAt: '2026-12-20T08:00:00.000Z',
      nextReviewAt: '2026-12-21T00:00:00.000Z',
      reviews: 0,
    };
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        completedUnits: {
          hello: valid,
          broken: { ...valid, reviews: -4 },
          wrong: 'not an object',
        },
        activityDays: ['2026-12-20', 'not-a-day', '2026-12-20', 42],
        recordingCount: 3.9,
        totalRecordingMs: -10,
        dailyRecordings: {
          '2026-12-20': 2.8,
          'bad-key': 4,
          '2026-12-21': 'many',
        },
      }),
    );

    const loaded = loadProgress(storage);
    expect(Object.keys(loaded.completedUnits)).toEqual(['hello']);
    expect(loaded.activityDays).toEqual(['2026-12-20']);
    expect(loaded.recordingCount).toBe(3);
    expect(loaded.totalRecordingMs).toBe(0);
    expect(loaded.dailyRecordings).toEqual({ '2026-12-20': 2 });
  });
});
