import { test, expect } from "@playwright/test";
import { createServerClient } from "@supabase/ssr";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import kana from "../../src/content/kana.json";

process.loadEnvFile(".env.local");

test("ảnh đại diện, huy hiệu, thông báo và chân trang", async ({ page, context }) => {
  test.setTimeout(180000);
  page.setDefaultTimeout(15000);
  await page.goto("/dang-ky");
  await page.getByLabel("Tên hiển thị").fill("Kotori thành tích");
  await page.getByLabel("Email", { exact: true }).fill(`pw-awards-${Date.now()}@example.com`);
  await page.getByLabel("Mật khẩu", { exact: true }).fill("Kotori-test-123!");
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page).toHaveURL(/\/hoc$/);
  await page.goto("/ho-so");
  await expect(page.getByText("Mục tiêu XP mỗi ngày", { exact: true })).toHaveCount(0);
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Đổi ảnh đại diện", exact: true }).click();
  await (await chooser).setFiles("public/brand/kotori-icon.png");
  await expect(page.getByRole("status").filter({ hasText: "Đã đổi ảnh đại diện!" })).toBeVisible({ timeout: 20000 });
  const avatar = page.locator('header a[aria-label="Trang hồ sơ"] img');
  await expect(avatar).toHaveAttribute("src", /\/avatars\/.*\.webp/);
  const avatarSrc = await avatar.getAttribute("src");
  await expect.poll(() => avatar.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(512);
  await page.reload();
  await expect(avatar).toHaveAttribute("src", avatarSrc!);
  await expect(page.getByRole("button", { name: "Đổi ảnh đại diện", exact: true })).toBeVisible();
  mkdirSync(".mimosa/achievements-profile", { recursive: true });
  await page.screenshot({ path: ".mimosa/achievements-profile/avatar.png", fullPage: true });

  const cookies = await context.cookies();
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { cookies: { getAll: () => cookies, setAll: () => {} } });
  const { data: { user } } = await sb.auth.getUser();
  expect(user).toBeTruthy();
  const bytes = Buffer.from(await (await page.request.get(avatarSrc!)).body());
  const forbidden = await sb.storage.from("avatars").upload(`${randomUUID()}/${randomUUID()}.webp`, bytes, { contentType: "image/webp" });
  expect(forbidden.error).toBeTruthy();
  const forged = await sb.from("user_achievements").insert({ user_id: user!.id, badge_id: "xp-10000" });
  expect(forged.error).toBeTruthy();

  await page.goto("/hoc/k1");
  await page.getByRole("tab", { name: "Luyện", exact: true }).click();
  let previous = "";
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`${i + 1}/10`, { exact: true })).toBeVisible();
    await expect.poll(() => page.locator("p.font-jp.text-xl").innerText()).not.toBe(previous);
    const question = await page.locator("p.font-jp.text-xl").innerText(); previous = question;
    const item = kana.items.find((item) => item.char === question || item.romaji === question)!;
    await page.locator("main .grid.gap-2\\.5 > button").getByText(question === item.char ? item.romaji : item.char, { exact: true }).click();
    await page.getByRole("button", { name: i === 9 ? "Xem kết quả" : "Câu tiếp theo", exact: true }).click();
  }
  await expect(page.getByText("Hoàn thành thành tích!", { exact: true })).toBeVisible({ timeout: 20000 });
  await page.screenshot({ path: ".mimosa/achievements-profile/notification.png", fullPage: true });
  const snapshot = await sb.rpc("sync_achievements");
  expect(snapshot.error).toBeNull();
  expect(snapshot.data.earned).toEqual(expect.arrayContaining(["first-steps", "perfect"]));
  expect(snapshot.data.newlyUnlocked).toEqual([]);
  expect((await sb.rpc("sync_achievements")).data.newlyUnlocked).toEqual([]);

  await page.goto("/thong-ke");
  for (const [width, count] of [[390, 2], [820, 4], [1100, 6], [1440, 8]]) {
    await page.setViewportSize({ width, height: 900 });
    const cards = page.locator(".achievement-card:visible");
    await expect(cards).toHaveCount(count);
    await page.locator("#huy-hieu").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    if (width === 390 || width === 1440) await page.screenshot({ path: `.mimosa/achievements-profile/badges-${width}.png`, fullPage: true });
    await page.getByRole("button", { name: "Xem thêm thành tích" }).click();
    await expect(cards).toHaveCount(32);
    await expect(page.getByRole("button", { name: "Thu gọn" })).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("button", { name: "Thu gọn" }).click();
    await expect(cards).toHaveCount(count);
    const mainFits = await page.locator("main").evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    expect(mainFits).toBe(true);
  }
  await expect(page.locator("footer").getByRole("link", { name: "Kanji mỗi ngày" })).toHaveAttribute("href", "/kanji");
  expect(await page.locator("footer").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.goto("/ho-so");
  await page.getByRole("button", { name: "Xóa ảnh", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Đã trở về ảnh mặc định." })).toBeVisible();
  await expect(avatar).toHaveCount(0);
  expect((await sb.storage.from("avatars").list(user!.id)).data).toHaveLength(0);
  await context.storageState({ path: ".mimosa/awards-session.json" });
});
