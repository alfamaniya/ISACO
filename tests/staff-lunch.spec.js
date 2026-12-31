import { expect, test } from "@playwright/test";

function collectPageErrors(page) {
  const errors = [];

  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });

  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console.error: ${message.text()}`);
    }
  });

  return errors;
}

async function openLunchPreview(page) {
  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await page.getByRole("button", { name: "ورود به سامانه" }).click();
  await expect(page.locator(".app-shell-preview")).toBeVisible();
  await page.getByRole("button", { name: "ناهار و شام", exact: true }).click();
}

test("صفحه ناهار و شام بازه هفتگی و هفت سربرگ تاریخ شمسی دارد", async ({ page }) => {
  const errors = collectPageErrors(page);

  await openLunchPreview(page);

  const lunch = page.locator('[data-page="staff-lunch"]');
  await expect(lunch.getByRole("heading", {
    name: "ثبت ناهار و شام پرسنل"
  })).toBeVisible();
  await expect(lunch.locator("[data-menu-range]")).toBeVisible();
  await expect(lunch.locator("[data-menu-range]")).not.toBeEmpty();

  const days = lunch.locator("[data-menu-day]");
  await expect(days).toHaveCount(7);
  await expect(days.first()).toHaveAttribute("data-menu-date", "2026-12-26");
  await expect(days.last()).toHaveAttribute("data-menu-date", "2027-01-01");
  await expect(days.locator(".staff-lunch__day-title")).toHaveCount(7);
  await expect(days.locator(".staff-lunch__day-title").first()).not.toBeEmpty();
  await expect(days.locator(".staff-lunch__day-title").last()).not.toBeEmpty();

  await expect(
    page.locator('[data-shell-destination="meals"][aria-current="page"]')
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "ناهار و شام", exact: true })
  ).toHaveAttribute("aria-pressed", "true");

  expect(errors, "خطای JavaScript در صفحه ناهار و شام نباید رخ دهد.").toEqual([]);
});

test("صفحه هفتگی ناهار و شام در موبایل بدون پیمایش افقی نمایش داده می‌شود", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });

  await openLunchPreview(page);

  const layout = await page.evaluate(() => {
    const pageElement = document.querySelector('[data-page="staff-lunch"]');
    const days = Array.from(document.querySelectorAll("[data-menu-day]"));

    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      pageWidth: pageElement?.getBoundingClientRect().width ?? 0,
      dayCount: days.length,
      widestDay: Math.max(...days.map((day) => day.getBoundingClientRect().width))
    };
  });

  expect(layout.dayCount).toBe(7);
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.pageWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.widestDay).toBeLessThanOrEqual(layout.viewportWidth);

  expect(errors, "خطای JavaScript در چیدمان موبایل نباید رخ دهد.").toEqual([]);
});
