import { describe, expect, it } from 'vitest';

import {
  RATING_COMMENT_MAX_LENGTH,
  ratingFormSchema,
  storedRatingSchema,
  storedRatingsSchema,
} from './ratingSchema';

function firstMessage(values: unknown, field: 'score' | 'comment'): string | undefined {
  const result = ratingFormSchema.safeParse(values);

  if (result.success) {
    return undefined;
  }

  return result.error.issues.find((issue) => issue.path[0] === field)?.message;
}

describe('ratingFormSchema', () => {
  it('accepts a valid review and trims the comment', () => {
    const result = ratingFormSchema.parse({ score: 8, comment: '  Чудовий фінал  ' });

    expect(result).toEqual({ score: 8, comment: 'Чудовий фінал' });
  });

  it('allows an empty comment', () => {
    expect(ratingFormSchema.safeParse({ score: 1, comment: '' }).success).toBe(true);
  });

  it('rejects a score outside 1..10 with a field message', () => {
    expect(firstMessage({ score: 0, comment: '' }, 'score')).toBe('Оберіть оцінку від 1 до 10');
    expect(firstMessage({ score: 11, comment: '' }, 'score')).toBe('Оберіть оцінку від 1 до 10');
  });

  it('rejects fractional and non-numeric scores', () => {
    expect(firstMessage({ score: 5.5, comment: '' }, 'score')).toBeDefined();
    expect(firstMessage({ score: '7', comment: '' }, 'score')).toBeDefined();
    expect(firstMessage({ comment: '' }, 'score')).toBe('Оберіть оцінку від 1 до 10');
  });

  it('rejects a comment that is too long', () => {
    const comment = 'а'.repeat(RATING_COMMENT_MAX_LENGTH + 1);

    expect(firstMessage({ score: 5, comment }, 'comment')).toContain('500');
  });
});

describe('storedRatingSchema', () => {
  const stored = {
    showId: 1,
    score: 9,
    comment: '',
    createdAt: '2026-12-15T10:00:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z',
  };

  it('accepts a valid stored rating', () => {
    expect(storedRatingSchema.safeParse(stored).success).toBe(true);
  });

  it('rejects corrupted records', () => {
    expect(storedRatingsSchema.safeParse([{ ...stored, score: 99 }]).success).toBe(false);
    expect(storedRatingsSchema.safeParse({ not: 'an array' }).success).toBe(false);
  });
});
