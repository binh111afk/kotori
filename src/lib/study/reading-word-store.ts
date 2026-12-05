"use client";

import { useSyncExternalStore } from "react";

const changes = new Map<string, Map<string, boolean>>();
const listeners = new Set<() => void>();
let version = 0;
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export function setReadingWordSaved(userId: string, jp: string, saved: boolean) {
  const account = changes.get(userId) ?? new Map<string, boolean>();
  account.set(jp, saved); changes.set(userId, account); version++;
  listeners.forEach((listener) => listener());
}
export function useReadingWordState(userId: string, initial: string[]) {
  useSyncExternalStore(subscribe, () => version, () => 0);
  const result = new Set(initial);
  for (const [jp, saved] of changes.get(userId) ?? []) { if (saved) result.add(jp); else result.delete(jp); }
  return result;
}
