import { z } from "zod";

import { isValidDateOnly } from "@/entities/watchlist/model/watchlistSchema";
import { WATCHLIST_STATUSES } from "@/entities/watchlist";

export const watchlistFormSchema = z.object({
  status: z.enum(WATCHLIST_STATUSES, {
    required_error: "Оберіть статус перегляду.",
  }),
  watchedAt: z
    .string()
    .refine((value) => value === "" || isValidDateOnly(value), {
      message: "Введіть коректну дату.",
    }),
});

export type WatchlistFormInput = z.infer<typeof watchlistFormSchema>;
