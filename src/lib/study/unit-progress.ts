import { getLearningState, writeLearningState } from "./learning-store";
import type { LearningState } from "./learning-state";

export type UnitProgressState = Pick<LearningState, "lastUnit" | "completedUnits">;
export const readUnitProgress = getLearningState;

export function markUnitVisited(id: string, title: string) {
  const current = getLearningState();
  writeLearningState({ ...current, lastUnit: { id, title, visitedAt: new Date().toISOString() } });
}

export function markUnitCompleted(id: string) {
  const current = getLearningState();
  if (!current.completedUnits.includes(id)) {
    writeLearningState({ ...current, completedUnits: [...current.completedUnits, id] });
  }
}
