import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  MAX_ANSWER_BANK_BYTES,
  PERSONAL_ANSWERS_KEY,
  PersonalAnswerBankError,
  clearPersonalAnswerBank,
  loadPersonalAnswerBank,
  parsePersonalAnswerBank,
  savePersonalAnswerBank,
  serializePersonalAnswerBank,
} from '../src/lib/personalAnswers';
import type { PersonalAnswerBank } from '../src/types';
import type { StorageLike } from '../src/lib/progress';

class MemoryStorage implements StorageLike {
  private data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }
}

const exampleText = readFileSync(
  resolve(process.cwd(), 'docs/answer-bank.example.json'),
  'utf8',
);

describe('parsePersonalAnswerBank', () => {
  it('parses the documented example', () => {
    const bank = parsePersonalAnswerBank(exampleText);
    expect(bank.version).toBe(1);
    expect(bank.answers).toHaveLength(2);
    expect(bank.answers[0].id).toBe('example-project');
    expect(bank.answers[0].keywords.length).toBeGreaterThan(2);
    expect(bank.answers[0].answer).toContain('line-following robot');
  });

  it('rejects malformed JSON and unsupported versions', () => {
    expect(() => parsePersonalAnswerBank('{oops')).toThrow(PersonalAnswerBankError);
    expect(() => parsePersonalAnswerBank(JSON.stringify({ version: 2 }))).toThrow(
      /版本/,
    );
    expect(() => parsePersonalAnswerBank('[]')).toThrow(/顶层/);
  });

  it('rejects empty, oversized, and duplicate-id answer banks', () => {
    expect(() =>
      parsePersonalAnswerBank(JSON.stringify({ version: 1, answers: [] })),
    ).toThrow(/至少需要 1 道题/);
    expect(() =>
      parsePersonalAnswerBank(`${exampleText}${' '.repeat(MAX_ANSWER_BANK_BYTES)}`),
    ).toThrow(/500 KB/);

    const bank = JSON.parse(exampleText) as Record<string, any>;
    bank.answers[1].id = bank.answers[0].id;
    expect(() => parsePersonalAnswerBank(JSON.stringify(bank))).toThrow(/重复/);
  });

  it('validates each answer and normalizes optional fields', () => {
    const raw = {
      version: 1,
      answers: [
        {
          id: 'a1',
          question: '  What is a test?  ',
          answer: '  This is a test answer.  ',
          targetSeconds: 42.4,
          keywords: [' one ', 7, '', 'two'],
          notes: [' note ', null],
          references: [{ label: ' Example ', url: 'https://example.com/paper' }],
        },
      ],
    };
    const bank = parsePersonalAnswerBank(JSON.stringify(raw));
    expect(bank.title).toBe('我的复试回答库');
    expect(bank.answers[0]).toMatchObject({
      id: 'a1',
      question: 'What is a test?',
      answer: 'This is a test answer.',
      zhTitle: '我的回答',
      targetSeconds: 42,
      keywords: ['one', 'two'],
      notes: ['note'],
    });
    expect(bank.answers[0].references?.[0].label).toBe('Example');
  });

  it('rejects a missing answer, invalid duration, and unsafe links', () => {
    const valid = JSON.parse(exampleText) as Record<string, any>;

    const missing = structuredClone(valid);
    missing.answers[0].answer = '';
    expect(() => parsePersonalAnswerBank(JSON.stringify(missing))).toThrow(
      /缺少 id、question 或 answer/,
    );

    const duration = structuredClone(valid);
    duration.answers[0].targetSeconds = 5;
    expect(() => parsePersonalAnswerBank(JSON.stringify(duration))).toThrow(
      /targetSeconds/,
    );

    const link = structuredClone(valid);
    link.answers[0].references = [{ label: 'Bad', url: 'javascript:alert(1)' }];
    expect(() => parsePersonalAnswerBank(JSON.stringify(link))).toThrow(/参考链接/);
  });
});

describe('local personal answer storage', () => {
  it('round-trips the example bank and serializes it as readable JSON', () => {
    const bank = parsePersonalAnswerBank(exampleText);
    const storage = new MemoryStorage();
    expect(savePersonalAnswerBank(bank, storage)).toBe(true);
    expect(storage.getItem(PERSONAL_ANSWERS_KEY)).toContain('"version": 1');
    expect(loadPersonalAnswerBank(storage)).toEqual(bank);

    const serialized = serializePersonalAnswerBank(bank);
    expect(parsePersonalAnswerBank(serialized)).toEqual(bank);

    clearPersonalAnswerBank(storage);
    expect(loadPersonalAnswerBank(storage)).toBeNull();
  });

  it('returns null for corrupted or unavailable storage', () => {
    const storage = new MemoryStorage();
    storage.setItem(PERSONAL_ANSWERS_KEY, '{broken');
    expect(loadPersonalAnswerBank(storage)).toBeNull();
    expect(loadPersonalAnswerBank(null as unknown as StorageLike)).toBeNull();
  });

  it('throws a readable error when the stored reference is not allowed', () => {
    const bank: PersonalAnswerBank = {
      version: 1,
      title: 'Test bank',
      answers: [
        {
          id: 'a1',
          zhTitle: 'Test',
          question: 'Test question?',
          answer: 'Test answer.',
          targetSeconds: 30,
          keywords: [],
          notes: [],
          references: [{ label: 'Bad', url: 'file:///secret.txt' }],
        },
      ],
    };
    expect(() =>
      parsePersonalAnswerBank(serializePersonalAnswerBank(bank)),
    ).toThrow(PersonalAnswerBankError);
  });
});
