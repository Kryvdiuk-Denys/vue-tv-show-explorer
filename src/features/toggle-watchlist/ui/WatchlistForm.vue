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
  }>(),
  {
    cancelLabel: "",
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
    @submit.prevent="submit"
  >
    <label class="watchlist-form__field">
      Статус
      <select 
        v-model="status"
        required 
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
      <button type="submit">
        {{ submitLabel }}
      </button>
      <button
        v-if="cancelLabel"
        type="button"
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
  border: 1px solid #cbd5e1;
  border-radius: 0.4rem;
  background: #fff;
  font: inherit;
}

.watchlist-form input[aria-invalid="true"],
.watchlist-form select[aria-invalid="true"] {
  border-color: #b91c1c;
}

.watchlist-form__error {
  color: #b91c1c;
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
  background: #1d4ed8;
  color: #fff;
  cursor: pointer;
  font: inherit;
}

.watchlist-form__actions .watchlist-form__cancel {
  background: #64748b;
}
</style>
