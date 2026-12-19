<script setup lang="ts">
import { onMounted, onUnmounted, useId, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    ariaLabel?: string;
    closeOnBackdrop?: boolean;
  }>(),
  {
    closeOnBackdrop: true,
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  close: [];
}>();

const titleId = `modal-title-${useId()}`;
let previousBodyOverflow = '';
let bodyIsLocked = false;

function close() {
  emit('update:modelValue', false);
  emit('close');
}

function syncDialog(open: boolean) {
  if (typeof document === 'undefined') return;

  if (open && !bodyIsLocked) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeydown);
    bodyIsLocked = true;
  } else if (!open && bodyIsLocked) {
    document.body.style.overflow = previousBodyOverflow;
    document.removeEventListener('keydown', onKeydown);
    bodyIsLocked = false;
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.modelValue) {
    close();
  }
}

function onBackdropClick() {
  if (props.closeOnBackdrop) close();
}

watch(() => props.modelValue, syncDialog);

onMounted(() => syncDialog(props.modelValue));
onUnmounted(() => syncDialog(false));
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="modal-backdrop" @click.self="onBackdropClick">
        <section
          class="modal"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="$slots.title ? titleId : undefined"
          :aria-label="$slots.title ? undefined : (ariaLabel ?? 'Діалогове вікно')"
        >
          <header class="modal__header">
            <h2 v-if="$slots.title" :id="titleId" class="modal__title">
              <slot name="title" />
            </h2>
            <button class="modal__close" type="button" aria-label="Закрити" @click="close">
              ×
            </button>
          </header>

          <div class="modal__body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="modal__footer">
            <slot name="footer" />
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: grid;
  place-items: center;
  overflow-y: auto;
  padding: 1rem;
  background: rgb(15 23 42 / 65%);
}

.modal {
  width: min(100%, 34rem);
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 1.5rem 4rem rgb(0 0 0 / 25%);
}

.modal__header,
.modal__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
}

.modal__header {
  border-bottom: 1px solid var(--color-border);
}

.modal__title {
  margin: 0;
  font-size: 1.2rem;
}

.modal__close {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 1.5rem;
  line-height: 1;
}

.modal__body {
  padding: 1.25rem;
}

.modal__footer {
  justify-content: flex-end;
  border-top: 1px solid var(--color-border);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 160ms ease;
}

.modal-enter-active .modal,
.modal-leave-active .modal {
  transition: transform 160ms ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal,
.modal-leave-to .modal {
  transform: translateY(0.5rem);
}
</style>
