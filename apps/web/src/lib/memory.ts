import { useCallback, useRef, useState } from "react";

/** Session memory only: cleared on reload and never written to storage or the URL. */
const store = new Map<string, unknown>();

/** State that survives switching tabs in this session. */
export function useMemoryState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => (store.has(key) ? (store.get(key) as T) : initial));
  const latest = useRef(value);
  latest.current = value;
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(latest.current) : next;
      latest.current = resolved;
      store.set(key, resolved);
      setValue(resolved);
    },
    [key],
  );
  return [value, set] as const;
}
