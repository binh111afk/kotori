import definitions from "@/content/achievements.json";

export interface StudyStats {
  xp: number;
  streak: number;
  totalSessions: number;
  totalQuestions: number;
  totalCorrect: number;
  reviewCardsDone: number;
  perfectSession: boolean;
  todayXp: number;
}
export type AchievementMetric = "sessions" | "streak" | "xp" | "reviews" | "perfect" | "correct" | "games";
export type AchievementFamily = "study" | "streak" | "xp" | "review" | "perfect" | "correct" | "game";
export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  metric: AchievementMetric;
  target: number;
  family: AchievementFamily;
}
export interface AchievementSnapshot {
  metrics: Record<AchievementMetric, number>;
  earned: string[];
  newlyUnlocked: string[];
}
export const badges = definitions as BadgeDef[];
export function evaluateBadges(snapshot: AchievementSnapshot) {
  const earned = new Set(snapshot.earned);
  return badges.map((badge) => ({
    ...badge,
    current: earned.has(badge.id) ? badge.target : Math.min(snapshot.metrics[badge.metric] ?? 0, badge.target),
    earned: earned.has(badge.id),
  }));
}
