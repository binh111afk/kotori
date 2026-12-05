# Kotori — Nhật ký & Bàn giao Phiên làm việc

## Phiên 1 (2026-12-04)

### 1. Mục tiêu & Phong cách thiết kế
- Thiết kế lại toàn bộ giao diện **Kotori** theo phong cách **Japanese Stationery / Washi Editorial** (ấm áp, tinh tế, bớt AI slop, giữ nét dễ thương của mascot Kotori).
- Bảng màu **Washi & Tsubaki-Sakura** cho cả Light (`#faf6f0`) và Dark (`#17131a`) mode, phối cặp font `Lora` (display) + `Be Vietnam Pro` (UI tiếng Việt) + `Zen Maru Gothic` (tiếng Nhật).
- Responsive 4 cấp màn hình: **Mobile (`390px`)**, **Tablet (`768px–1024px`)**, **Laptop 15" (`1280px–1536px`)**, và **Màn hình 30" (`3xl: 1920px+`, max-width `1640px`)**.

### 2. Những gì đã hoàn thành trong Phiên 1

#### A. Design System, Layout & Hiệu ứng chuyển động
- **`src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/button.tsx`:** Hệ thống token màu mới, `.kotori-container`, `.washi-paper`, `.washi-dots`, `.washi-grain`, `.washi-shimmer`, `.card-interactive`, `.animate-float-soft`, skip-link truy cập nhanh.
- **`src/components/layout/site-header.tsx`, `site-nav.tsx`, `site-footer.tsx`, `theme-toggle.tsx`:** Thanh điều hướng desktop/tablet có pill trượt bằng Framer Motion, thanh điều hướng nổi dưới đáy cho Mobile (`MobileBottomNav`), thanh loading progress mảnh trên đỉnh trang khi chuyển route.
- **`src/app/template.tsx`, `src/components/motion/page-transition.tsx`, `src/components/motion/primitives.tsx`:** Hiệu ứng chuyển trang mượt (`opacity` + `y`), `AnimatedSegmentedControl`, `AnimatedBar`, `AnimatedChartBars`.
- **`src/components/layout/loading-skeletons.tsx` & 12 file `loading.tsx`:** Skeleton shimmer khớp bố cục từng trang (`/`, `/hoc`, `/hoc/[unitId]`, `/on-tap`, `/choi`, `/kanji`, `/doc`, `/doc/[lesson]`, `/nghe`, `/nghe/[lesson]`, `/thong-ke`, `/tra-cuu`, `/chia-the`, `/thi-thu`).

#### B. Redesign các trang hiện có
- **Trang chủ (`src/app/page.tsx`, `src/components/landing/hero.tsx`, `hero-flashcard.tsx`):** Bố cục sổ tay bất đối xứng với bộ **flashcard 3D lật trực tiếp** ngay trong Hero, vòng học 4 bước đánh ấn triện Nhật (`一`, `二`, `三`, `四`), bảng số liệu và Bento Grid 12 cột.
- **Trang Học (`src/app/hoc/page.tsx`, `src/components/study/curriculum-browser.tsx`):** Cột trái sticky (thẻ Ôn tập hôm nay, `GoalRing`, `StreakFlame`, 6 lối tắt công cụ), cột phải là `CurriculumBrowser` với ô ký tự tiếng Nhật đặc trưng cho từng bài, bộ lọc `Tất cả / Kana / JLPT N5 / JLPT N4` và thẻ **"Học tiếp bài đang dở"**.
- **Các trang khác:** `/hoc/[unitId]`, `/on-tap`, `/choi`, `/kanji`, `/doc`, `/doc/[lesson]`, `/nghe`, `/nghe/[lesson]`, `/thong-ke`, `/ho-so`, `/dang-nhap`, `/dang-ky`, `/nguon`.

