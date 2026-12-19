<script setup lang="ts">
import { ref, watch } from "vue";

import {
  WATCHLIST_STATUSES,
  WATCHLIST_STATUS_LABELS,
} from "@/entities/watchlist";
import type {
  WatchlistEntryInput,
  WatchlistStatus,
} from "@/entities/watchlist";
import { watchlistFormSchema } from "../model/watchlistFormSchema";

const props = withDefaults(
  defineProps<{
    initialStatus: WatchlistStatus;
    initialWatchedAt: string | null;
    submitLabel: string;
    cancelLabel?: string;
    pending?: boolean;
    disabled?: boolean;
    pendingLabel?: string;
  }>(),
  {
    cancelLabel: "",
    pending: false,
    disabled: false,
    pendingLabel: "Збереження…",
  },
);

const emit = defineEmits<{
  save: [value: WatchlistEntryInput];
  cancel: [];
}>();

const status = ref<WatchlistStatus>(props.initialStatus);
const watchedAt = ref(props.initialWatchedAt ?? "");
const statusError = ref("");
const dateError = ref("");

watch(
  () => [props.initialStatus, props.initialWatchedAt] as const,
  ([nextStatus, nextDate]) => {
    status.value = nextStatus;
    watchedAt.value = nextDate ?? "";
    statusError.value = "";
    dateError.value = "";
  },
);

function submit() {
  statusError.value = "";
  dateError.value = "";

  const result = watchlistFormSchema.safeParse({
    status: status.value,
    watchedAt: watchedAt.value,
  });

  if (!result.success) {
    statusError.value = result.error.flatten().fieldErrors.status?.[0] ?? "";
    dateError.value = result.error.flatten().fieldErrors.watchedAt?.[0] ?? "";
    return;
  }

  emit("save", {
    status: result.data.status,
    watchedAt: result.data.watchedAt || null,
  });
}
</script>

<template>
  <form 
    class="watchlist-form" 
    :aria-busy="pending"
    @submit.prevent="submit"
  >
    <label class="watchlist-form__field">
      Статус
      <select 
        v-model="status"
        required 
        :disabled="pending || disabled"
        :aria-invalid="Boolean(statusError)"
      >
        <option 
          v-for="value in WATCHLIST_STATUSES" 
          :key="value" 
          :value="value"
        >
          {{ WATCHLIST_STATUS_LABELS[value] }}
        </option>
      </select>
      <span 
        v-if="statusError" 
        class="watchlist-form__error" 
        role="alert"
      >
        {{ statusError }}
      </span>
    </label>

    <label class="watchlist-form__field">
      Дата перегляду (необов’язково)
      <input 
        v-model="watchedAt" 
        type="date" 
        :disabled="pending || disabled"
        :aria-invalid="Boolean(dateError)" 
      >
      <span 
        v-if="dateError"
        class="watchlist-form__error"
        role="alert"
      >
        {{ dateError }}
      </span>
    </label>

    <div class="watchlist-form__actions">
      <button
        type="submit"
        :disabled="pending || disabled"
        :aria-busy="pending"
      >
        <span
          v-if="pending"
          class="watchlist-form__spinner"
          aria-hidden="true"
        />
        {{ pending ? pendingLabel : submitLabel }}
      </button>
      <button
        v-if="cancelLabel"
        type="button"
        :disabled="pending || disabled"
        class="watchlist-form__cancel"
        @click="emit('cancel')"
      >
        {{ cancelLabel }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.watchlist-form {
  display: grid;
  gap: 0.75rem;
  color: var(--color-text);
}

.watchlist-form__field {
  display: grid;
  gap: 0.35rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.watchlist-form input,
.watchlist-form select {
  min-height: 2.5rem;
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--color-border);
  border-radius: 0.4rem;
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}

.watchlist-form input[aria-invalid="true"],
.watchlist-form select[aria-invalid="true"] {
  border-color: var(--color-danger);
}

.watchlist-form__error {
  color: var(--color-danger);
  font-size: 0.85rem;
  font-weight: 400;
}

.watchlist-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.watchlist-form__actions button {
  padding: 0.5rem 0.75rem;
  border: 0;
  border-radius: 0.4rem;
  background: var(--color-primary);
  color: var(--color-on-primary);
  cursor: pointer;
  font: inherit;
}

.watchlist-form__actions button:hover {
  opacity: 0.92;
}

.watchlist-form__actions .watchlist-form__cancel {
  border: 1px solid var(--color-border);
  background: var(--color-surface-muted);
  color: var(--color-text);
}

.watchlist-form__actions .watchlist-form__cancel:hover {
  background: var(--color-surface);
  opacity: 1;
}

.watchlist-form input:focus-visible,
.watchlist-form select:focus-visible,
.watchlist-form__actions button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.watchlist-form__actions button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.watchlist-form__spinner {
  display: inline-block;
  width: 0.9rem;
  height: 0.9rem;
  margin-right: 0.35rem;
  border: 2px solid rgb(255 255 255 / 50%);
  border-top-color: currentcolor;
  border-radius: 50%;
  vertical-align: -0.15rem;
  animation: watchlist-form-spin 0.8s linear infinite;
}

@keyframes watchlist-form-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .watchlist-form__spinner {
    animation-duration: 3s;
  }
}
</style>
