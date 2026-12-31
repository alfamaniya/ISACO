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
    const mealRows = Array.from(document.querySelectorAll("[data-meal-row]"));

    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      pageWidth: pageElement?.getBoundingClientRect().width ?? 0,
      dayCount: days.length,
      mealRowCount: mealRows.length,
      widestDay: Math.max(...days.map((day) => day.getBoundingClientRect().width)),
      widestMealRow: Math.max(...mealRows.map((row) => row.getBoundingClientRect().width))
    };
  });

  expect(layout.dayCount).toBe(7);
  expect(layout.mealRowCount).toBe(28);
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.pageWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.widestDay).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.widestMealRow).toBeLessThanOrEqual(layout.viewportWidth);

  expect(errors, "خطای JavaScript در چیدمان موبایل نباید رخ دهد.").toEqual([]);
});

test("هر روز چهار ردیف غذا دارد و شام فقط برای روزهای واجد شرایط فعال است", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const days = page.locator('[data-page="staff-lunch"] [data-menu-day]');
  await expect(days).toHaveCount(7);

  const mealOrderByDay = await days.evaluateAll((dayCards) =>
    dayCards.map((dayCard) =>
      Array.from(dayCard.querySelectorAll("[data-meal-row]")).map((row) => ({
        key: row.getAttribute("data-meal-key"),
        type: row.querySelector(".staff-lunch__meal-type")?.textContent.trim(),
        name: row.querySelector("[data-meal-name]")?.textContent.trim()
      }))
    )
  );

  expect(mealOrderByDay).toHaveLength(7);
  for (const dayMeals of mealOrderByDay) {
    expect(dayMeals.map((meal) => meal.key)).toEqual([
      "main",
      "bread",
      "diet",
      "dinner"
    ]);
    expect(dayMeals.every((meal) => meal.type && meal.name)).toBe(true);
  }

  await expect(days.locator('[data-meal-select][data-meal-category="lunch"]')).toHaveCount(21);
  await expect(days.locator('[data-meal-select][data-meal-category="dinner"]')).toHaveCount(7);

  const saturdayDinner = days.first().locator('[data-meal-select][data-meal-key="dinner"]');
  const sundayDinner = days.nth(1).locator('[data-meal-select][data-meal-key="dinner"]');
  await expect(saturdayDinner).toBeEnabled();
  await expect(sundayDinner).toBeDisabled();
  await expect(saturdayDinner).not.toBeChecked();
  await expect(sundayDinner).not.toBeChecked();

  expect(errors, "خطای JavaScript در ساخت ردیف‌های غذا نباید رخ دهد.").toEqual([]);
});

test("در هر روز انتخاب ناهار انحصاری است و امکان برداشتن انتخاب وجود دارد", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const firstDay = page.locator('[data-menu-day="2026-12-26"]');
  const mainMeal = firstDay.locator('[data-meal-select][data-meal-key="main"]');
  const breadMeal = firstDay.locator('[data-meal-select][data-meal-key="bread"]');
  const dietMeal = firstDay.locator('[data-meal-select][data-meal-key="diet"]');

  await mainMeal.check();
  await expect(mainMeal).toBeChecked();
  await expect(firstDay).toHaveAttribute("data-selected-lunch", "main");

  await breadMeal.check();
  await expect(mainMeal).not.toBeChecked();
  await expect(breadMeal).toBeChecked();
  await expect(dietMeal).not.toBeChecked();
  await expect(firstDay).toHaveAttribute("data-selected-lunch", "bread");
  await expect(firstDay.locator('[data-meal-select][data-meal-category="lunch"]:checked')).toHaveCount(1);

  await breadMeal.uncheck();
  await expect(firstDay.locator('[data-meal-select][data-meal-category="lunch"]:checked')).toHaveCount(0);
  await expect(firstDay).toHaveAttribute("data-selected-lunch", "");

  expect(errors, "خطای JavaScript در انتخاب انحصاری ناهار نباید رخ دهد.").toEqual([]);
});

test("انتخاب ناهار در یک روز روی انتخاب روزهای دیگر اثر نمی‌گذارد", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const saturday = page.locator('[data-menu-day="2026-12-26"]');
  const sunday = page.locator('[data-menu-day="2026-12-27"]');
  const saturdayMain = saturday.locator('[data-meal-select][data-meal-key="main"]');
  const sundayDiet = sunday.locator('[data-meal-select][data-meal-key="diet"]');
  const sundayBread = sunday.locator('[data-meal-select][data-meal-key="bread"]');

  await saturdayMain.check();
  await sundayDiet.check();

  await expect(saturdayMain).toBeChecked();
  await expect(sundayDiet).toBeChecked();
  await expect(saturday).toHaveAttribute("data-selected-lunch", "main");
  await expect(sunday).toHaveAttribute("data-selected-lunch", "diet");

  await sundayBread.check();
  await expect(sundayDiet).not.toBeChecked();
  await expect(sundayBread).toBeChecked();
  await expect(saturdayMain).toBeChecked();
  await expect(saturday).toHaveAttribute("data-selected-lunch", "main");
  await expect(sunday).toHaveAttribute("data-selected-lunch", "bread");

  expect(errors, "خطای JavaScript در استقلال انتخاب روزها نباید رخ دهد.").toEqual([]);
});

