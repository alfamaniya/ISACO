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
  await page.locator('[data-shell-navigation-button="meals"]').click();
}

test("صفحه ناهار و شام بازه هفتگی و هفت سربرگ تاریخ شمسی دارد", async ({ page }) => {
  const errors = collectPageErrors(page);

  await openLunchPreview(page);

  const lunch = page.locator('[data-page="staff-lunch"]');
  await expect(lunch).toHaveAttribute("aria-label", "ثبت ناهار و شام پرسنل");
  await expect(lunch.locator(".staff-lunch__header")).toHaveCount(0);
  await expect(lunch.locator(".staff-lunch__notice")).toHaveCount(0);
  await expect(lunch.locator(".staff-lunch__summary-footnote")).toHaveCount(0);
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
    page.locator('[data-shell-navigation-button="meals"]')
  ).toBeEnabled();
  await expect(
    page.locator('[data-shell-destination="meals"]')
  ).toHaveAttribute("aria-current", "page");

  expect(errors, "خطای JavaScript در صفحه ناهار و شام نباید رخ دهد.").toEqual([]);
});

test("صفحه ناهار و شام در موبایل بدون پیمایش افقی نمایش داده می‌شود", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });

  await openLunchPreview(page);

  const layout = await page.evaluate(() => {
    const pageElement = document.querySelector('[data-page="staff-lunch"]');
    const days = Array.from(document.querySelectorAll("[data-menu-day]"));
    const mealRows = Array.from(document.querySelectorAll("[data-meal-row]"));
    const summary = document.querySelector("[data-selection-summary]");

    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      pageWidth: pageElement?.getBoundingClientRect().width ?? 0,
      dayCount: days.length,
      mealRowCount: mealRows.length,
      summaryWidth: summary?.getBoundingClientRect().width ?? 0,
      widestDay: Math.max(...days.map((day) => day.getBoundingClientRect().width)),
      widestMealRow: Math.max(...mealRows.map((row) => row.getBoundingClientRect().width))
    };
  });

  expect(layout.dayCount).toBe(7);
  expect(layout.mealRowCount).toBe(28);
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.pageWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.summaryWidth).toBeLessThanOrEqual(layout.viewportWidth);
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

test("خلاصه انتخاب‌ها را نشان می‌دهد و ثبت نمایشی را مدیریت می‌کند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const lunch = page.locator('[data-page="staff-lunch"]');
  const summary = lunch.locator("[data-selection-summary]");
  const submit = summary.locator("[data-submit-selections]");
  const saturday = lunch.locator('[data-menu-day="2026-12-26"]');

  await expect(summary.getByRole("heading", { name: "خلاصه انتخاب‌های شما" })).toBeVisible();
  await expect(summary.locator("[data-summary-empty]")).toBeVisible();
  await expect(submit).toBeDisabled();

  await saturday.locator('[data-meal-select][data-meal-key="main"]').check();
  await saturday.locator('[data-meal-select][data-meal-key="dinner"]').check();

  await expect(summary.locator("[data-summary-stats]")).toContainText("۲ وعده انتخاب‌شده");
  await expect(summary.locator('[data-summary-day="2026-12-26"]')).toContainText("چلو مرغ زعفرانی");
  await expect(summary.locator('[data-summary-day="2026-12-26"]')).toContainText("خوراک گوشت و سیب‌زمینی");
  await expect(submit).toBeEnabled();
  await expect(saturday).toHaveAttribute("data-selection-status", "draft");

  await submit.click();
  await expect(summary.locator("[data-submission-message]")).toBeVisible();
  await expect(summary.locator("[data-submission-message]")).toContainText("ثبت نمایشی ۲ وعده");
  await expect(saturday).toHaveAttribute("data-selection-status", "submitted");
  await expect(saturday.locator("[data-day-selection-status]")).toHaveText("ثبت‌شده");
  await expect(submit).toBeDisabled();

  await saturday.locator('[data-meal-select][data-meal-key="diet"]').check();
  await expect(saturday).toHaveAttribute("data-selection-status", "needs-update");
  await expect(submit).toBeEnabled();
  await expect(summary.locator("[data-submission-message]")).toContainText("تغییرات تازه‌ای");

  expect(errors, "خطای JavaScript در خلاصه و ثبت نمایشی نباید رخ دهد.").toEqual([]);
});

test("لغو انتخاب ثبت‌شده تا ثبت دوباره به‌عنوان تغییر معلق نمایش داده می‌شود", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const lunch = page.locator('[data-page="staff-lunch"]');
  const saturday = lunch.locator('[data-menu-day="2026-12-26"]');
  const mainMeal = saturday.locator('[data-meal-select][data-meal-key="main"]');
  const summary = lunch.locator("[data-selection-summary]");
  const submit = summary.locator("[data-submit-selections]");

  await mainMeal.check();
  await submit.click();
  await mainMeal.uncheck();

  await expect(summary.locator('[data-summary-day="2026-12-26"]')).toContainText("لغو انتخاب قبلی");
  await expect(summary.locator('[data-summary-day="2026-12-26"]')).toHaveAttribute(
    "data-summary-status",
    "cancel-pending"
  );
  await expect(submit).toBeEnabled();

  await submit.click();
  await expect(summary.locator("[data-submission-message]")).toContainText(
    "لغو انتخاب‌های قبلی"
  );
  await expect(summary.locator("[data-summary-empty]")).toBeVisible();
  await expect(submit).toBeDisabled();

  expect(errors, "خطای JavaScript در ثبت لغو انتخاب نباید رخ دهد.").toEqual([]);
});

