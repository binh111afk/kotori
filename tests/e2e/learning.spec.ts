import { test, expect, type BrowserContext } from "@playwright/test";
import { createServerClient } from "@supabase/ssr";
import { mkdirSync } from "node:fs";
import kana from "../../src/content/kana.json";
import { PLACEMENT_QUESTIONS } from "../../src/lib/study/placement";

process.loadEnvFile(".env.local");
test.describe.configure({ mode: "serial" });
test.use({ launchOptions: { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] } });

async function accountClient(context: BrowserContext) {
  const cookies = await context.cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: { getAll: () => cookies, setAll: () => {} },
  });
}

test("trình độ, tiến độ và từ đã lưu đồng bộ giữa hai thiết bị", async ({ page, browser }) => {
  test.setTimeout(120000);
  const email = `pw-learning-${Date.now()}@example.com`;
  const password = "Kotori-test-123!";
  await page.goto("/dang-ky");
  await page.getByLabel("Tên hiển thị").fill("Kotori kiểm thử");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page).toHaveURL(/\/hoc$/, { timeout: 30000 });
  await expect(page.locator("aside").getByRole("button", { name: "Kiểm tra đầu vào", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Kiểm tra đầu vào", exact: true }).click();
  const placement = page.getByRole("dialog", { name: "Tìm điểm bắt đầu" });
  for (const [index, question] of PLACEMENT_QUESTIONS.entries()) {
    await expect(placement.getByText(`Câu ${index + 1} / 12`, { exact: true })).toBeVisible();
    if (index < 4) await placement.getByRole("group").getByRole("button").nth(question.answer).click();
    else await placement.getByRole("button", { name: "Chưa biết câu này", exact: true }).click();
    await placement.getByRole("button", { name: index === 11 ? "Xem kết quả" : "Câu tiếp", exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: "Củng cố nền tảng N5", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Về trang học", exact: true }).click();
  await expect(page.getByText("Lộ trình N5", { exact: true })).toBeVisible();
  const sb = await accountClient(page.context());
  const { data: { user } } = await sb.auth.getUser();
  expect(user).toBeTruthy();
  const remote = async () => (await sb.from("profiles").select("settings").eq("id", user!.id).single()).data?.settings?.learning;
  await expect.poll(async () => (await remote())?.level?.value, { timeout: 20000 }).toBe("n5");

  await page.goto("/hoc/k1");
  await expect.poll(async () => (await remote())?.lastUnit?.id, { timeout: 20000 }).toBe("k1");
  await page.goto("/tra-cuu");
  await page.getByRole("button", { name: "Lưu mục này", exact: true }).first().click();
  await expect.poll(async () => Object.values((await remote())?.bookmarks ?? {}).filter((entry) => (entry as { saved: boolean }).saved).length, { timeout: 20000 }).toBe(1);

  const second = await browser.newContext();
  const device = await second.newPage();
  await device.goto("/dang-nhap");
  await device.getByLabel("Email", { exact: true }).fill(email);
  await device.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await device.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(device).toHaveURL(/\/hoc$/, { timeout: 30000 });
  await expect(device.getByText("Lộ trình N5", { exact: true })).toBeVisible({ timeout: 15000 });
  await expect(device.getByRole("region", { name: "Bài học gợi ý" }).getByRole("link", { name: "Tiếp tục bài đang học", exact: true })).toHaveAttribute("href", "/hoc/k1");
  await device.goto("/tra-cuu");
  await expect(device.getByRole("button", { name: "Bỏ lưu", exact: true })).toHaveCount(1, { timeout: 15000 });
  await device.getByRole("button", { name: "Bỏ lưu", exact: true }).click();
  await expect.poll(async () => Object.values((await remote())?.bookmarks ?? {}).filter((entry) => (entry as { saved: boolean }).saved).length, { timeout: 20000 }).toBe(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Bỏ lưu", exact: true })).toHaveCount(0);
  mkdirSync("test-results", { recursive: true });
  await page.context().storageState({ path: "test-results/kotori-session.json" });
  await second.close();

  // Fixture belongs to the disposable test account; exercise the actual RLS API.
  const { error } = await sb.from("srs_cards").insert({ user_id: user!.id, item_type: "kana", item_id: "あ", lapses: 3 });
  expect(error).toBeNull();
  await page.goto("/tu-hay-sai");
  await expect(page.getByText("Sai 3 lần · Cần luyện lại", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "あ", exact: true })).toHaveAttribute("href", "/hoc/k1");
});

test("luyện Kana cập nhật số lần sai và hoàn thành bài", async ({ browser }) => {
  test.setTimeout(120000);
  const context = await browser.newContext({ storageState: "test-results/kotori-session.json" });
  const page = await context.newPage();
  const sb = await accountClient(context);
  const { data: { user } } = await sb.auth.getUser();
  await page.goto("/hoc/k1");
  for (let round = 0; round < 2; round++) {
    await page.getByRole("tab", { name: "Luyện", exact: true }).click();
    let previousQuestion = "";
    for (let i = 0; i < 10; i++) {
      await expect(page.getByText(`${i + 1}/10`, { exact: true })).toBeVisible();
      await expect.poll(() => page.locator("p.font-jp.text-xl").innerText()).not.toBe(previousQuestion);
      const question = await page.locator("p.font-jp.text-xl").innerText();
      previousQuestion = question;
      const item = kana.items.find((item) => item.char === question || item.romaji === question);
      expect(item).toBeTruthy();
      const correct = question === item!.char ? item!.romaji : item!.char;
      const options = page.locator("main .grid.gap-2\\.5 > button");
      const labels = await options.allTextContents();
      const wrongOption = options.nth(labels.findIndex((label) => label.trim() !== correct));
      await wrongOption.click();
      await expect(wrongOption).toHaveClass(/bg-danger-soft/);
      await page.getByRole("button", { name: i === 9 ? "Xem kết quả" : "Câu tiếp theo", exact: true }).click();
    }
    await expect(page.getByText("Đúng 0/10 câu", { exact: true })).toBeVisible();
    if (round === 0) {
      await page.getByRole("button", { name: "Về bài học", exact: true }).click();
      await expect(page.getByText("Đúng 0/10 câu", { exact: true })).toHaveCount(0);
    }
  }
  await expect.poll(async () => (await sb.from("profiles").select("settings").eq("id", user!.id).single()).data?.settings?.learning?.completedUnits, { timeout: 15000 }).toContain("k1");
  await expect.poll(async () => (await sb.from("srs_cards").select("id").eq("user_id", user!.id).eq("item_type", "kana").gte("lapses", 2)).data?.length, { timeout: 15000 }).toBe(10);
  await context.close();
});

test("dropdown hỗ trợ bàn phím và nằm trong màn hình sáng/tối", async ({ browser }) => {
  const context = await browser.newContext({ storageState: "test-results/kotori-session.json" });
  const page = await context.newPage();
  await page.goto("/nghe/l1");
  const dropdown = page.getByRole("combobox", { name: "Câu luyện nói", exact: true });
  for (const theme of ["light", "dark"]) {
    await page.evaluate((theme) => document.documentElement.classList.toggle("dark", theme === "dark"), theme);
    for (const width of [375, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await dropdown.scrollIntoViewIfNeeded();
      await dropdown.click();
      const menu = page.getByRole("listbox", { name: "Câu luyện nói", exact: true });
      await expect(menu).toBeVisible();
      await page.waitForTimeout(350);
      await expect(menu).toBeVisible();
      const box = await menu.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(800);
      await dropdown.press("End");
      await dropdown.press("Enter");
      await expect(dropdown).toContainText("Câu 7:");
      await dropdown.press("ArrowDown");
      await expect(menu).toBeVisible();
      await dropdown.press("Escape");
      await expect(menu).toBeHidden();
    }
  }
  await context.close();
});

test("audio dự phòng và thu âm hoạt động khi không có giọng Nhật", async ({ browser }) => {
  test.setTimeout(60000);
  const context = await browser.newContext({ storageState: "test-results/kotori-session.json", permissions: ["microphone"] });
  const page = await context.newPage();
  await page.addInitScript(() => { window.speechSynthesis.getVoices = () => []; });
  await page.goto("/nghe/l1");
  await expect(page.getByRole("heading", { name: "Luyện nói theo câu mẫu" })).toBeVisible();
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Luyện nói theo câu mẫu" }) });
  const response = page.waitForResponse((response) => response.url().includes("/audio/ja/") && [200, 206].includes(response.status()));
  await section.getByRole("button", { name: /^Nghe:/ }).click();
  await response;
  await section.getByRole("button", { name: "Thu âm câu này", exact: true }).click();
  await expect(section.getByText("Đang thu · Tối đa 60 giây")).toBeVisible();
  await page.waitForTimeout(700);
  await section.getByRole("button", { name: "Dừng thu", exact: true }).click();
  await expect(section.locator("audio")).toHaveAttribute("src", /^blob:/);
  await section.getByRole("combobox", { name: "Câu luyện nói", exact: true }).click();
  await page.getByRole("option", { name: /^Câu 2:/ }).click();
  await expect(section.locator("audio")).toHaveCount(0);
  await context.close();
});
