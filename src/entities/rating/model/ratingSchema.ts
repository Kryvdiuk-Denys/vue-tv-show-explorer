import { z } from 'zod';

import type { Rating } from './types';

export const RATING_MIN_SCORE = 1;
export const RATING_MAX_SCORE = 10;
export const RATING_COMMENT_MAX_LENGTH = 500;

const SCORE_MESSAGE = `Оберіть оцінку від ${RATING_MIN_SCORE} до ${RATING_MAX_SCORE}`;

/** Rating form scheme: messages are displayed near the corresponding fields. */
export const ratingFormSchema = z.object({
  score: z
    .number({ required_error: SCORE_MESSAGE, invalid_type_error: SCORE_MESSAGE })
    .int(SCORE_MESSAGE)
    .min(RATING_MIN_SCORE, SCORE_MESSAGE)
    .max(RATING_MAX_SCORE, SCORE_MESSAGE),
  comment: z
    .string()
    .trim()
    .max(
      RATING_COMMENT_MAX_LENGTH,
      `Нотатка не може бути довшою за ${RATING_COMMENT_MAX_LENGTH} символів`,
    ),
});

export type RatingFormValues = z.infer<typeof ratingFormSchema>;

/** Schema for the record stored in localStorage. Used for validating data when reading from storage. */
export const storedRatingSchema = z.object({
  showId: z.number().int().positive(),
  score: z.number().int().min(RATING_MIN_SCORE).max(RATING_MAX_SCORE),
  comment: z.string().max(RATING_COMMENT_MAX_LENGTH),
  createdAt: z.string(),
  updatedAt: z.string(),
}) satisfies z.ZodType<Rating>;

export const storedRatingsSchema = z.array(storedRatingSchema);