test("روز بدون منو و روز پایان مهلت چهار ردیف غیرفعال و پیام روشن دارند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const lunch = page.locator('[data-page="staff-lunch"]');
  const expiredDay = lunch.locator('[data-menu-day="2026-12-29"]');
  const missingMenuDay = lunch.locator('[data-menu-day="2026-12-30"]');

  await expect(expiredDay).toHaveAttribute("data-deadline-passed", "true");
  await expect(expiredDay.locator("[data-meal-row]")).toHaveCount(4);
  await expect(expiredDay.locator("[data-meal-select]")).toHaveCount(4);
  await expect(expiredDay.locator("[data-meal-select]:disabled")).toHaveCount(4);
  await expect(expiredDay.locator(".staff-lunch__day-notice")).toContainText(
    "مهلت انتخاب این روز به پایان رسیده است"
  );
  await expect(expiredDay).toHaveAttribute("data-selection-status", "deadline-passed");

  await expect(missingMenuDay).toHaveAttribute("data-menu-available", "false");
  await expect(missingMenuDay.locator("[data-meal-row]")).toHaveCount(4);
  await expect(missingMenuDay.locator("[data-meal-select]")).toHaveCount(4);
  await expect(missingMenuDay.locator("[data-meal-select]:disabled")).toHaveCount(4);
  await expect(missingMenuDay.locator(".staff-lunch__day-notice")).toContainText(
    "هنوز منویی اعلام نشده است"
  );
  await expect(missingMenuDay.locator("[data-meal-name]").first()).toHaveText(
    "منو هنوز اعلام نشده است"
  );
  await expect(missingMenuDay).toHaveAttribute("data-selection-status", "no-menu");

  expect(errors, "خطای JavaScript در حالت‌های بدون منو و پایان مهلت نباید رخ دهد.").toEqual([]);
});

test("پیام‌های روزهای بسته به چک‌باکس‌های غیرفعال متصل هستند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openLunchPreview(page);

  const lunch = page.locator('[data-page="staff-lunch"]');
  const expiredDay = lunch.locator('[data-menu-day="2026-12-29"]');
  const missingMenuDay = lunch.locator('[data-menu-day="2026-12-30"]');

  const expiredInputs = expiredDay.locator("[data-meal-select]");
  const missingInputs = missingMenuDay.locator("[data-meal-select]");

  for (const input of await expiredInputs.all()) {
    await expect(input).toHaveAttribute(
      "aria-describedby",
      "staff-lunch-2026-12-29-availability-note"
    );
  }
  for (const input of await missingInputs.all()) {
    await expect(input).toHaveAttribute(
      "aria-describedby",
      "staff-lunch-2026-12-30-availability-note"
    );
  }

  await expect(expiredDay.locator("#staff-lunch-2026-12-29-availability-note")).toBeVisible();
  await expect(missingMenuDay.locator("#staff-lunch-2026-12-30-availability-note")).toBeVisible();

  expect(errors, "خطای دسترس‌پذیری پیام وضعیت روزها نباید رخ دهد.").toEqual([]);
});

test("چیدمان خلاصه و ناوبری در موبایل واکنش‌گرا و قابل استفاده با صفحه‌کلید است", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openLunchPreview(page);

  const lunch = page.locator('[data-page="staff-lunch"]');
  const previous = lunch.getByRole("button", { name: "نمایش هفته قبل" });
  const next = lunch.getByRole("button", { name: "نمایش هفته بعد" });
  const submit = lunch.locator("[data-submit-selections]");

  await previous.focus();
  await expect(previous).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();

  await next.click();
  await expect(lunch.locator("[data-menu-day]")).toHaveCount(7);
  await expect(lunch.locator("[data-menu-day]").first()).toHaveAttribute(
    "data-menu-date",
    "2027-01-02"
  );
  await expect(next).toBeDisabled();

  await lunch.locator(
    '[data-menu-day="2027-01-02"] [data-meal-select][data-meal-key="main"]'
  ).check();

  const layout = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    page: document.querySelector('[data-page="staff-lunch"]')?.scrollWidth ?? 0,
    summary: document.querySelector("[data-selection-summary]")?.scrollWidth ?? 0,
    submit: document.querySelector("[data-submit-selections]")?.getBoundingClientRect().width ?? 0
  }));

  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.page).toBeLessThanOrEqual(layout.viewport);
  expect(layout.summary).toBeLessThanOrEqual(layout.viewport);
  expect(layout.submit).toBeGreaterThan(0);

  await submit.focus();
  await expect(submit).toBeFocused();

  expect(errors, "خطای JavaScript در ممیزی نهایی موبایل و فوکوس نباید رخ دهد.").toEqual([]);
});
