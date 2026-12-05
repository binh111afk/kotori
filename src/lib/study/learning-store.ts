"use client";

import { useSyncExternalStore } from "react";
import { emptyLearningState, mergeLearningState, parseLearningState, type LearningState } from "./learning-state";
import { assessPlacement, type PlacementAnswer } from "./placement";

let state = emptyLearningState;
let userId: string | null = null;
let loaded = false;
const listeners = new Set<() => void>();
const storageKey = () => `kotori-learning:${userId ?? "guest"}`;
const emit = () => listeners.forEach((notify) => notify());

function readStored(): LearningState {
  try { return parseLearningState(JSON.parse(localStorage.getItem(storageKey()) ?? "null")); }
  catch { return { ...emptyLearningState }; }
}

export function setLearningUser(next: string | null) {
  if (loaded && next === userId) return;
  const guest = userId === null ? (loaded ? state : readStored()) : null;
  userId = next;
  state = readStored();
  if (next && guest) {
    state = mergeLearningState(state, guest);
    try {
      localStorage.setItem(storageKey(), JSON.stringify(state));
      localStorage.removeItem("kotori-learning:guest");
    } catch { /* Keep in-memory progress if storage is unavailable. */ }
  }
  loaded = true;
  // Import the old unscoped data once, into the first account on this browser.
  try {
    if (next && !localStorage.getItem("kotori-learning-migrated")) {
      const old = JSON.parse(localStorage.getItem("kotori-unit-progress") ?? "{}");
      const saved = JSON.parse(localStorage.getItem("kotori-bookmarks") ?? "[]");
      const legacy = parseLearningState({ ...emptyLearningState, ...old,
        bookmarks: Object.fromEntries((Array.isArray(saved) ? saved : []).filter((id): id is string => typeof id === "string").map((id) => [id, { saved: true, updatedAt: 0 }])) });
      state = mergeLearningState(state, legacy);
      localStorage.setItem(storageKey(), JSON.stringify(state));
      localStorage.setItem("kotori-learning-migrated", next);
    }
  } catch { /* Corrupt legacy data never blocks the account store. */ }
  emit();
}

export function getLearningState() {
  if (!loaded && typeof window !== "undefined") setLearningUser(null);
  return state;
}

export function writeLearningState(next: LearningState) {
  state = next;
  try { localStorage.setItem(storageKey(), JSON.stringify(state)); } catch { /* Remote sync still works when storage is full. */ }
  emit();
}

export function subscribeLearningState(notify: () => void) {
  listeners.add(notify);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey()) {
      state = mergeLearningState(state, readStored());
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(notify); window.removeEventListener("storage", onStorage); };
}

export function useLearningState() {
  return useSyncExternalStore(subscribeLearningState, getLearningState, () => emptyLearningState);
}

export function useLearningAccount() {
  return useSyncExternalStore(subscribeLearningState, () => userId, () => null);
}

export function toggleBookmark(id: string) {
  const current = getLearningState();
  const old = current.bookmarks[id];
  writeLearningState({ ...current, bookmarks: { ...current.bookmarks,
    [id]: { saved: !old?.saved, updatedAt: Math.max(Date.now(), (old?.updatedAt ?? 0) + 1) } } });
}

export function savePlacementResult(answers: PlacementAnswer[]) {
  const current = getLearningState();
  const completedAt = Math.max(Date.now(), (current.placement?.completedAt ?? 0) + 1);
  writeLearningState({ ...current, placement: { version: 1, answers, completedAt },
    level: { value: assessPlacement(answers).level, updatedAt: completedAt } });
}
