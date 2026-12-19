import { mount } from "@vue/test-utils";
import PrimeVue from "primevue/config";
import { describe, expect, it } from "vitest";

import WatchlistForm from "./WatchlistForm.vue";

describe("WatchlistForm", () => {
  it("disables its fields and shows a pending indicator while saving", () => {
    const wrapper = mount(WatchlistForm, {
      props: {
        initialStatus: "want-to-watch",
        initialWatchedAt: null,
        submitLabel: "Додати серіал",
        pending: true,
        pendingLabel: "Додавання…",
        cancelLabel: "Скасувати",
      },
      global: { plugins: [PrimeVue] },
    });

    expect(wrapper.get("form").attributes("aria-busy")).toBe("true");
    expect(wrapper.get('button[type="submit"]').text()).toContain("Додавання…");
    expect(wrapper.find('button[type="submit"]').attributes("disabled")).toBeDefined();
    expect(wrapper.find("select").attributes("disabled")).toBeDefined();
    expect(wrapper.find('input[type="date"]').attributes("disabled")).toBeDefined();
    expect(wrapper.find(".watchlist-form__spinner").exists()).toBe(true);
    expect(wrapper.find(".watchlist-form__cancel").attributes("disabled")).toBeDefined();
  });
});
