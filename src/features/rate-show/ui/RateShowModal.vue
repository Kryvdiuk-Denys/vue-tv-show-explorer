<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink } from 'vue-router';

import type { Rating } from '@/entities/rating';
import { UNSAVED_CHANGES_MESSAGE } from '@/shared/lib/use-unsaved-changes-guard';
import { Modal } from '@/shared/ui/modal';

import RateShowForm from './RateShowForm.vue';

const props = defineProps<{
  modelValue: boolean;
  showId: number | null;
  showTitle: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  saved: [rating: Rating];
  removed: [];
}>();

const isDirty = ref(false);

watch(
  () => props.modelValue,
  () => {
    isDirty.value = false;
  },
);

function requestClose(open: boolean): void {
  if (open || !isDirty.value || window.confirm(UNSAVED_CHANGES_MESSAGE)) {
    emit('update:modelValue', open);
  }
}

function onSaved(rating: Rating): void {
  isDirty.value = false;
  emit('update:modelValue', false);
  emit('saved', rating);
}

function onRemoved(): void {
  isDirty.value = false;
  emit('update:modelValue', false);
  emit('removed');
}
</script>

<template>
  <Modal
    :model-value="modelValue"
    @update:model-value="requestClose"
  >
    <template #title>
      Рецензія: {{ showTitle }}
    </template>
    <RateShowForm
      v-if="showId !== null"
      :key="showId"
      :show-id="showId"
      embedded
      @dirty-change="isDirty = $event"
      @saved="onSaved"
      @removed="onRemoved"
    />
    <template #footer>
      <RouterLink
        v-if="showId !== null"
        class="rate-modal__link"
        :to="{ name: 'show-details', params: { id: showId } }"
      >
        Сторінка серіалу →
      </RouterLink>
    </template>
  </Modal>
</template>

<style scoped>
.rate-modal__link {
  color: var(--color-primary);
}

.rate-modal__link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 0.25rem;
}
</style>