#### C. 5 tính năng học tiếng Nhật mới bổ sung
1. **Tra cứu từ điển nhanh (`/tra-cuu`):** `src/components/study/dictionary-search.tsx`, `src/app/tra-cuu/page.tsx` + nút kính lúp trên Header — tìm tiếng Việt không dấu/romaji/kana/kanji trong kho N5–N4, lưu danh sách **Đã lưu**, nghe phát âm.
2. **Luyện chia thể động từ (`/chia-the`):** `src/lib/study/conjugation.ts`, `src/components/study/conjugation-drill.tsx`, `src/app/chia-the/page.tsx`, `tests/conjugation.test.ts` — hỗ trợ nhóm 1 (Godan, gồm ngoại lệ `行く → 行って`), nhóm 2 (Ichidan), bất quy tắc (`する`, `来る`) qua 6 thể (`ます`, `て`, `ない`, `た`, khả năng, bị động).
3. **Thi thử JLPT N5 tính giờ (`/thi-thu`):** `src/components/study/mock-test.tsx`, `src/app/thi-thu/page.tsx` — 18 câu (Từ vựng & Kanji, Ngữ pháp, Đọc hiểu), đồng hồ 15 phút, bảng nhảy câu `1–18`, chấm điểm theo từng phần và xem lại đáp án chi tiết.
4. **Theo dõi tiến độ bài học:** `src/lib/study/unit-progress.ts` — lưu `lastUnit` và `completedUnits` vào `localStorage`, hiển thị thẻ "Học tiếp" và tick xanh `Đã học` trên `/hoc`.
5. **Bảng tập viết tay Canvas:** `src/components/study/stroke-canvas.tsx` — hỗ trợ chuột & cảm ứng (`PointerEvent`), bật/tắt chữ mẫu, hoàn tác nét và xóa, tích hợp trong tab `Tập viết` của modal Kana (`unit-study.tsx`) và Kanji (`kanji-library.tsx`).

#### D. Tối ưu tốc độ, Sửa lỗi & Hạ tầng
- **Tối ưu chuyển trang:** Chuyển `src/proxy.ts` và `getAuthUser()` (`src/lib/supabase/server.ts`) sang `supabase.auth.getClaims()` cục bộ (bỏ ~900ms gọi mạng dư thừa); gộp đếm `dueCards` vào `loadStats()` (`src/lib/study/stats-loader.ts`); cache nội dung công khai qua `unstable_cache` trong `src/lib/study/cached-content.ts`.
- **Sửa lỗi đã kiểm tra trên trình duyệt:**
  - Tách `buildDict` sang `src/lib/study/reading-dict.ts` và thay `ExerciseRunner` trong `/doc/[lesson]` bằng `ListeningExercises` để sửa lỗi RSC crash.
  - Bỏ `filter` khỏi `PageTransition` và tạo `ModalPortal` (`src/components/ui/modal-portal.tsx`) đưa modal Kana/Kanji ra `document.body` (`z-[60]`) để lớp nền mờ phủ kín toàn màn hình.
  - Sửa thanh cuộn ngang trên `AnimatedSegmentedControl`, tràn ngang header mobile `390px`, nút xóa `X` kép trên `/tra-cuu`, và hydration mismatch ở `SpeakButton` & `/chia-the`.
- **Nâng cấp & Supabase:** Nâng cấp `next` và `eslint-config-next` lên **`16.5.0`** (vá lỗ hổng bảo mật). Khôi phục dự án Supabase `kotori` (`cdvhrjmyfomunucqtbdf`) từ `INACTIVE` về `ACTIVE_HEALTHY`.

### 3. Trạng thái kiểm thử cuối Phiên 1
- `npm test`: **32/32 tests passed** (`srs.test.ts`, `answer-checker.test.ts`, `progress.test.ts`, `conjugation.test.ts`).
- `npx tsc --noEmit`: **0 lỗi**.
- `npm run build` (`Next.js 16.5.0`): **Biên dịch & tạo đủ 58/58 route thành công**.

