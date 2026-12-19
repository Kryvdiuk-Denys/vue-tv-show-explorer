import { readonly, shallowRef } from 'vue';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

export interface ToastOptions {
  duration?: number;
}

const toastMessages = shallowRef<ToastMessage[]>([]);
const timers = new Map<number, ReturnType<typeof setTimeout>>();
let nextToastId = 1;

const dismiss = (id: number) => {
  const timer = timers.get(id);

  if (timer !== undefined) {
    clearTimeout(timer);
    timers.delete(id);
  }

  toastMessages.value = toastMessages.value.filter((toast) => toast.id !== id);
};

const show = (message: string, type: ToastType = 'info', options: ToastOptions = {}) => {
  const trimmedMessage = message.trim();

  if (!trimmedMessage) {
    throw new Error('Текст сповіщення не може бути порожнім.');
  }

  const duration = options.duration ?? 5000;

  if (!Number.isFinite(duration) || duration < 0) {
    throw new Error('Тривалість сповіщення має бути невід’ємним числом.');
  }

  const id = nextToastId++;
  toastMessages.value = [...toastMessages.value, { id, message: trimmedMessage, type }];

  if (duration > 0) {
    timers.set(
      id,
      setTimeout(() => dismiss(id), duration),
    );
  }

  return id;
}

const clear = () => {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }

  timers.clear();
  toastMessages.value = [];
}

export function useToast() {
  return {
    toasts: readonly(toastMessages),
    show,
    success: (message: string, options?: ToastOptions) => show(message, 'success', options),
    error: (message: string, options?: ToastOptions) => show(message, 'error', options),
    info: (message: string, options?: ToastOptions) => show(message, 'info', options),
    dismiss,
    clear,
  };
}
