import { createEffect, createSignal, onCleanup } from "solid-js";
import type { Accessor } from "solid-js";

export const createDelayedSignal = <T>(source: () => T, ms: number): Accessor<T> => {
  const initialValue = source();
  const [delayed, setDelayed] = createSignal(initialValue);
  let previousValue = initialValue;
  let timeout: ReturnType<typeof setTimeout> | undefined;

  onCleanup(() => {
    if (timeout !== undefined) {
      clearTimeout(timeout);
    }
  });
  createEffect(() => {
    const value = source();

    if (value === undefined) {
      if (timeout !== undefined) {
        clearTimeout(timeout);
        timeout = undefined;
      }
      previousValue = value;
      setDelayed(() => value);
      return;
    }

    const hasPendingChange = timeout !== undefined;
    if (timeout !== undefined) {
      clearTimeout(timeout);
    }
    if (hasPendingChange) {
      setDelayed(() => previousValue);
    }

    previousValue = value;
    timeout = setTimeout(() => {
      setDelayed(() => value);
      timeout = undefined;
    }, ms);
  });

  return delayed;
};