### 4. Việc còn tồn đọng / Gợi ý cho Phiên 2
1. **Dọn các lỗi ESLint có sẵn từ trước** trong `bubble-game.tsx`, `speak-button.tsx`, `theme-toggle.tsx`, `kanji-library.tsx`, `sm2.ts`, `streak.ts` để `npm run lint` đạt 0 error.
2. **Đồng bộ tiến độ bài học & từ đã lưu lên Supabase:** Hiện `kotori-unit-progress` và `kotori-bookmarks` đang lưu ở `localStorage`; nên đồng bộ thêm vào `profiles.settings` để không mất khi đổi thiết bị.
3. **Âm thanh ổn định mọi thiết bị & Luyện nói (Shadowing):** Bổ sung audio/TTS dự phòng cho máy chưa cài gói giọng `ja-JP` và tính năng thu âm so sánh.
4. **Onboarding trình độ & Sổ "Từ hay sai":** Hỏi trình độ khi mới đăng ký (chưa biết Kana / N5 / N4) và thêm màn xem lại danh sách từ hay trả lời sai nhiều lần.
5. **Kiểm tra trực quan các trang cần đăng nhập:** Test E2E/trình duyệt có phiên đăng nhập cho `/hoc`, `/hoc/[unitId]`, `/kanji`, `/thong-ke`, `/doc/[lesson]`, `/nghe/[lesson]` ở cả desktop và mobile.

## Phiên 2 (2026-12-04)

### Tính năng đã hoàn thành
- Dọn ESLint: 0 lỗi và 0 cảnh báo. Sửa lỗi state/ref, cập nhật subscription cho theme/giọng đọc, reset canvas khi đổi chữ. Sửa game bong bóng bị kẹt vòng và việc hiển thị/chấm token sắp xếp câu sai chỉ số.
- Đồng bộ tiến độ, từ đã lưu và trình độ vào `profiles.settings.learning`, không đổi schema. Dùng tài khoản từ phiên xác thực, chặn đồng bộ nhầm tài khoản khi chuyển phiên, compare-and-swap để giữ các setting khác và xử lý ghi đồng thời. Mỗi tài khoản có vùng lưu cục bộ riêng; nhập dữ liệu localStorage cũ một lần; giữ dấu bỏ lưu để thiết bị offline không làm từ xuất hiện lại. Tự thử đồng bộ khi có mạng hoặc quay lại cửa sổ.
- Thêm chọn trình độ ở đăng ký và khối Điểm bắt đầu trên `/hoc`, có gợi ý bài Kana/N5/N4.
- Thêm `/tu-hay-sai`: từ, Kana, Kanji sai từ 2 lần; tối đa 100 mục xếp theo số lần sai. Ghi lỗi bài luyện/game có tăng `lapses`, chống ghi đè đồng thời; sửa phân loại Kanji và thêm item_ref cho bài Kana.
- Thêm 4.737 MP3 tiếng Nhật dự phòng + manifest trong `public/audio/`, gồm các thể chia động từ; chỉ tải đoạn đang nghe. `scripts/generate-audio.py` tái sử dụng file đã tạo, cần Python edge-tts + Node để bổ sung khi nội dung đổi. Ứng dụng không cần dịch vụ TTS lúc chạy. Hiện lỗi phát âm trên UI thay vì nuốt lỗi.
- Thêm shadowing trong bài nghe: chọn câu, nghe mẫu, thu tối đa 60 giây, dừng/nghe lại/thu lại; dọn stream và object URL khi đổi câu hoặc rời trang. Bản thu chỉ trong trình duyệt, chưa chấm phát âm tự động.
- Sửa khởi tạo Supabase server: gọi `await io()` trước khi tạo client theo tài liệu Next 16.5 để tránh `Date.now()` trong runtime prerender khi partial prefetch.

### Kiểm thử tính năng
- `npm run lint`: 0 lỗi, 0 cảnh báo.
- `npm test`: 37/37 qua, thêm kiểm tra hợp nhất dữ liệu và tách tài khoản.
- `npm run build`: TypeScript qua, tạo 59/59 route.
- `tests/e2e/learning.spec.ts`: 3/3 qua trên bản production; kiểm tra đồng bộ giữa hai phiên đăng nhập, bỏ lưu, hai lượt luyện Kana và tiến độ hoàn thành, audio không có giọng Nhật, thu/nghe lại bằng micro giả lập.
- Chưa chạy lại toàn bộ các E2E cũ; số 3/3 chỉ là bộ kiểm thử tính năng mới.

