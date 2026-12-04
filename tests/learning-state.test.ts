import { describe, expect, it, vi, afterEach } from "vitest";
import { emptyLearningState, learningStateSchema, mergeLearningState, parseLearningState, type LearningState } from "@/lib/study/learning-state";

const state = (changes: Partial<LearningState>): LearningState => ({ ...emptyLearningState, ...changes });

describe("đồng bộ tiến độ giữa thiết bị", () => {
  it("giữ cả bài đã hoàn thành và bài vừa xem mới nhất", () => {
    const a = state({ completedUnits: ["k1"], lastUnit: { id: "k1", title: "Kana", visitedAt: "2026-12-01T00:00:00.000Z" } });
    const b = state({ completedUnits: ["u1", "k1"], lastUnit: { id: "u1", title: "N5", visitedAt: "2026-12-04T00:00:00.000Z" } });
    expect(mergeLearningState(a, b).completedUnits).toEqual(["k1", "u1"]);
    expect(mergeLearningState(a, b).lastUnit?.id).toBe("u1");
  });

  it("thiết bị offline không làm từ đã bỏ lưu xuất hiện lại", () => {
    const a = state({ bookmarks: { "v-u1-01": { saved: false, updatedAt: 200 } } });
    const b = state({ bookmarks: { "v-u1-01": { saved: true, updatedAt: 100 }, "k-k5-001": { saved: true, updatedAt: 300 } } });
    expect(mergeLearningState(a, b).bookmarks["v-u1-01"].saved).toBe(false);
    expect(mergeLearningState(a, b)).toEqual(mergeLearningState(b, a));
  });

  it("hội tụ kể cả khi hai thiết bị sửa cùng mili giây", () => {
    const a = state({ bookmarks: { a: { saved: true, updatedAt: 1 } }, level: { value: "n4", updatedAt: 1 }, lastUnit: { id: "k1", title: "A", visitedAt: "2026-12-04T00:00:00.000Z" } });
    const b = state({ bookmarks: { a: { saved: false, updatedAt: 1 } }, level: { value: "n5", updatedAt: 1 }, lastUnit: { id: "k2", title: "B", visitedAt: "2026-12-04T00:00:00.000Z" } });
    expect(mergeLearningState(a, b)).toEqual(mergeLearningState(b, a));
    expect(mergeLearningState(a, a)).toEqual(a);
  });

  it("từ chối dữ liệu sai và khóa prototype", () => {
    expect(parseLearningState({ completedUnits: 5 })).toEqual(emptyLearningState);
    const parsed = learningStateSchema.safeParse(state({ bookmarks: JSON.parse('{"__proto__":{"saved":true,"updatedAt":0}}') }));
    expect(parsed.success && Object.hasOwn(parsed.data.bookmarks, "__proto__")).toBe(false);
    expect(learningStateSchema.safeParse(state({ completedUnits: ["constructor"] })).success).toBe(false);
  });
});

describe("lưu cục bộ theo tài khoản", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  it("không đưa dữ liệu tài khoản A sang tài khoản B hoặc khách", async () => {
    const values = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) });
    const store = await import("@/lib/study/learning-store");
    store.setLearningUser("A");
    store.toggleBookmark("v-u1-01");
    store.setLearningUser("B");
    expect(store.getLearningState().bookmarks).toEqual({});
    store.setLearningUser(null);
    expect(store.getLearningState().bookmarks).toEqual({});
    store.setLearningUser("A");
    expect(store.getLearningState().bookmarks["v-u1-01"].saved).toBe(true);
  });
});
