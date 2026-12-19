import { z } from "zod";

import { WATCHLIST_STATUSES } from "./types";

export function isValidDateOnly(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1 || month < 1 || month > 12 || day < 1) return false;

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return day <= daysInMonth[month - 1];
}

const storedWatchlistEntrySchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1),
  image: z.string().nullable(),
  genres: z.array(z.string()).default([]),
  rating: z.number().nullable().default(null),
  premiered: z.string().nullable().default(null),
  status: z.enum(WATCHLIST_STATUSES),
  watchedAt: z
    .string()
    .refine(isValidDateOnly, "Некоректна дата перегляду")
    .nullable(),
});

export const storedWatchlistSchema = z
  .array(storedWatchlistEntrySchema)
  .refine(
    (entries) =>
      new Set(entries.map((entry) => entry.id)).size === entries.length,
    "Список містить повторні записи",
  );
