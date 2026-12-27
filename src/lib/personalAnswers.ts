import type {
  AnswerReference,
  PersonalAnswer,
  PersonalAnswerBank,
} from '../types';
import type { StorageLike } from './progress';

export const PERSONAL_ANSWERS_KEY = 'say-it-personal-answers-v1';
export const MAX_ANSWER_BANK_BYTES = 500_000;
export const MAX_PERSONAL_ANSWERS = 100;

export class PersonalAnswerBankError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PersonalAnswerBankError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validate imported text before putting it in local state or localStorage.
 * Personal answers are plain text; React renders them as text, never as HTML.
 */
export function parsePersonalAnswerBank(text: string): PersonalAnswerBank {
  if (new TextEncoder().encode(text).length > MAX_ANSWER_BANK_BYTES) {
    throw new PersonalAnswerBankError('回答库文件过大，请控制在 500 KB 以内。');
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new PersonalAnswerBankError('这不是有效的 JSON 文件，请检查文件是否完整。');
  }

  if (!isRecord(raw)) {
    throw new PersonalAnswerBankError('回答库格式不正确：顶层应该是一个对象。');
  }
  if (raw.version !== 1) {
    throw new PersonalAnswerBankError('回答库版本不受支持，请使用 version: 1。');
  }
  if (!Array.isArray(raw.answers) || raw.answers.length === 0) {
    throw new PersonalAnswerBankError('回答库里还没有题目，至少需要 1 道题。');
  }
  if (raw.answers.length > MAX_PERSONAL_ANSWERS) {
    throw new PersonalAnswerBankError(`回答库最多支持 ${MAX_PERSONAL_ANSWERS} 道题。`);
  }

  const seenIds = new Set<string>();
  const answers: PersonalAnswer[] = raw.answers.map((item, index) => {
    const position = index + 1;
    if (!isRecord(item)) {
      throw new PersonalAnswerBankError(`第 ${position} 题的格式不正确。`);
    }

    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const question = typeof item.question === 'string' ? item.question.trim() : '';
    const answer = typeof item.answer === 'string' ? item.answer.trim() : '';
    const zhTitle = typeof item.zhTitle === 'string' ? item.zhTitle.trim() : '';
    const targetSeconds = item.targetSeconds;

    if (!id || !question || !answer) {
      throw new PersonalAnswerBankError(
        `第 ${position} 题缺少 id、question 或 answer。`,
      );
    }
    if (seenIds.has(id)) {
      throw new PersonalAnswerBankError(`第 ${position} 题的 id「${id}」重复了。`);
    }
    seenIds.add(id);
    if (
      typeof targetSeconds !== 'number' ||
      !Number.isFinite(targetSeconds) ||
      targetSeconds < 10 ||
      targetSeconds > 600
    ) {
      throw new PersonalAnswerBankError(
        `第 ${position} 题的 targetSeconds 应在 10 到 600 之间。`,
      );
    }

    const keywords = Array.isArray(item.keywords)
      ? item.keywords
          .filter((keyword): keyword is string => typeof keyword === 'string')
          .map((keyword) => keyword.trim())
          .filter(Boolean)
      : [];
    const notes = Array.isArray(item.notes)
      ? item.notes
          .filter((note): note is string => typeof note === 'string')
          .map((note) => note.trim())
          .filter(Boolean)
      : [];

    let references: AnswerReference[] | undefined;
    if (Array.isArray(item.references)) {
      references = item.references.map((reference, refIndex) => {
        if (
          !isRecord(reference) ||
          typeof reference.label !== 'string' ||
          typeof reference.url !== 'string' ||
          !isHttpUrl(reference.url)
        ) {
          throw new PersonalAnswerBankError(
            `第 ${position} 题的第 ${refIndex + 1} 条参考链接格式不正确。`,
          );
        }
        return {
          label: reference.label.trim() || reference.url,
          url: reference.url,
        };
      });
    }

    return {
      id,
      zhTitle: zhTitle || '我的回答',
      question,
      answer,
      targetSeconds: Math.round(targetSeconds),
      keywords,
      notes,
      ...(references && references.length > 0 ? { references } : {}),
    };
  });

  return {
    version: 1,
    title:
      typeof raw.title === 'string' && raw.title.trim()
        ? raw.title.trim()
        : '我的复试回答库',
    answers,
  };
}

export function serializePersonalAnswerBank(bank: PersonalAnswerBank): string {
  return `${JSON.stringify(bank, null, 2)}\n`;
}

export function loadPersonalAnswerBank(
  storage?: StorageLike | null,
): PersonalAnswerBank | null {
  const target =
    storage ??
    (typeof window !== 'undefined' && 'localStorage' in window
      ? window.localStorage
      : null);
  if (!target) return null;

  try {
    const raw = target.getItem(PERSONAL_ANSWERS_KEY);
    if (!raw) return null;
    return parsePersonalAnswerBank(raw);
  } catch {
    return null;
  }
}

export function savePersonalAnswerBank(
  bank: PersonalAnswerBank,
  storage?: StorageLike | null,
): boolean {
  const target =
    storage ??
    (typeof window !== 'undefined' && 'localStorage' in window
      ? window.localStorage
      : null);
  if (!target) return false;
  try {
    target.setItem(PERSONAL_ANSWERS_KEY, serializePersonalAnswerBank(bank));
    return true;
  } catch {
    return false;
  }
}

export function clearPersonalAnswerBank(
  storage?: StorageLike | null,
): void {
  const target =
    storage ??
    (typeof window !== 'undefined' && 'localStorage' in window
      ? window.localStorage
      : null);
  if (!target) return;
  try {
    target.removeItem?.(PERSONAL_ANSWERS_KEY);
  } catch {
    // Ignore a blocked storage area when clearing.
  }
}
