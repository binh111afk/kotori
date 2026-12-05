import type { LearningState } from "./learning-state";

export interface LearningUnit { id: string; title: string; level: "kana" | "n5" | "n4"; grammar?: boolean }
export interface RecommendationSignals { weakCount: number; exam: { completedAt: string; href: string; title: string; reason: string } | null }
export function recommendNextLesson(state: LearningState, units: LearningUnit[], signals: RecommendationSignals) {
  if (signals.weakCount > 0) return { kind: "mistakes", title: `Luyện lại ${Math.min(10, signals.weakCount)} từ hay nhầm`, reason: `Có ${signals.weakCount} mục sai từ 2 lần và chưa trả lời đúng khi luyện lại. Củng cố chúng trước để bài mới dễ tiếp thu hơn.`, href: "/tu-hay-sai#luyen-tu-hay-sai", action: "Luyện từ hay sai" };
  const last = units.find((unit) => unit.id === state.lastUnit?.id);
  const completed = new Set(state.completedUnits);
  const exam = signals.exam;
  if (exam && (!state.lastUnit || Date.parse(state.lastUnit.visitedAt) <= Date.parse(exam.completedAt))) return { kind: "exam", title: exam.title, reason: exam.reason, href: exam.href, action: "Ôn phần cần cải thiện" };
  if (last && !completed.has(last.id)) return { kind: "resume", title: `Học tiếp: ${last.title}`, reason: "Bạn đã mở bài này nhưng chưa hoàn thành phần luyện. Tiếp tục từ đây để nối mạch bài học.", href: `/hoc/${last.id}${last.grammar ? "?tab=nguphap" : ""}`, action: "Tiếp tục bài đang học" };
  const rank = { kana: 0, n5: 1, n4: 2 };
  const inferred = units.filter((unit) => completed.has(unit.id)).reduce((highest, unit) => Math.max(highest, rank[unit.level]), 0);
  const level = Math.max(rank[state.level?.value ?? "kana"], inferred);
  const next = units.find((unit) => rank[unit.level] >= level && !completed.has(unit.id));
  if (!next) return { kind: "review", title: "Củng cố những gì đã học", reason: "Bạn đã hoàn thành các bài trong lộ trình hiện tại. Ôn các thẻ đến hạn để giữ kiến thức vững hơn.", href: "/on-tap", action: "Ôn thẻ đến hạn" };
  return { kind: "next", title: next.title, reason: state.level ? `Dựa trên điểm bắt đầu ${state.level.value === "kana" ? "Kana" : state.level.value.toUpperCase()} và tiến độ đã lưu, đây là bài bạn chưa hoàn thành.` : completed.size ? "Bài chưa hoàn thành tiếp theo trong lộ trình bạn đang học." : "Bắt đầu với nền tảng Kana. Bạn có thể làm kiểm tra đầu vào trong phần Lộ trình học để tìm điểm bắt đầu phù hợp hơn.", href: `/hoc/${next.id}${next.grammar ? "?tab=nguphap" : ""}`, action: "Học bài được gợi ý" };
}
