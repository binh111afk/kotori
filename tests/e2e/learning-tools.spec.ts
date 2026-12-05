import { test, expect, type BrowserContext } from "@playwright/test";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import kana from "../../src/content/kana.json";
import reading from "../../src/content/reading-n5.json";
import bank from "../../src/content/mock-exam-catalog.json";
import vocab from "../../src/content/vocab-n5.json";
import kanji from "../../src/content/kanji-n5.json";

process.loadEnvFile(".env.local");
test.describe.configure({ mode: "serial" });
test.beforeEach(({ page }) => { page.setDefaultTimeout(15000); });
const statePath = ".mimosa/learning-tools-session.json";
async function account(context: BrowserContext) {
  const cookies = await context.cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { cookies: { getAll: () => cookies, setAll: () => {} } });
}

test("gợi ý ở đầu trang và luyện đúng các từ hay sai", async ({ page, context }) => {
  test.setTimeout(120000);
  mkdirSync(".mimosa/learning-tools", { recursive: true });
  await page.goto("/dang-ky");
  await page.getByLabel("Tên hiển thị").fill("Kotori học cá nhân");
  await page.getByLabel("Email", { exact: true }).fill(`pw-tools-${Date.now()}@example.com`);
  await page.getByLabel("Mật khẩu", { exact: true }).fill("Kotori-test-123!");
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page).toHaveURL(/\/hoc$/);
  const suggestion = page.getByRole("region", { name: "Bài học gợi ý" });
  await expect(suggestion.getByRole("link", { name: "Học bài được gợi ý" })).toHaveAttribute("href", "/hoc/k1");
  const sb = await account(context);
  const { data: { user } } = await sb.auth.getUser();
  const items = [...kana.items.slice(0, 6).map((item) => ({ id: item.char, type: "kana", jp: item.char, meaning: item.romaji })), { id: vocab.words[0].id, type: "vocab", jp: vocab.words[0].kanji || vocab.words[0].kana, meaning: vocab.words[0].meaning_vi }, { id: kanji.items[0].id, type: "kanji", jp: kanji.items[0].char, meaning: kanji.items[0].meaning_vi }];
  expect((await sb.from("srs_cards").upsert(items.map((item) => ({ user_id: user!.id, item_type: item.type, item_id: item.id, lapses: 3, last_practice_correct: false })), { onConflict: "user_id,item_type,item_id" })).error).toBeNull();
  await page.reload();
  await suggestion.getByRole("link", { name: "Luyện từ hay sai" }).click();
  await expect(page).toHaveURL(/\/tu-hay-sai/);
  await page.getByRole("button", { name: "Luyện 8 câu", exact: true }).click();
  for (let index = 0; index < 8; index++) {
    const character = await page.locator("#luyen-tu-hay-sai p.font-jp.text-3xl").innerText();
    const item = items.find((item) => item.jp === character)!;
    expect(item).toBeTruthy();
    await page.getByRole("button", { name: item.meaning, exact: true }).click();
    await expect(page.getByText("Chính xác!", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: index === 7 ? "Hoàn thành lượt luyện" : "Câu tiếp theo", exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: "Đúng 8/8 câu", exact: true })).toBeVisible();
  await expect.poll(async () => (await sb.from("srs_cards").select("id").eq("user_id", user!.id).eq("last_practice_correct", true)).data?.length).toBe(8);
  await page.goto("/hoc");
  await expect(suggestion.getByRole("link", { name: "Học bài được gợi ý" })).toBeVisible();
  await page.screenshot({ path: ".mimosa/learning-tools/recommendation.png", fullPage: false });
  await context.storageState({ path: statePath });
});