test("انتخاب شام مستقل از ناهار و از شام روزهای دیگر است", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const saturday = page.locator('[data-menu-day="2026-12-26"]');
  const monday = page.locator('[data-menu-day="2026-12-28"]');
  const saturdayMain = saturday.locator('[data-meal-select][data-meal-key="main"]');
  const saturdayDinner = saturday.locator('[data-meal-select][data-meal-key="dinner"]');
  const mondayDinner = monday.locator('[data-meal-select][data-meal-key="dinner"]');

  await saturdayMain.check();
  await saturdayDinner.check();
  await mondayDinner.check();

  await expect(saturdayMain).toBeChecked();
  await expect(saturdayDinner).toBeChecked();
  await expect(mondayDinner).toBeChecked();
  await expect(saturday).toHaveAttribute("data-selected-lunch", "main");
  await expect(saturday).toHaveAttribute("data-selected-dinner", "true");
  await expect(monday).toHaveAttribute("data-selected-dinner", "true");

  await saturdayDinner.uncheck();
  await expect(saturdayDinner).not.toBeChecked();
  await expect(mondayDinner).toBeChecked();
  await expect(saturdayMain).toBeChecked();

  expect(errors, "خطای JavaScript در انتخاب مستقل شام نباید رخ دهد.").toEqual([]);
});

test("شام در روز فاقد شرایط شیفت نمونه غیرفعال می‌ماند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const eligibleDay = page.locator('[data-menu-day="2026-12-26"]');
  const ineligibleDay = page.locator('[data-menu-day="2026-12-27"]');
  const eligibleDinner = eligibleDay.locator('[data-meal-select][data-meal-key="dinner"]');
  const ineligibleDinner = ineligibleDay.locator('[data-meal-select][data-meal-key="dinner"]');

  await expect(eligibleDay).toHaveAttribute("data-dinner-eligible", "true");
  await expect(ineligibleDay).toHaveAttribute("data-dinner-eligible", "false");
  await expect(eligibleDinner).toBeEnabled();
  await expect(ineligibleDinner).toBeDisabled();
  await expect(ineligibleDinner).not.toBeChecked();
  await expect(ineligibleDay.locator(".staff-lunch__meal-hint")).toContainText(
    "امکان انتخاب شام"
  );

  expect(errors, "خطای JavaScript در بررسی وضعیت ساختگی شیفت نباید رخ دهد.").toEqual([]);
});

test("جابه‌جایی هفته‌ها هفت روز را نشان می‌دهد و انتخاب‌های قبلی را حفظ می‌کند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const lunch = page.locator('[data-page="staff-lunch"]');
  const days = lunch.locator("[data-menu-day]");
  const previous = lunch.getByRole("button", { name: "نمایش هفته قبل" });
  const next = lunch.getByRole("button", { name: "نمایش هفته بعد" });

  await expect(days).toHaveCount(7);
  await expect(days.first()).toHaveAttribute("data-menu-date", "2026-12-26");
  const saturdayDinner = lunch.locator(
    '[data-menu-day="2026-12-26"] [data-meal-select][data-meal-key="dinner"]'
  );
  await saturdayDinner.check();

  await previous.click();
  await expect(days).toHaveCount(7);
  await expect(days.first()).toHaveAttribute("data-menu-date", "2026-12-19");
  await expect(previous).toBeDisabled();

  await next.click();
  await expect(days.first()).toHaveAttribute("data-menu-date", "2026-12-26");
  await expect(
    lunch.locator('[data-menu-day="2026-12-26"] [data-meal-select][data-meal-key="dinner"]')
  ).toBeChecked();

  await next.click();
  await expect(days).toHaveCount(7);
  await expect(days.first()).toHaveAttribute("data-menu-date", "2027-01-02");
  await expect(days.last()).toHaveAttribute("data-menu-date", "2027-01-08");
  await expect(next).toBeDisabled();

  expect(errors, "خطای JavaScript در جابه‌جایی بازه‌های منو نباید رخ دهد.").toEqual([]);
});
