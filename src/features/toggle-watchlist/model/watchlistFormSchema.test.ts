import { describe, expect, it } from "vitest";

import { watchlistFormSchema } from "./watchlistFormSchema";

describe("watchlistFormSchema", () => {
  it("дозволяє не вказувати дату перегляду", () => {
    expect(
      watchlistFormSchema.safeParse({
        status: "want-to-watch",
        watchedAt: "",
      }).success,
    ).toBe(true);
  });

  it("дозволяє майбутню дату", () => {
    expect(
      watchlistFormSchema.safeParse({
        status: "watched",
        watchedAt: "2099-12-31",
      }).success,
    ).toBe(true);
  });

  it("відхиляє неіснуючу календарну дату", () => {
    expect(
      watchlistFormSchema.safeParse({
        status: "watched",
        watchedAt: "2026-02-31",
      }).success,
    ).toBe(false);
  });
});