test("lưu từ cùng câu gốc, ôn riêng từ đã lưu và bảo vệ tài khoản", async ({ browser }) => {
  test.setTimeout(120000);
  const context = await browser.newContext({ storageState: statePath, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const sb = await account(context);
  const { data: { user } } = await sb.auth.getUser();
  const lesson = reading.lessons[0];
  const target = lesson.vocabulary[0].jp;
  await page.goto(`/doc/${lesson.id}`);
  const trigger = page.getByRole("button", { name: `Tra từ ${target}`, exact: true }).first();
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: `Từ ${target}`, exact: true });
  await dialog.getByRole("button", { name: "Lưu & ôn tập", exact: true }).click();
  await expect(dialog.getByRole("status")).toHaveText("Đã lưu vào thẻ ôn");
  const box = await dialog.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0); expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  expect(box!.y).toBeGreaterThanOrEqual(0); expect(box!.y + box!.height).toBeLessThanOrEqual(844);
  await page.screenshot({ path: ".mimosa/learning-tools/reading-word-mobile.png", fullPage: false });
  const saved = (await sb.from("reading_words").select("*").eq("user_id", user!.id).eq("jp", target).single()).data;
  expect(saved?.context).toContain(target);
  expect(saved?.lesson_id).toBe(lesson.id);
  expect((await sb.from("srs_cards").select("id").eq("item_type", "reading_word").eq("item_id", saved!.id)).data).toHaveLength(1);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0); await expect(trigger).toBeFocused();
  await page.reload(); await trigger.click(); await expect(dialog.getByRole("status")).toHaveText("Đã lưu vào thẻ ôn");
  await dialog.getByRole("link", { name: "Xem từ đã lưu & câu gốc →", exact: true }).click();
  await expect(page.locator("blockquote:visible")).toHaveText(saved!.context);

  const other = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const otherEmail = `pw-tools-other-${Date.now()}@example.com`;
  expect((await other.auth.signUp({ email: otherEmail, password: "Kotori-test-123!" })).error).toBeNull();
  writeFileSync(".mimosa/learning-tools-other-email.txt", otherEmail);
  expect((await other.from("reading_words").select("id").eq("id", saved!.id)).data).toEqual([]);
  expect((await other.rpc("remove_reading_word", { p_id: saved!.id })).data).toBe(false);
  await other.auth.signOut();
  await page.getByRole("link", { name: "Ôn từ đã lưu", exact: true }).click();
  await expect(page).toHaveURL(/nguon=tu-da-luu/);
  await expect(page.getByText("1 / 1", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Lật đáp án/ }).click();
  await expect(page.getByText(saved!.context, { exact: true }).filter({ visible: true })).toBeVisible();
  await page.route("**/rest/v1/srs_cards*", async (route) => route.request().method() === "PATCH" ? route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ message: "Fixture: failed save" }) }) : route.continue());
  await page.getByRole("button", { name: /^Được/ }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Chưa lưu được lần ôn này");
  await expect(page.getByText("1 / 1", { exact: true })).toBeVisible();
  await page.unroute("**/rest/v1/srs_cards*");
  await page.getByRole("button", { name: /^Được/ }).click();
  await expect(page.getByText("Đã ôn hết!", { exact: true })).toBeVisible();
  const card = (await sb.from("srs_cards").select("interval_days").eq("item_type", "reading_word").eq("item_id", saved!.id).single()).data;
  expect(card!.interval_days).toBeGreaterThanOrEqual(1);
  await sb.rpc("save_reading_word", { p_jp: saved!.jp, p_reading: saved!.reading, p_meaning: saved!.meaning, p_context: saved!.context, p_lesson_id: saved!.lesson_id, p_lesson_title: saved!.lesson_title });
  expect((await sb.from("srs_cards").select("interval_days").eq("item_type", "reading_word").eq("item_id", saved!.id).single()).data?.interval_days).toBe(card!.interval_days);
  await page.goto("/tu-da-luu");
  await page.getByRole("button", { name: `Bỏ lưu ${target}`, exact: true }).click();
  await expect(page.getByRole("heading", { name: "Gặp từ mới, lưu ngay trong bài đọc", exact: true })).toBeVisible();
  expect((await sb.from("srs_cards").select("id").eq("item_type", "reading_word").eq("item_id", saved!.id)).data).toHaveLength(0);
  await page.getByRole("link", { name: "Chọn bài đọc", exact: true }).click();
  await page.locator(`a[href="/doc/${lesson.id}"]:visible`).first().click();
  await trigger.click();
  await expect(dialog.getByRole("button", { name: "Lưu & ôn tập", exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Lưu & ôn tập", exact: true }).click();
  await expect(dialog.getByRole("status")).toHaveText("Đã lưu vào thẻ ôn");
  await dialog.getByRole("link", { name: "Xem từ đã lưu & câu gốc →", exact: true }).click();
  await page.getByRole("link", { name: "Ôn từ đã lưu", exact: true }).click();
  await expect(page.getByText("1 / 1", { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(page.locator("main").getByText(target, { exact: true }).filter({ visible: true })).toBeVisible();
  await page.getByRole("navigation", { name: "Điều hướng di động", exact: true }).getByRole("link", { name: "Ôn tập", exact: true }).click();
  await expect(page).toHaveURL("http://localhost:3100/on-tap");
  await page.locator('main a[href="/tu-da-luu"]:visible').first().click();
  await page.getByRole("button", { name: `Bỏ lưu ${target}`, exact: true }).click();
  await expect(page.getByRole("heading", { name: "Gặp từ mới, lưu ngay trong bài đọc", exact: true })).toBeVisible();
  await context.storageState({ path: statePath }); await context.close();
});

test("lịch sử thi, so sánh kết quả và đi thẳng tới phần cần ôn", async ({ browser }) => {
  test.setTimeout(180000);
  const context = await browser.newContext({ storageState: statePath });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const sb = await account(context);
  const { data: { user } } = await sb.auth.getUser();
  await page.goto("/thi-thu");
  await page.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
  for (let round = 0; round < 2; round++) {
    for (let index = 0; index < 18; index++) {
      const article = page.locator("article").filter({ has: page.getByRole("group", { name: "Đáp án", exact: true }) });
      const prompt = await article.locator("h2").innerText();
      const question = bank.find((q) => q.prompt === prompt)!;
      expect(question).toBeTruthy();
      const option = round === 0 && question.section === "grammar" ? question.options.find((option) => option !== question.options[question.answerIndex])! : question.options[question.answerIndex];
      await page.getByRole("group", { name: "Đáp án", exact: true }).getByRole("button", { name: option, exact: true }).click();
      if (index < 17) await page.getByRole("button", { name: "Câu tiếp theo", exact: true }).click();
    }
    await page.getByRole("button", { name: "Nộp bài", exact: true }).first().click();
    await expect(page.getByRole("heading", { name: round === 0 ? /12\/18 câu đúng/ : /18\/18 câu đúng/ })).toBeVisible({ timeout: 20000 });
    if (round === 0) {
      await expect(page.getByText("Nên ôn trước: Ngữ pháp", { exact: true })).toBeVisible();
      await page.goto("/hoc");
      const suggestion = page.getByRole("region", { name: "Bài học gợi ý" });
      await expect(suggestion).toContainText("Củng cố ngữ pháp");
      await suggestion.getByRole("link", { name: "Ôn phần cần cải thiện", exact: true }).click();
      await expect(page.getByRole("tab", { name: "Ngữ pháp", exact: true })).toHaveAttribute("aria-selected", "true");
      await page.goto("/thi-thu"); await page.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
    }
  }
  await expect(page.getByText("So với lần trước: +6 câu đúng.", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: /Lịch sử thi/ }).click();
  await expect(page.locator("#lich-su-thi > div > button")).toHaveCount(2);
  await page.screenshot({ path: ".mimosa/learning-tools/exam-history.png", fullPage: true });
  await page.reload(); await page.getByRole("tab", { name: /Lịch sử thi/ }).click();
  await expect(page.locator("#lich-su-thi > div > button")).toHaveCount(2);
  await page.locator("#lich-su-thi > div > button").last().click();
  await expect(page.getByText("Nên ôn trước: Ngữ pháp", { exact: true })).toBeVisible();
  const attempts = (await sb.from("mock_exam_attempts").select("*").eq("user_id", user!.id).order("completed_at")).data!;
  const first = attempts[0];
  const repeated = await sb.rpc("submit_mock_exam", { p_id: first.id, p_elapsed: 900, p_answers: first.questions.map((q: { id: string }) => ({ id: q.id, selected: null })) });
  expect(repeated.data.correct_count).toBe(12);
  expect((await sb.from("mock_exam_attempts").select("id").eq("user_id", user!.id)).data).toHaveLength(2);
  const forged = await sb.from("mock_exam_attempts").insert({ id: crypto.randomUUID(), user_id: user!.id, elapsed_seconds: 0, correct_count: 18, total_count: 18, sections: [], questions: [] });
  expect(forged.error).toBeTruthy();

  const otherEmail = readFileSync(".mimosa/learning-tools-other-email.txt", "utf8");
  const other = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  expect((await other.auth.signInWithPassword({ email: otherEmail, password: "Kotori-test-123!" })).error).toBeNull();
  expect((await other.from("mock_exam_attempts").select("id").eq("id", first.id)).data).toEqual([]);
  const ids = [...bank.filter((q) => q.id.startsWith("mv-")).slice(0, 4), ...bank.filter((q) => q.id.startsWith("mk-")).slice(0, 4), ...bank.filter((q) => q.section === "grammar").slice(0, 6), ...bank.filter((q) => q.section === "reading").slice(0, 4)].map((q) => ({ id: q.id, selected: null }));
  for (let i = 0; i < 21; i += 5) {
    const results = await Promise.all(Array.from({ length: Math.min(5, 21 - i) }, () => other.rpc("submit_mock_exam", { p_id: crypto.randomUUID(), p_elapsed: 1, p_answers: ids })));
    for (const result of results) expect(result.error).toBeNull();
  }
  await other.auth.signOut();
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await expect(page).toHaveURL("http://localhost:3100/");
  await page.getByRole("link", { name: "Đăng nhập", exact: true }).click();
  await page.getByLabel("Email", { exact: true }).fill(otherEmail);
  await page.getByLabel("Mật khẩu", { exact: true }).fill("Kotori-test-123!");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/hoc$/);
  await page.locator('footer a[href="/thi-thu"]').click();
  await page.getByRole("tab", { name: /Lịch sử thi/ }).click();
  await expect(page.locator("button[data-attempt-id]:visible")).toHaveCount(20);
  await page.getByRole("button", { name: "Xem thêm lịch sử", exact: true }).click();
  await expect(page.locator("button[data-attempt-id]:visible")).toHaveCount(21);
  await expect(page.getByRole("button", { name: "Xem thêm lịch sử", exact: true })).toHaveCount(0);
  await expect(page.locator("#lich-su-thi")).not.toContainText("67%");
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await expect(page).toHaveURL("http://localhost:3100/");
  await page.getByRole("link", { name: "Đăng nhập", exact: true }).click();
  await page.getByLabel("Email", { exact: true }).fill(user!.email!);
  await page.getByLabel("Mật khẩu", { exact: true }).fill("Kotori-test-123!");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/hoc$/);
  await page.locator('footer a[href="/thi-thu"]').click();
  await page.getByRole("tab", { name: /Lịch sử thi/ }).click();
  await expect(page.locator("button[data-attempt-id]:visible")).toHaveCount(2);
  await context.storageState({ path: statePath }); await context.close();
});
