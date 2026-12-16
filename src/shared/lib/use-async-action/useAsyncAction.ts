import { computed, ref, shallowRef } from 'vue';

export type AsyncActionStatus = 'idle' | 'pending' | 'success' | 'error';

function toError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value));
}

/**
 * Wraps an asynchronous operation with states idle | pending | success | error
 * and is able to retry the last call with the same arguments.
 *
 * If RUN is called multiple times in succession, the results of stale calls are ignored,
 * so rapid parameter changes do not overwrite fresh data with an old response.
 */
export function useAsyncAction<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>,
) {
  const status = ref<AsyncActionStatus>('idle');
  const error = ref<Error | null>(null);
  const data = shallowRef<Awaited<TResult> | null>(null);
  let lastArgs: TArgs | null = null;
  let currentRun = 0;

  const isPending = computed(() => status.value === 'pending');
  const isSuccess = computed(() => status.value === 'success');
  const isError = computed(() => status.value === 'error');
  const canRetry = computed(() => status.value === 'error' && lastArgs !== null);

  async function run(...args: TArgs): Promise<Awaited<TResult> | undefined> {
    const runId = ++currentRun;

    lastArgs = args;
    status.value = 'pending';
    error.value = null;

    try {
      const result = await action(...args);

      if (runId === currentRun) {
        data.value = result;
        status.value = 'success';
      }

      return result;
    } catch (caught) {
      if (runId === currentRun) {
        error.value = toError(caught);
        status.value = 'error';
      }

      return undefined;
    }
  }

  /** Retries the last call to run with the same arguments. */
  function retry(): Promise<Awaited<TResult> | undefined> {
    return lastArgs ? run(...lastArgs) : Promise.resolve(undefined);
  }

  /** Resets the state to idle and discards the results of any pending requests. */
  function reset(): void {
    currentRun += 1;
    status.value = 'idle';
    error.value = null;
    data.value = null;
  }

  return { status, error, data, isPending, isSuccess, isError, canRetry, run, retry, reset };
}