### Kiểm tra giao diện theo yêu cầu tiếp theo
Đã hoàn tất phần tính năng trước rồi mới audit giao diện, đúng thứ tự người dùng yêu cầu.
- Chromium: 32 route × 10 bề rộng × sáng/tối = 640 lượt đo, cộng quét các bề rộng trung gian và 72 trạng thái tương tác. Các khổ: 375, 390, 768, 820, 1024, 1280, 1440, 1536, 1920, 2560px. Có phiên đăng nhập; modal còn được thử ở 375×667.
- Có 6 nhóm lỗi được xác nhận, CHƯA sửa mã nguồn trong lượt audit:
  1. Header đã đăng nhập tràn ở 768–836px (ngưỡng tràn >1px); tại 768px scrollWidth=838. Gốc: DesktopNav hiện từ md trong site-nav.tsx. Đề xuất đổi ngưỡng/nav tablet.
  2. Trang chủ bật reduced motion: cả 4 StaggerItem vẫn opacity:0 sau cuộn/chờ. Chế độ bình thường hiển thị đủ. Gốc: bỏ variants khi useReducedMotion trở thành true, không reset style ẩn từ SSR.
  3. `/choi/nghe-chon`: chữ Chậm rộng 82px trong nút 56px do class phóng to áp cho mọi button con của SpeakButton.
  4. `/hoc/u1`: hydration mismatch do nút nghe lồng trong nút Flashcard. Dev console xác nhận button không được lồng trong button.
  5. 7 game có hydration mismatch do xáo trộn khi render: nối từ, lật thẻ, gõ nhanh, quiz tốc độ, nghe chọn, xếp câu, trí nhớ chuỗi. Cần cùng snapshot ban đầu hoặc chỉ xáo sau lúc bắt đầu.
  6. Ô đếm trong tab đang chọn tương phản khoảng 3,80:1 sáng và 4,19:1 tối. Nhãn tab bên cạnh đủ tương phản; chỉ ô đếm cần xử lý lớp nền phủ 20%.
- Chưa thấy tràn ngang trang khác ngoài header trong các lượt đã đo; modal Kana/Kanji vừa khung. Chưa kiểm trên thiết bị iOS/Android thật.
- Báo cáo + 128 ảnh trang, ảnh trước/đề xuất CSS tạm và dữ liệu đo: `C:/Users/Lenovo/.codex/visualizations/2026/12/04/01a240e0-e26e-7c50-b6b2-8d9865b63228/kotori-layout-audit/index.html`.
- Server báo cáo: `http://127.0.0.1:3111/`. Bản production được kiểm ở port 3100; dev có sẵn ở 3000.
- Ảnh đề xuất chỉ chèn CSS tạm trong trình duyệt, chưa ghi vào source; không coi 6 lỗi audit là đã sửa.

## Phiên 3 (2026-12-04) — Kiểm tra đầu vào & dropdown riêng
- Theo phản hồi người dùng: bỏ chọn trình độ bằng tay ở khối Điểm bắt đầu và ở form đăng ký. Khối `/hoc` đổi thành thẻ gọn theo brand Washi với CTA Kiểm tra đầu vào.
- Thêm `src/lib/study/placement.ts` và `src/components/study/placement-test.tsx`: 12 câu gồm 4 Kana, 4 nền tảng N5, 4 N4; chọn đáp án hoặc Chưa biết, quay lại sửa, xem điểm từng phần và bài học nên bắt đầu. Kiểm tra nền tảng trước khi gợi ý học N5/N4. Là gợi ý chọn bài, không chứng nhận JLPT.
- Lưu `placement: { version: 1, answers, completedAt }` vào learning state và Supabase settings đang có. Dữ liệu cũ thiếu placement mặc định null, không mất tiến độ/bookmark. Kết quả làm lại mới hơn thắng khi đồng bộ, level được tính lại từ đáp án. Không còn dùng metadata trình độ do người dùng tự chọn ở đăng ký.
- Thêm `src/components/ui/dropdown.tsx`: component dùng chung, combobox/listbox, portal, menu tự chọn hướng mở, bám vị trí khi cuộn/resize, hỗ trợ Arrow/Home/End/Enter/Escape/Tab, click ngoài và trạng thái disabled. Đã dùng cho chọn câu shadowing; không còn select gốc trong src.
- Modal kiểm tra hỗ trợ Escape, giữ focus và trả focus khi đóng, khóa cuộn nền, vừa viewport thấp. Giữ màu/font Washi và dark mode hiện có.
- Kiểm thử: lint sạch; 41/41 unit test; build 59/59 route với TypeScript qua; 4/4 E2E trên bản production (gồm bài đầu vào, đồng bộ sang phiên thứ hai, keyboard dropdown, audio và thu âm).
- Kiểm tra hình và đo 20 trường hợp modal/dropdown ở 375×667, 390×844, 768×1024, 1024×768, 1440×900, sáng/tối: tất cả trong viewport. Sửa menu tự đóng do cuộn trang bằng việc chỉ cuộn danh sách option và cập nhật vị trí menu khi trang cuộn.
- Ảnh hiện trạng mới: `C:/Users/Lenovo/.codex/visualizations/2026/12/04/01a240e0-e26e-7c50-b6b2-8d9865b63228/kotori-placement-update/` (card, quiz, dropdown, kết quả, checks.json).
- Sáu nhóm lỗi audit từ phiên trước ngoài phạm vi sửa component này vẫn chưa được xử lý.

