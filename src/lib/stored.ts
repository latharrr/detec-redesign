"use client";

import { useSyncExternalStore } from "react";

const EMPTY = "[]";

/** A list of strings kept in localStorage and shared by every component and tab. */
export function storedList(key: string) {
  const listeners = new Set<() => void>();
  let memory = EMPTY; // used when storage is blocked

  const raw = () => {
    try {
      return localStorage.getItem(key) ?? EMPTY;
    } catch {
      return memory;
    }
  };
  const parse = (text: string): string[] => {
    try {
      const list: unknown = JSON.parse(text);
      return Array.isArray(list) ? list.map(String) : [];
    } catch {
      return [];
    }
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    window.addEventListener("storage", l);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", l);
    };
  };
  return {
    use: () => parse(useSyncExternalStore(subscribe, raw, () => EMPTY)),
    read: () => parse(raw()),
    write: (list: string[]) => {
      memory = JSON.stringify(list);
      try {
        localStorage.setItem(key, memory);
      } catch {}
      listeners.forEach((l) => l());
    },
  };
}

export const wishlist = storedList("detec-wishlist");
export const recent = storedList("detec-recent");
