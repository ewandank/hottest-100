import { createEffect, createSignal, onCleanup } from "solid-js";
import type { Accessor } from "solid-js";

export const createDelayedSignal = <T>(source: () => T, ms: number): Accessor<T> => {
  const [delayed, setDelayed] = createSignal(source());

  createEffect(() => {
    const value = source();
    if (value === undefined) {
      setDelayed(() => value);
      return;
    }

    const timeout = setTimeout(() => setDelayed(() => value), ms);
    onCleanup(() => clearTimeout(timeout));
  });

  return delayed;
};
