import { describe, expect, it } from "vitest";
import { assessPlacement, PLACEMENT_QUESTIONS } from "@/lib/study/placement";
import { emptyLearningState, mergeLearningState, parseLearningState } from "@/lib/study/learning-state";

const correct = PLACEMENT_QUESTIONS.map((question) => question.answer);

describe("kiểm tra đầu vào", () => {
  it("không bỏ qua Kana vì đoán đúng vài câu nâng cao", () => {
    expect(assessPlacement([null, null, null, null, ...correct.slice(4)]).level).toBe("kana");
    expect(assessPlacement(Array(12).fill(null)).total).toBe(0);
  });
  it("gợi ý N5 khi đã biết Kana và N4 khi đã vững nền tảng N5", () => {
    expect(assessPlacement([...correct.slice(0, 4), ...Array(8).fill(null)]).level).toBe("n5");
    expect(assessPlacement([...correct.slice(0, 8), ...Array(4).fill(null)]).level).toBe("n4");
    expect(assessPlacement(correct).scores).toEqual({ kana: 4, n5: 4, n4: 4 });
  });
  it("từ chối bài thiếu câu hoặc đáp án không hợp lệ", () => {
    expect(() => assessPlacement(correct.slice(1))).toThrow();
    expect(() => assessPlacement([...correct.slice(0, 11), 4])).toThrow();
  });
  it("đọc dữ liệu cũ và đồng bộ bài làm lại thay kết quả cũ", () => {
    expect(parseLearningState({ ...emptyLearningState, placement: undefined }).placement).toBeNull();
    const old = { ...emptyLearningState, placement: { version: 1 as const, answers: correct, completedAt: 1 } };
    const retry = { ...emptyLearningState, placement: { version: 1 as const, answers: Array(12).fill(null), completedAt: 2 } };
    const merged = mergeLearningState(old, retry);
    expect(merged.level?.value).toBe("kana");
    expect(merged.placement?.completedAt).toBe(2);
    expect(mergeLearningState(retry, old)).toEqual(merged);
    expect(mergeLearningState(merged, merged)).toEqual(merged);
  });
});
