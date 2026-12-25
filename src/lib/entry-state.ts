"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Small values kept on the browser's current history entry, so that going Back
 * to a page finds it the way it was left (which filter, how many cards, which
 * product). A fresh visit is a new entry and starts from the defaults.
 *
 * The entry's existing state is copied, so the router's own keys stay in place.
 */
export function readEntry<T>(key: string): T | null {
  const s: unknown = window.history.state;
  if (typeof s !== "object" || s === null || !(key in s)) return null;
  return (s as Record<string, unknown>)[key] as T;
}

export function writeEntry(key: string, value: unknown): void {
  try {
    window.history.replaceState({ ...(window.history.state as Record<string, unknown> | null), [key]: value }, "");
  } catch {
    // a value the browser can't store: the page just opens at its defaults
  }
}

/**
 * useState that survives Back. The saved value is applied just after the page
 * mounts (the HTML always renders the default), and `ok` guards against a
 * stale or foreign value.
 */
export function useEntryState<T>(key: string, initial: T, ok: (v: unknown) => boolean = () => true): [T, (next: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState(initial);
  const now = useRef(value);
  const okRef = useRef(ok);
  useEffect(() => {
    now.current = value;
    okRef.current = ok;
  });
  useEffect(() => {
    const saved = readEntry<T>(key);
    if (saved === null || !okRef.current(saved)) return;
    const t = window.setTimeout(() => setValue(saved), 0);
    return () => window.clearTimeout(t);
  }, [key]);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const v = typeof next === "function" ? (next as (prev: T) => T)(now.current) : next;
      now.current = v;
      setValue(v);
      writeEntry(key, v);
    },
    [key],
  );
  return [value, set];
}
