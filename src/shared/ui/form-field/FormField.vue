<script setup lang="ts">
import { computed, useId } from 'vue';

const props = defineProps<{
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
}>();

defineSlots<{
  default(props: { id: string; labelledby: string; describedby: string | undefined; invalid: boolean }): unknown;
}>();

const uid = useId();
const id = computed(() => `${props.name}-${uid}`);
const labelId = computed(() => `${id.value}-label`);
const hintId = computed(() => `${id.value}-hint`);
const errorId = computed(() => `${id.value}-error`);

const describedby = computed(() => {
  const ids = [props.error ? errorId.value : null, props.hint ? hintId.value : null].filter(Boolean);

  return ids.length > 0 ? ids.join(' ') : undefined;
});
</script>

<template>
  <div
    class="form-field"
    :class="{ 'form-field--invalid': Boolean(error) }"
  >
    <label
      :id="labelId"
      class="form-field__label"
      :for="id"
    >
      {{ label }}
      <span
        v-if="required"
        class="form-field__required"
        aria-hidden="true"
      >*</span>
    </label>
    <slot
      :id="id"
      :labelledby="labelId"
      :describedby="describedby"
      :invalid="Boolean(error)"
    />
    <p
      v-if="hint"
      :id="hintId"
      class="form-field__hint"
    >
      {{ hint }}
    </p>
    <p
      v-if="error"
      :id="errorId"
      class="form-field__error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.form-field {
  display: grid;
  gap: 0.375rem;
  color: var(--color-text);
}

.form-field__label {
  font-weight: 600;
}

.form-field__required {
  margin-left: 0.125rem;
  color: var(--color-danger);
}

.form-field__hint,
.form-field__error {
  margin: 0;
  font-size: 0.875rem;
}

.form-field__hint {
  color: var(--color-muted);
}

.form-field__error {
  color: var(--color-danger);
}
</style>