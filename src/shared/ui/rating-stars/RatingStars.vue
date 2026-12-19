<script setup lang="ts">
import { computed, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: number;
    max?: number;
    label?: string;
    labelledby?: string;
    describedby?: string;
    invalid?: boolean;
    readonly?: boolean;
  }>(),
  {
    max: 10,
    label: 'Оцінка',
    labelledby: undefined,
    describedby: undefined,
    invalid: false,
    readonly: false,
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

const groupName = `rating-${useId()}`;

const values = computed(() => Array.from({ length: props.max }, (_, index) => index + 1));
const readonlyLabel = computed(() => `${props.label}: ${props.modelValue} з ${props.max}`);
</script>

<template>
  <span
    v-if="readonly"
    class="rating-stars rating-stars--readonly"
    role="img"
    :aria-label="readonlyLabel"
  >
    <span
      v-for="value in values"
      :key="value"
      class="rating-stars__star"
      :class="{ 'rating-stars__star--active': value <= modelValue }"
      aria-hidden="true"
    >★</span>
    <span
      class="rating-stars__value"
      aria-hidden="true"
    >{{ modelValue }}/{{ max }}</span>
  </span>
  <div
    v-else
    class="rating-stars"
    role="radiogroup"
    :aria-label="labelledby ? undefined : label"
    :aria-labelledby="labelledby"
    :aria-describedby="describedby"
    :aria-invalid="invalid || undefined"
  >
    <label
      v-for="value in values"
      :key="value"
      class="rating-stars__item"
    >
      <input
        class="rating-stars__input"
        type="radio"
        :name="groupName"
        :value="value"
        :checked="value === modelValue"
        @change="emit('update:modelValue', value)"
      >
      <span
        class="rating-stars__star"
        :class="{ 'rating-stars__star--active': value <= modelValue }"
        aria-hidden="true"
      >★</span>
      <span class="rating-stars__sr">{{ value }} з {{ max }}</span>
    </label>
    <span
      class="rating-stars__value"
      aria-hidden="true"
    >{{ modelValue > 0 ? `${modelValue}/${max}` : '—' }}</span>
  </div>
</template>

<style scoped>
.rating-stars {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.125rem;
  color: var(--color-text);
}

.rating-stars__item {
  position: relative;
  display: inline-flex;
  cursor: pointer;
}

.rating-stars__input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.rating-stars__star {
  color: var(--color-border);
  font-size: 1.5rem;
  line-height: 1;
}

.rating-stars__star--active {
  color: var(--color-primary);
}

.rating-stars__input:focus-visible + .rating-stars__star {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 0.25rem;
}

.rating-stars__item:hover .rating-stars__star {
  color: var(--color-primary);
  opacity: 0.85;
}

.rating-stars__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.rating-stars__value {
  margin-left: 0.5rem;
  color: var(--color-muted);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

.rating-stars--readonly .rating-stars__item,
.rating-stars--readonly .rating-stars__input {
  cursor: default;
}

.rating-stars--readonly .rating-stars__item:hover .rating-stars__star {
  opacity: 1;
}

.rating-stars--readonly .rating-stars__star {
  font-size: 1.125rem;
}
</style>