import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { badges, evaluateBadges, type AchievementSnapshot } from "../src/lib/study/badges";
import { avatarUrl } from "../src/lib/avatar";

const empty: AchievementSnapshot = { metrics: { sessions: 0, streak: 0, xp: 0, reviews: 0, perfect: 0, correct: 0, games: 0 }, earned: [], newlyUnlocked: [] };
describe("achievements", () => {
  it("keeps the awarded streak after the current streak has reset", () => {
    const result = evaluateBadges({ ...empty, earned: ["streak-7"] });
    expect(result.find((b) => b.id === "streak-7")).toMatchObject({ earned: true, current: 7 });
    expect(result.find((b) => b.id === "streak-14")).toMatchObject({ earned: false, current: 0 });
  });
  it("uses recorded awards rather than awarding based on client metrics", () => {
    expect(evaluateBadges({ ...empty, metrics: { ...empty.metrics, xp: 99999 } }).every((b) => !b.earned)).toBe(true);
  });
  it("keeps UI targets and server thresholds in sync", () => {
    const migration = readFileSync("supabase/migrations/20261205000000_achievements_avatars.sql", "utf8");
    expect(new Set(badges.map((b) => b.id)).size).toBe(32);
    for (const badge of badges) expect(migration).toContain(`('${badge.id}', '${badge.metric}', ${badge.target})`);
  });
  it("rejects external avatar URLs and path traversal", () => {
    expect(avatarUrl("https://example.com/image.webp")).toBeNull();
    expect(avatarUrl("../someone/avatar.webp")).toBeNull();
    expect(avatarUrl(null)).toBeNull();
  });
});
