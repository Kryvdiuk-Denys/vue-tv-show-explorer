<script setup lang="ts">
import { useToast } from '../../lib/useToast';

const { toasts, dismiss } = useToast();
</script>

<template>
  <Teleport to="body">
    <section
      class="toast-host"
      aria-label="Сповіщення"
    >
      <TransitionGroup
        name="toast"
        tag="ol"
        class="toast-host__list"
      >
        <li
          v-for="toast in toasts"
          :key="toast.id"
          class="toast"
          :class="`toast--${toast.type}`"
          :role="toast.type === 'error' ? 'alert' : 'status'"
        >
          <p class="toast__message">
            {{ toast.message }}
          </p>
          <button
            class="toast__close"
            type="button"
            aria-label="Закрити сповіщення"
            @click="dismiss(toast.id)"
          >
            ×
          </button>
        </li>
      </TransitionGroup>
    </section>
  </Teleport>
</template>

<style scoped>
.toast-host {
  position: fixed;
  z-index: 1100;
  top: 1rem;
  right: 1rem;
  width: min(24rem, calc(100vw - 2rem));
  pointer-events: none;
}

.toast-host__list {
  display: grid;
  gap: 0.65rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 0.6rem;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 0.75rem 2rem rgb(15 23 42 / 16%);
  pointer-events: auto;
}

.toast--success {
  border-left: 0.3rem solid #15803d;
}

.toast--error {
  border-left: 0.3rem solid #b91c1c;
}

.toast--info {
  border-left: 0.3rem solid #1d4ed8;
}

.toast__message {
  margin: 0;
}

.toast__close {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  font-size: 1.2rem;
  line-height: 1;
}

.toast-enter-active,
.toast-leave-active,
.toast-move {
  transition:
    opacity 160ms ease,
    transform 160ms ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(0.5rem);
}

.toast-leave-active {
  position: absolute;
  right: 0;
  left: 0;
}
</style>
