export interface UnitProgressState {
  lastUnit: { id: string; title: string; visitedAt: string } | null;
  completedUnits: string[];
}

const STORAGE_KEY = "kotori-unit-progress";

export function readUnitProgress(): UnitProgressState {
  if (typeof window === "undefined") return { lastUnit: null, completedUnits: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lastUnit: null, completedUnits: [] };
    const parsed = JSON.parse(raw) as Partial<UnitProgressState>;
    return {
      lastUnit: parsed.lastUnit ?? null,
      completedUnits: Array.isArray(parsed.completedUnits) ? parsed.completedUnits : [],
    };
  } catch {
    return { lastUnit: null, completedUnits: [] };
  }
}

function writeUnitProgress(state: UnitProgressState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function markUnitVisited(id: string, title: string) {
  const curr = readUnitProgress();
  writeUnitProgress({
    ...curr,
    lastUnit: { id, title, visitedAt: new Date().toISOString() },
  });
}

export function markUnitCompleted(id: string) {
  const curr = readUnitProgress();
  if (curr.completedUnits.includes(id)) return;
  writeUnitProgress({
    ...curr,
    completedUnits: [...curr.completedUnits, id],
  });
}
