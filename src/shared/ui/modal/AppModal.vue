<script setup lang="ts">
import { onMounted, onUnmounted, useId, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    ariaLabel?: string;
    closeOnBackdrop?: boolean;
    appearance?: 'default' | 'preview';
    hideHeader?: boolean;
  }>(),
  {
    ariaLabel: 'Діалогове вікно',
    closeOnBackdrop: true,
    appearance: 'default',
    hideHeader: false,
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
      <div
        v-if="modelValue"
        class="modal-backdrop"
        :class="{ 'modal-backdrop--preview': appearance === 'preview' }"
        @click.self="onBackdropClick"
      >
        <section
          class="modal"
          :class="{ 'modal--preview': appearance === 'preview' }"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="!hideHeader && $slots.title ? titleId : undefined"
          :aria-label="hideHeader || !$slots.title ? ariaLabel : undefined"
        >
          <header
            v-if="!hideHeader"
            class="modal__header"
          >
            <h2
              v-if="$slots.title"
              :id="titleId"
              class="modal__title"
            >
              <slot name="title" />
            </h2>
            <button
              class="modal__close"
              type="button"
              aria-label="Закрити"
              @click="close"
            >
              ×
            </button>
          </header>
          <button
            v-else
            class="modal__close modal__close--floating"
            type="button"
            aria-label="Закрити"
            @click="close"
          >
            ×
          </button>

          <div class="modal__body">
            <slot />
          </div>

          <footer
            v-if="$slots.footer"
            class="modal__footer"
          >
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

.modal-backdrop--preview {
  background:
    radial-gradient(ellipse at 82% 18%, rgb(61 72 184 / 25%), transparent 34%),
    radial-gradient(ellipse at 18% 82%, rgb(112 52 132 / 22%), transparent 36%),
    rgb(8 10 18 / 88%);
  backdrop-filter: blur(7px);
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

.modal--preview {
  position: relative;
  width: min(100%, 59rem);
  border: 1px solid rgb(196 201 235 / 20%);
  border-radius: 1.55rem;
  background: linear-gradient(135deg, #282a40 0%, #1b1e2d 100%);
  color: #f5f6fb;
  box-shadow: 0 2rem 6rem rgb(0 0 0 / 48%);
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

.modal__close--floating {
  position: absolute;
  z-index: 1;
  top: 0.75rem;
  right: 0.85rem;
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 14%);
  border-radius: 50%;
  background: rgb(12 15 25 / 48%);
  color: #f5f6fb;
}

.modal__body {
  padding: 1.25rem;
}

.modal--preview .modal__body {
  padding: 2rem;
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

@media (max-width: 640px) {
  .modal--preview {
    border-radius: 1.1rem;
  }

  .modal--preview .modal__body {
    padding: 1.25rem;
  }
}
</style>