## Điều chỉnh vị trí kiểm tra đầu vào (2026-12-04)
- Theo phản hồi người dùng, bỏ box kiểm tra đầu vào khỏi đầu sidebar. Sidebar trở lại ưu tiên ôn tập và mục tiêu hằng ngày.
- Đưa `LearningLevel` vào đầu `CurriculumBrowser`, ngay dưới tiêu đề/mô tả Lộ trình học và trước bộ lọc bài. Hiển thị như một dải gợi ý ngang, nút viền nhẹ; không còn khối quảng bá lớn.
- Khi chưa kiểm tra: lời nhắc 12 câu / khoảng 3 phút + Kiểm tra đầu vào. Khi đã kiểm tra: gợi ý lộ trình, Học từ đây và Làm lại bài kiểm tra, không lặp chi tiết điểm trong dải.
- Tách Sổ từ hay sai ra thành link riêng cạnh bộ lọc lộ trình.
- Đã kiểm tra 12 trường hợp ở 375, 390, 768, 1024, 1440, 1920px, cả sáng/tối: dải không tràn nội dung; mở/đóng bài kiểm tra vẫn hoạt động. Lint, TypeScript và build 59 route qua; E2E luồng kiểm tra/đồng bộ có thêm xác nhận CTA không nằm trong aside.
- Ảnh vị trí mới: `C:/Users/Lenovo/.codex/visualizations/2026/12/04/01a240e0-e26e-7c50-b6b2-8d9865b63228/kotori-placement-position/`.

### Làm nổi bật Sổ từ hay sai (2026-12-04)
- Theo phản hồi tiếp theo: đổi link chữ nhỏ/màu muted cạnh bộ lọc thành nút capsule nền primary-soft, viền nhạt, chữ primary-text 14px, icon Notebook 18px và mũi tên. Vùng bấm tối thiểu 44px; giữ vị trí hiện tại và link Next.js.
- Đã kiểm tra ESLint file thay đổi, hình 390/1440px sáng/tối và điều hướng tới sổ từ.

### Favicon tab trình duyệt (2026-12-04)
- Tìm thấy `src/app/favicon.ico` vẫn là biểu tượng N mặc định Next.js, đồng thời layout khai báo thêm PNG Kotori dẫn tới hai link icon.
- Thay ICO bằng mascot Kotori từ asset sẵn có, gồm 16/32/48/64px; bỏ khai báo icons trùng trong metadata để dùng file convention Next.
- Đã xác nhận HTML chỉ còn một favicon URL với hash mới; GET trả 200 image/x-icon và bytes đúng file Kotori. ESLint layout qua.

