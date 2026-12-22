"use client";

import { useSyncExternalStore } from "react";

/** Which hidden frames this visitor has recovered. Lives in their browser only. */
const KEY = "ee-gh-found";
const EVENT = "ee-found";

function raw(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function readFound(): string[] {
  try {
    const v: unknown = JSON.parse(raw());
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function addFound(route: string) {
  const f = readFound();
  if (f.includes(route)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...f, route]));
  } catch {
    /* private browsing: it is simply not remembered */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(f: () => void) {
  window.addEventListener(EVENT, f);
  window.addEventListener("storage", f);
  return () => {
    window.removeEventListener(EVENT, f);
    window.removeEventListener("storage", f);
  };
}

export function useFound(): string[] {
  const s = useSyncExternalStore(subscribe, raw, () => "[]");
  try {
    return JSON.parse(s) as string[];
  } catch {
    return [];
  }
}
