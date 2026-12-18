import { describe, expect, it, vi } from 'vitest';

import { useAsyncAction } from './useAsyncAction';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

describe('useAsyncAction', () => {
  it('starts idle', () => {
    const action = useAsyncAction(async () => 1);

    expect(action.status.value).toBe('idle');
    expect(action.data.value).toBeNull();
    expect(action.canRetry.value).toBe(false);
  });

  it('is pending while running and success afterwards', async () => {
    const pending = deferred<string>();
    const action = useAsyncAction((name: string) => pending.promise.then((value) => value + name));

    const promise = action.run('!');

    expect(action.isPending.value).toBe(true);

    pending.resolve('ok');

    expect(await promise).toBe('ok!');
    expect(action.isSuccess.value).toBe(true);
    expect(action.data.value).toBe('ok!');
  });

  it('stores the error instead of throwing', async () => {
    const action = useAsyncAction(async () => {
      throw new Error('boom');
    });

    expect(await action.run()).toBeUndefined();
    expect(action.isError.value).toBe(true);
    expect(action.error.value?.message).toBe('boom');
    expect(action.canRetry.value).toBe(true);
  });

  it('wraps non-error rejections', async () => {
    const action = useAsyncAction(() => Promise.reject('plain text'));

    await action.run();

    expect(action.error.value).toBeInstanceOf(Error);
    expect(action.error.value?.message).toBe('plain text');
  });

  it('retries with the same arguments and recovers from an error', async () => {
    const worker = vi.fn<(id: number) => Promise<string>>();
    worker.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('done');
    const action = useAsyncAction(worker);

    await action.run(42);
    expect(action.isError.value).toBe(true);

    await action.retry();

    expect(worker).toHaveBeenNthCalledWith(2, 42);
    expect(action.isSuccess.value).toBe(true);
    expect(action.error.value).toBeNull();
    expect(action.data.value).toBe('done');
  });

  it('does nothing on retry before the first run', async () => {
    const worker = vi.fn(async () => 1);
    const action = useAsyncAction(worker);

    expect(await action.retry()).toBeUndefined();
    expect(worker).not.toHaveBeenCalled();
  });

  it('ignores the result of a stale run', async () => {
    const first = deferred<string>();
    const second = deferred<string>();
    const action = useAsyncAction((request: Promise<string>) => request);

    const firstRun = action.run(first.promise);
    const secondRun = action.run(second.promise);

    second.resolve('fresh');
    await secondRun;
    first.resolve('stale');
    await firstRun;

    expect(action.data.value).toBe('fresh');
    expect(action.isSuccess.value).toBe(true);
  });

  it('ignores the error of a stale run', async () => {
    const first = deferred<string>();
    const action = useAsyncAction((request: Promise<string>) => request);

    const firstRun = action.run(first.promise);
    const secondRun = action.run(Promise.resolve('fresh'));

    await secondRun;
    first.reject(new Error('late failure'));
    await firstRun;

    expect(action.isError.value).toBe(false);
    expect(action.data.value).toBe('fresh');
  });

  it('reset returns to idle and drops pending results', async () => {
    const pending = deferred<string>();
    const action = useAsyncAction(() => pending.promise);

    const promise = action.run();
    action.reset();
    pending.resolve('late');
    await promise;

    expect(action.status.value).toBe('idle');
    expect(action.data.value).toBeNull();
  });
});
