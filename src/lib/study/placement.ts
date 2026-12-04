export type PlacementLevel = "kana" | "n5" | "n4";
export type PlacementAnswer = number | null;

export const PLACEMENT_QUESTIONS = [
  { section: "kana", prompt: "Chữ あ được đọc như thế nào?", options: ["i", "a", "u", "e"], answer: 1 },
  { section: "kana", prompt: "Chữ シ được đọc như thế nào?", options: ["tsu", "so", "shi", "n"], answer: 2 },
  { section: "kana", prompt: "Chữ が được đọc như thế nào?", options: ["ka", "ga", "ha", "ba"], answer: 1 },
  { section: "kana", prompt: "Cách đọc nào đúng với きょう?", options: ["kiyou", "kyou", "koyu", "kyo-u-u"], answer: 1 },
  { section: "n5", prompt: "わたしは学生です。", instruction: "Chọn nghĩa đúng của câu.", options: ["Tôi là giáo viên.", "Tôi đi học hôm qua.", "Tôi là học sinh / sinh viên.", "Đây là trường học."], answer: 2 },
  { section: "n5", prompt: "学校（　）行きます。", instruction: "Chọn trợ từ chỉ hướng đến trường.", options: ["を", "へ", "で", "が"], answer: 1 },
  { section: "n5", prompt: "りんご（　）食べました。", instruction: "Điền trợ từ phù hợp.", options: ["に", "で", "と", "を"], answer: 3 },
  { section: "n5", prompt: "昨日は暑かったです。", instruction: "Chọn nghĩa đúng của câu.", options: ["Hôm qua trời nóng.", "Hôm nay trời nóng.", "Hôm qua trời không nóng.", "Ngày mai trời sẽ nóng."], answer: 0 },
  { section: "n4", prompt: "日本に行ったことがあります。", instruction: "Câu này nói về điều gì?", options: ["Dự định đến Nhật.", "Đã từng đến Nhật.", "Đang đến Nhật.", "Chưa bao giờ đến Nhật."], answer: 1 },
  { section: "n4", prompt: "雨が降ったら、出かけません。", instruction: "Chọn nghĩa đúng của câu.", options: ["Dù trời mưa vẫn ra ngoài.", "Vì đã ra ngoài nên bị mưa.", "Nếu trời mưa thì không ra ngoài.", "Sau khi mưa sẽ ra ngoài."], answer: 2 },
  { section: "n4", prompt: "ここで写真を撮ってもいいですか。", instruction: "Người nói đang muốn làm gì?", options: ["Xin phép chụp ảnh ở đây.", "Nhờ người khác chụp ảnh.", "Cấm chụp ảnh ở đây.", "Hỏi ảnh được chụp ở đâu."], answer: 0 },
  { section: "n4", prompt: "宿題をしてしまいました。", instruction: "Chọn nghĩa phù hợp trong ngữ cảnh đã hoàn thành công việc.", options: ["Sắp làm bài tập.", "Phải làm bài tập.", "Chưa làm bài tập.", "Đã làm xong bài tập."], answer: 3 },
] as const;

export const PLACEMENT_PATHS = {
  kana: { title: "Bắt đầu từ Kana", short: "Nền tảng Kana", href: "/hoc/k1", hint: "Làm quen Hiragana trước, rồi chuyển sang từ vựng và mẫu câu đơn giản." },
  n5: { title: "Củng cố nền tảng N5", short: "Lộ trình N5", href: "/hoc/u1", hint: "Bạn đã nhận diện khá tốt Kana. Tiếp theo là từ vựng và ngữ pháp N5." },
  n4: { title: "Sẵn sàng học N4", short: "Lộ trình N4", href: "/hoc/n4-u1", hint: "Nền tảng Kana và N5 của bạn khá vững. Bắt đầu củng cố các mẫu câu N4." },
} as const;

export function assessPlacement(answers: readonly PlacementAnswer[]) {
  if (answers.length !== PLACEMENT_QUESTIONS.length || answers.some((answer) => answer !== null && (!Number.isInteger(answer) || answer < 0 || answer > 3))) {
    throw new Error("Cần trả lời đủ 12 câu, có thể chọn Chưa biết.");
  }
  const scores = { kana: 0, n5: 0, n4: 0 };
  PLACEMENT_QUESTIONS.forEach((question, index) => {
    if (answers[index] === question.answer) scores[question.section]++;
  });
  // Foundation gates prevent a few guessed advanced answers from skipping Kana/N5.
  const level: PlacementLevel = scores.kana < 3 ? "kana" : scores.n5 < 3 ? "n5" : "n4";
  return { level, scores, total: scores.kana + scores.n5 + scores.n4 };
}
