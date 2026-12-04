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
