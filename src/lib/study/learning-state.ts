import { z } from "zod";
import { assessPlacement, PLACEMENT_QUESTIONS } from "./placement";

const id = z.string().min(1).max(160).refine((value) => !["__proto__", "constructor", "prototype"].includes(value));
const timestamp = z.number().finite().nonnegative();
export const learningStateSchema = z.object({
  lastUnit: z.object({ id, title: z.string().max(300), visitedAt: z.iso.datetime() }).nullable(),
  completedUnits: z.array(id).max(5000),
  bookmarks: z.record(id, z.object({ saved: z.boolean(), updatedAt: timestamp })).refine((v) => Object.keys(v).length <= 10000),
  level: z.object({ value: z.enum(["kana", "n5", "n4"]), updatedAt: timestamp }).nullable(),
  placement: z.object({ version: z.literal(1), answers: z.array(z.number().int().min(0).max(3).nullable()).length(PLACEMENT_QUESTIONS.length), completedAt: timestamp }).nullable().default(null),
});
export type LearningState = z.infer<typeof learningStateSchema>;
export const emptyLearningState: LearningState = { lastUnit: null, completedUnits: [], bookmarks: {}, level: null, placement: null };

export function parseLearningState(value: unknown): LearningState {
  const parsed = learningStateSchema.safeParse(value);
  return parsed.success ? parsed.data : { ...emptyLearningState };
}

/** Completion only grows; retain removals so offline devices cannot resurrect bookmarks. */
export function mergeLearningState(a: LearningState, b: LearningState): LearningState {
  const placement = !a.placement || (b.placement && (b.placement.completedAt > a.placement.completedAt ||
    (b.placement.completedAt === a.placement.completedAt && JSON.stringify(b.placement.answers) > JSON.stringify(a.placement.answers)))) ? b.placement : a.placement;
  const bookmarks = { ...a.bookmarks };
  for (const [key, value] of Object.entries(b.bookmarks)) {
    if (!bookmarks[key] || value.updatedAt > bookmarks[key].updatedAt ||
      (value.updatedAt === bookmarks[key].updatedAt && !value.saved)) bookmarks[key] = value;
  }
  return {
    lastUnit: !a.lastUnit || (b.lastUnit && `${b.lastUnit.visitedAt}:${b.lastUnit.id}:${b.lastUnit.title}` > `${a.lastUnit.visitedAt}:${a.lastUnit.id}:${a.lastUnit.title}`) ? b.lastUnit : a.lastUnit,
    completedUnits: [...new Set([...a.completedUnits, ...b.completedUnits])].sort(),
    bookmarks: Object.fromEntries(Object.entries(bookmarks).sort(([a], [b]) => a.localeCompare(b))),
    level: placement ? { value: assessPlacement(placement.answers).level, updatedAt: placement.completedAt } :
      !a.level || (b.level && (b.level.updatedAt > a.level.updatedAt || (b.level.updatedAt === a.level.updatedAt && b.level.value > a.level.value))) ? b.level : a.level,
    placement,
  };
}