## Tối ưu chuyển tab/trang (2026-12-05)
- Đo trên production đang chạy commit `9528af1`: nội dung Chơi khoảng 0,9 giây, Kanji 2 giây, Thống kê 2,4 giây trong lượt đo; URL đổi sớm hơn nhưng nội dung động còn chờ server. Đây là số đo một phiên Chromium, không phải trung bình người dùng.
- Vercel deployment `dpl_91Q6zwh8oeJ1hQwFEY8fPtiG5TfP` chạy `iad1` (Mỹ), Supabase `cdvhrjmyfomunucqtbdf` ở `ap-southeast-1` (Singapore). Thêm `vercel.json` với `regions: ["sin1"]` để đưa Functions gần database ở lần deploy tiếp theo. CHƯA deploy/push thay đổi này; chưa có số đo production sau đổi vùng.
- Bỏ AnimatePresence `mode="wait"` ở tab lộ trình, Học/Ngữ pháp/Luyện và Thư viện/Luyện Kanji; thay nội dung ngay rồi fade 120ms từ opacity 0.4. Giữ animation câu hỏi, flashcard và modal riêng.
- PageTransition rút từ fade + trượt 280ms thành fade 120ms; pendingHref của nav cập nhật ngoài startTransition để phản hồi bấm sớm.
- Đưa truy vấn đếm buổi học vào Promise.all cùng các truy vấn thống kê khác, bỏ một lượt chờ mạng nối tiếp. Không thay đổi xác thực, RLS hay cache dữ liệu cá nhân.
- So sánh cùng bản production local: tab N5 404ms → 167ms; lần quay lại Thống kê 887ms → 410ms trong lượt đo. Các lượt khác biến thiên theo mạng; không suy rộng thành mức tăng tốc chung.
- Kiểm tra: ESLint sạch; 41/41 unit test; production build qua; browser ở 390×844 và 1440×844 thử đổi bộ lọc, Học/Luyện Kana, Thư viện/Luyện Kanji và chuyển nhanh các trang: qua, không có pageerror.
- Số đo không chứa cookie nằm trong thư mục `kotori-navigation-performance` cạnh các báo cáo giao diện trước đó. Sáu lỗi audit cũ ngoài phạm vi này vẫn chưa sửa.

## Nới khung đang chơi game (2026-12-05)
- Người dùng làm rõ: khung trong từng game hẹp trên laptop/PC; sảnh chọn game `/choi` đã ổn, không sửa sảnh.
- Thêm `.kotori-game-container` dùng chung cho cả 8 game, link về sảnh và skeleton: rộng tối đa 1024px thay vì 512px, padding 16px mobile / 32px từ 640px. Phần nội dung thực ở desktop rộng 960px, mobile vẫn theo viewport.
- Lật thẻ: desktop từ 1024px dùng 8 cột × 2 hàng để không kéo thẻ cao quá mức khi nới khung. Trí nhớ chuỗi dùng 6 cột trên desktop; game Gõ nhanh tăng chiều cao sân theo viewport với clamp.
- ESLint phần game qua; đo 8 game × 6 bề rộng (390, 768, 1024, 1366, 1440, 1920px), 48 trường hợp: khung/link thẳng hàng, không tràn ngang trong main. Đã xem ảnh Nối từ/Lật thẻ ở 1440px. Dev server port 3000 đang chạy, chưa push.

