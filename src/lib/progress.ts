export interface UnitProgress {
  completedAt: string;
  lastPracticedAt: string;
  nextReviewAt: string;
  reviews: number;
}

export interface Progress {
  version: 1;
  completedUnits: Record<string, UnitProgress>;
  activityDays: string[];
  recordingCount: number;
  totalRecordingMs: number;
  dailyRecordings: Record<string, number>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface UnitShape {
  id: string;
  phrases: unknown[];
}

export const STORAGE_KEY = 'say-it-progress-v1';
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;

export function createEmptyProgress(): Progress {
  return {
    version: 1,
    completedUnits: {},
    activityDays: [],
    recordingCount: 0,
    totalRecordingMs: 0,
    dailyRecordings: {},
  };
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** A local-time YYYY-MM-DD key, so "today" changes at local midnight. */
export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addLocalDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12, 0, 0, 0);
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

/** Add one successful recording to today's effort. */
export function recordSpeaking(progress: Progress, now: Date, durationMs: number): Progress {
  const safeDuration = Number.isFinite(durationMs) ? Math.round(durationMs) : 0;
  if (safeDuration <= 0) return progress;

  const day = localDateKey(now);
  const activityDays = progress.activityDays.includes(day)
    ? progress.activityDays
    : [...progress.activityDays, day];

  return {
    ...progress,
    recordingCount: progress.recordingCount + 1,
    totalRecordingMs: progress.totalRecordingMs + safeDuration,
    activityDays,
    dailyRecordings: {
      ...progress.dailyRecordings,
      [day]: (progress.dailyRecordings[day] ?? 0) + 1,
    },
  };
}

/**
 * Complete a lesson or a review. Re-practising a finished lesson counts as a
 * review and moves the next due date further out.
 */
export function completeUnit(progress: Progress, unitId: string, now: Date): Progress {
  const previous = progress.completedUnits[unitId];
  const reviews = previous ? previous.reviews + 1 : 0;
  const interval =
    REVIEW_INTERVALS[Math.min(reviews, REVIEW_INTERVALS.length - 1)];
  const dueAt = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + interval,
    0,
    0,
    0,
    0,
  );

  return {
    ...progress,
    completedUnits: {
      ...progress.completedUnits,
      [unitId]: {
        completedAt: previous?.completedAt ?? now.toISOString(),
        lastPracticedAt: now.toISOString(),
        nextReviewAt: dueAt.toISOString(),
        reviews,
      },
    },
  };
}

export function isUnitDue(
  unitProgress: UnitProgress | undefined,
  now: Date,
): boolean {
  if (!unitProgress) return false;
  const due = new Date(unitProgress.nextReviewAt).getTime();
  return Number.isFinite(due) && due <= now.getTime();
}

export function getDueUnits<T extends { id: string }>(
  progress: Progress,
  allUnits: T[],
  now: Date,
): T[] {
  return allUnits.filter((unit) => isUnitDue(progress.completedUnits[unit.id], now));
}

/** Consecutive speaking days, counting from today (or yesterday if today is still open). */
export function getStreak(activityDays: string[], now: Date): number {
  const active = new Set(activityDays);
  let cursor = startOfLocalDay(now);

  if (!active.has(localDateKey(cursor))) {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  if (!active.has(localDateKey(cursor))) return 0;

  let streak = 0;
  while (active.has(localDateKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  return streak;
}

export function getTodayRecordingCount(progress: Progress, now: Date): number {
  return progress.dailyRecordings[localDateKey(now)] ?? 0;
}

export function getLearnedPhraseCount(
  progress: Progress,
  allUnits: UnitShape[],
): number {
  return allUnits.reduce(
    (total, unit) =>
      total +
      (progress.completedUnits[unit.id] ? unit.phrases.length : 0),
    0,
  );
}

export function getCompletedUnitCount(progress: Progress): number {
  return Object.keys(progress.completedUnits).length;
}

export interface RecentDay {
  key: string;
  date: Date;
  weekdayIndex: number;
  dayOfMonth: number;
  active: boolean;
  isToday: boolean;
}

/** The last `count` local calendar days, oldest first and today last. */
export function getRecentDays(
  activityDays: string[],
  now: Date,
  count = 7,
): RecentDay[] {
  const active = new Set(activityDays);
  return Array.from({ length: count }, (_, index) => {
    const date = addLocalDays(now, index - (count - 1));
    const key = localDateKey(date);
    return {
      key,
      date,
      weekdayIndex: date.getDay(),
      dayOfMonth: date.getDate(),
      active: active.has(key),
      isToday: key === localDateKey(now),
    };
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isUnitProgress(value: unknown): value is UnitProgress {
  if (!isRecord(value)) return false;
  return (
    typeof value.completedAt === 'string' &&
    typeof value.lastPracticedAt === 'string' &&
    typeof value.nextReviewAt === 'string' &&
    typeof value.reviews === 'number' &&
    Number.isFinite(value.reviews) &&
    value.reviews >= 0
  );
}

/**
 * Read a saved progress object defensively. Broken or unrelated data should
 * never prevent the practice page from opening.
 */
export function loadProgress(storage?: StorageLike | null): Progress {
  const target =
    storage ??
    (typeof window !== 'undefined' && 'localStorage' in window
      ? window.localStorage
      : null);
  if (!target) return createEmptyProgress();

  try {
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) return createEmptyProgress();

    const progress = createEmptyProgress();

    if (isRecord(parsed.completedUnits)) {
      for (const [unitId, value] of Object.entries(parsed.completedUnits)) {
        if (isUnitProgress(value)) progress.completedUnits[unitId] = value;
      }
    }

    if (Array.isArray(parsed.activityDays)) {
      progress.activityDays = Array.from(
        new Set(
          parsed.activityDays.filter(
            (day): day is string =>
              typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day),
          ),
        ),
      );
    }

    if (
      typeof parsed.recordingCount === 'number' &&
      Number.isFinite(parsed.recordingCount)
    ) {
      progress.recordingCount = Math.max(0, Math.floor(parsed.recordingCount));
    }

    if (
      typeof parsed.totalRecordingMs === 'number' &&
      Number.isFinite(parsed.totalRecordingMs)
    ) {
      progress.totalRecordingMs = Math.max(0, parsed.totalRecordingMs);
    }

    if (isRecord(parsed.dailyRecordings)) {
      for (const [day, count] of Object.entries(parsed.dailyRecordings)) {
        if (
          /^\d{4}-\d{2}-\d{2}$/.test(day) &&
          typeof count === 'number' &&
          Number.isFinite(count)
        ) {
          progress.dailyRecordings[day] = Math.max(0, Math.floor(count));
        }
      }
    }

    return progress;
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(
  progress: Progress,
  storage?: StorageLike | null,
): void {
  const target =
    storage ??
    (typeof window !== 'undefined' && 'localStorage' in window
      ? window.localStorage
      : null);
  if (!target) return;
  try {
    target.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Private browsing or a full storage quota should not interrupt practice.
  }
}
