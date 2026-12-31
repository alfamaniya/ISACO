import { expect, test } from "@playwright/test";

async function openTimeRecords(page) {
  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await page.getByRole("button", { name: "ورود به سامانه" }).click();
  await page.locator('[data-shell-navigation-button="time-records"]').click();
}

test("پنج نوع درخواست ضبط اوقات در صفحه آغازین نمایش داده می‌شوند", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTimeRecords(page);

  const timeRecords = page.locator('[data-page="time-records"]');
  await expect(timeRecords.locator(".time-records__type-card")).toHaveCount(5);
  await expect(timeRecords.getByRole("heading", { name: "ضبط اوقات" })).toBeVisible();
  await expect(timeRecords.locator(".time-records__demo-notice")).toContainText(
    "ساختگی"
  );
  const layout = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    columns: getComputedStyle(
      document.querySelector(".time-records__type-grid")
    ).gridTemplateColumns.trim().split(/\s+/).length
  }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.columns).toBe(1);
});

test("نمای ماهانه، خلاصه حضور و جزئیات تردد را نمایش می‌دهد", async ({ page }) => {
  await openTimeRecords(page);
  const timeRecords = page.locator('[data-page="time-records"]');
  await timeRecords.getByRole("button", { name: "ثبت مرخصی ساعتی" }).click();

  const monthLabel = timeRecords.locator("[data-time-records-month-label]");
  const currentMonth = await monthLabel.textContent();
  const dayCount = await timeRecords.locator(".time-records__day-card").count();
  expect(dayCount).toBeGreaterThanOrEqual(29);
  expect(dayCount).toBeLessThanOrEqual(31);
  await expect(timeRecords.locator(".time-records__summary")).toBeVisible();

  await timeRecords.getByRole("button", { name: "نمایش ماه قبل" }).click();
  await expect(monthLabel).not.toHaveText(currentMonth);
  await page.setViewportSize({ width: 320, height: 844 });
  const narrowMonth = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(narrowMonth.document).toBeLessThanOrEqual(narrowMonth.viewport);

  await timeRecords.locator(".time-records__day-card").first()
    .getByRole("button", { name: "جزئیات تردد" }).click();
  await expect(timeRecords.locator(".time-records__dialog")).toBeVisible();
  await expect(timeRecords.locator(".time-records__punch-item")).toHaveCount(2);
});

test("درخواست نمایشی می‌تواند ثبت شود و سابقه نمونه فقط مشاهده می‌شود", async ({ page }) => {
  await openTimeRecords(page);
  const timeRecords = page.locator('[data-page="time-records"]');
  await timeRecords.getByRole("button", { name: "ثبت مرخصی ساعتی" }).click();

  const firstDay = timeRecords.locator(".time-records__day-card").first();
  await firstDay.getByRole("button", { name: "ثبت مرخصی" }).click();
  const dialog = timeRecords.locator(".time-records__dialog");
  await dialog.getByLabel("ساعت شروع مرخصی").fill("09:00");
  await dialog.getByLabel("ساعت پایان مرخصی").fill("11:00");
  await dialog.getByLabel("علت درخواست").fill("پیگیری امور شخصی");
  await dialog.getByRole("button", { name: "ثبت نمایشی درخواست" }).click();

  await expect(dialog).toBeHidden();
  await expect(firstDay.locator(".time-records__status")).toHaveText("ارسال‌شده");
  await firstDay.getByRole("button", { name: "مشاهده درخواست" }).click();
  await expect(dialog).toContainText("این سابقه نمونه است");

  await dialog.getByRole("button", { name: "بازگشت به ماه" }).click();
  await timeRecords.getByRole("button", { name: "بازگشت به انواع درخواست" }).click();
  await timeRecords.getByRole("button", { name: "ثبت مأموریت بین‌سایتی" }).click();
  const seededRequest = timeRecords.locator(".time-records__day-card").nth(14);
  await expect(seededRequest.locator(".time-records__status")).toHaveText("ارسال‌شده");
});

test("برای هر پنج نوع درخواست فرم متناسب باز می‌شود", async ({ page }) => {
  await openTimeRecords(page);
  const timeRecords = page.locator('[data-page="time-records"]');
  const scenarios = [
    { button: "ثبت مرخصی ساعتی", field: "ساعت شروع مرخصی" },
    { button: "ثبت مرخصی روزانه", field: "نوع مرخصی" },
    { button: "ثبت مأموریت بین‌سایتی", field: "سایت مبدأ" },
    { button: "ثبت مأموریت درون‌شهری", field: "مقصد مأموریت" },
    { button: "ثبت مأموریت برون‌شهری", field: "شهر مقصد" }
  ];

  for (const scenario of scenarios) {
    await timeRecords.getByRole("button", { name: scenario.button }).click();
    const firstDay = timeRecords.locator(".time-records__day-card").first();
    await firstDay.locator("[data-time-records-open-day]").last().click();
    await expect(
      timeRecords.locator(".time-records__dialog").getByLabel(scenario.field)
    ).toBeVisible();
    await timeRecords.locator(".time-records__dialog")
      .getByRole("button", { name: "انصراف" }).click();
    await timeRecords.getByRole("button", { name: "بازگشت به انواع درخواست" }).click();
  }
});