## Thành tích, ảnh đại diện và chân trang (2026-12-05)
- Theo yêu cầu mới: 32 huy hiệu trong `src/content/achievements.json`, gồm buổi học, streak, XP tích lũy, ôn SRS, buổi hoàn hảo, câu đúng và game. Giữ ID huy hiệu cũ trừ mục tiêu XP/ngày đã bỏ. Ưu tiên huy hiệu đã đạt rồi các mốc gần đạt.
- `AchievementGallery`: chỉ hiện 2 hàng (2/4/6/8 thẻ tùy breakpoint); Xem thêm/Thu gọn mở đủ 32 thẻ. Animate chiều cao 380ms, đo bằng ResizeObserver, chụp chiều cao ban đầu cả khi bấm ngay sau hydration; tôn trọng reduced motion.
- Thêm bảng `user_achievements`, RLS chỉ đọc của chính mình; client không được ghi huy hiệu. `sync_achievements()` tính từ toàn bộ lịch sử học và profile server, lưu huy hiệu một lần nên streak đứt vẫn giữ thành tích.
- `record_study_with_achievements()` giữ cùng transaction: ghi nhận huy hiệu lịch sử trước, gọi RPC ghi buổi học cũ, tính huy hiệu mới sau. Một round trip mạng; khóa profile để các lượt đồng thời không báo trùng. Dùng wrapper client `record-event.ts` chung cho bài luyện, SRS và 8 game; thông báo góc màn hình xếp hàng, tự ẩn sau 6,5 giây, có đóng và link bộ sưu tập. Không phát lại huy hiệu cũ khi tải trang.
- Bỏ UI mục tiêu XP/ngày ở hồ sơ, sidebar Học, Thống kê và minh họa trang chủ; xóa GoalSetting/GoalRing và action đổi mục tiêu. Giữ cột/RPC legacy trong DB để tương thích, không xóa dữ liệu. XP tích lũy/cấp độ vẫn có.
- Ảnh đại diện: `avatar_path` trên profiles và bucket `avatars` công khai cho mục đích hiển thị avatar. Policy chỉ cho ghi/xóa thư mục UID của chính mình; chỉ cho phép WebP, tối đa 2MB lưu trữ. UI nhận JPG/PNG/WebP tối đa 10MB, cắt vuông giữa ảnh và nén WebP 512px; action kiểm tra loại, kích thước, magic bytes, xác thực người dùng. Lưu đường dẫn mới, dọn ảnh cũ/ảnh tải lỗi, hỗ trợ xóa về mặc định. Header/hồ sơ đồng bộ bằng revalidatePath.
- Hai migration `20261205000000_achievements_avatars.sql` và `20261205000100_avatar_permission.sql` đã áp dụng trên Supabase và thêm vào `public.schema_migrations` cho script migrate hiện có. UPDATE avatar_path được cấp riêng; không mở quyền ghi XP hay thành tích. Bản online cũ vẫn tương thích; chưa push frontend.
- Chân trang mới theo brand Kotori: lời nhắn tiếng Nhật, CTA tiếp tục học, 3 nhóm link học/luyện/góc cá nhân, giữ attribution và trang giấy phép. Giữ sảnh chọn game.
- Kiểm thử: lint sạch; 45/45 unit test; build TypeScript + 59 route qua. E2E `achievements-profile.spec.ts` qua trên production local: tải/lưu/tải lại/xóa ảnh, chặn tải vào UID khác và chặn tự ghi huy hiệu, hoàn thành thật 10 câu Kana để nhận first-steps + perfect, thông báo thật, gọi lại không phát huy hiệu mới; 4 breakpoint xác nhận đúng 2 hàng và mở 32 thẻ; footer vừa main.
- Kiểm tra bổ sung sáng/tối 390/768/1024/1440px: main/footer vừa khung, hồ sơ 390/1440px; có đo các frame chiều cao mở rộng trên mobile; reduced motion mở ngay và thông báo vừa 390×844. Chưa kiểm iOS/Android thật.
- Ảnh minh họa tài khoản kiểm thử, không chứa token: thư mục `kotori-achievements-profile` cạnh các báo cáo trước. Dev server http://localhost:3000 đang chạy. Chưa push/deploy các thay đổi code trong phiên này.

## Hồ sơ gọn một thẻ (2026-12-05)
- Người dùng phản hồi hồ sơ nhiều box, dư và rối. Đổi sang một thẻ giữa trang, rộng tối đa 576px: avatar/tên/email và các nút đổi/xóa ảnh ở đầu; form tên ở giữa; XP, streak và link thành tích chỉ một dòng cuối. Bỏ sidebar, avatar lặp và các box thống kê riêng.
- AvatarEditor dùng nút đổi ảnh phụ, nút xóa dạng chữ, nhãn trợ năng giữ nguyên. Desktop đặt input tên và Lưu tên cùng hàng; mobile xếp dọc. Giữ brand Washi và dark mode.
- Action lưu tên thêm revalidatePath layout để tên trên thẻ và chữ cái header cập nhật ngay sau lưu.
- Kiểm tra 10 trường hợp 375/390/768/1366/1920px sáng/tối: một thẻ, main không tràn. Browser tài khoản thử: đổi tên → identity/header cập nhật, tải ảnh, xóa ảnh và khung 375px đều qua; đã khôi phục tên/ảnh fixture. ESLint 4 file và TypeScript qua. Chưa chạy lại build/full E2E vì chỉ đổi bố cục nhỏ và đã kiểm luồng bị tác động.
- Ảnh hiện trạng `.mimosa/profile-compact/` trong repo (ignored). Dev server port 3000 vẫn chạy, chưa push.

### Thu gọn chân trang theo phản hồi tiếp theo
- Bỏ toàn bộ dải đầu footer gồm khẩu hiệu “Một chút hôm nay. Vững vàng ngày mai.”, icon sách và nút “Tiếp tục học”; bỏ cả đường phân cách của dải và import icon không còn dùng. Giữ phần thương hiệu, nhóm link và attribution bên dưới.

## Bốn công cụ học cá nhân (2026-12-05)
- Người dùng đồng ý triển khai cả bốn phần và yêu cầu dễ tìm, dễ thấy, dễ dùng; đã yêu cầu hoàn tất rồi push main.
- `/hoc`: thẻ gợi ý bước tiếp theo ở đầu trang, ưu tiên từ hay sai chưa luyện, phần yếu của lượt thi gần nhất, bài đang học và bài kế tiếp theo tiến độ/kiểm tra đầu vào. Có lý do và CTA cụ thể; so sánh thời gian theo timestamp, tách dữ liệu giữa tài khoản.
- `/tu-hay-sai`: luyện riêng tối đa 10 câu từ các mục sai lặp lại (Kana, từ vựng, Kanji và từ bài đọc), phản hồi ngay, liên kết bài gốc, lưu kết quả luyện bằng action kiểm tra quyền sở hữu. Không thay đổi lịch SRS; đáp án sai mới đặt lại cờ cần luyện.
- `/thi-thu`: đề N5 18 câu, bộ 209 câu canonical; chấm và lưu phía server, idempotent theo attempt UUID, lịch sử có phân trang 20 lượt, so sánh tiến bộ, phân tích từng phần, đáp án/giải thích và CTA ôn phần yếu. Lỗi mạng giữ đáp án để thử lại; kiểm tra owner khi đổi tài khoản.
- `/doc/[lesson]`: bấm từ hoàn chỉnh (kể cả từ bị chia bởi furigana) để xem nghĩa và lưu cùng câu ngữ cảnh. `/tu-da-luu` hiển thị từ, nguồn bài, phát âm, bỏ lưu và nút ôn riêng `/on-tap?nguon=tu-da-luu`. Lưu trùng giữ lịch cũ; bỏ lưu xóa cả thẻ tương ứng. Store theo owner đồng bộ các đoạn và trang được React Activity giữ lại.
- Ôn tập: hỗ trợ reading_word, hiển thị lỗi API và giữ nguyên câu để thử lại; không tính thành công khi lưu thất bại. Các lối vào đặt ở thanh công cụ lộ trình, trang ôn tập, bài đọc và footer.
- Hai migration `20261205020000_learning_tools.sql`, `20261205020100_mock_catalog.sql` đã áp dụng và ghi vào `public.schema_migrations`. RLS giới hạn dữ liệu cá nhân; catalog chỉ server ghi. Nếu đổi nội dung canonical, tạo migration seed MỚI để triển khai key chấm tương ứng, không chỉ sửa migration đã chạy. Script `generate-mock-catalog.mjs` hiện sinh lại file seed gốc để đối chiếu.
- Kiểm tra cuối: lint sạch, production build 60 route qua, 56 unit test qua. Cả 8 E2E qua: ba luồng mới (luyện sai, lưu/ôn/bỏ lưu và lỗi API, chấm thi/lịch sử/phân trang/đổi tài khoản/quyền dữ liệu), ảnh đại diện/huy hiệu và bốn luồng cũ (đồng bộ, luyện Kana, dropdown bàn phím, audio/thu âm). Hai assertion cũ đã cập nhật theo copy giao diện mới.
- Kiểm tra giao diện 5 trang trên 375/390/768/1024/1366/1920px sáng/tối: 60/60 main vừa khung, không pageerror. Chưa kiểm thiết bị iOS/Android thật. Các lỗi audit cũ ngoài phạm vi vẫn cần xử lý riêng.
- Ảnh và báo cáo không chứa phiên đăng nhập: `kotori-learning-tools` trong thư mục visualizations cùng các báo cáo trước. Dev server localhost:3000 giữ chạy cho người dùng.
