import { test, expect } from "@playwright/test";

async function openCooperativePreview(page) {
  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await page.locator('.login-preview__form button[type="submit"]').click();

  await expect(page.locator(".app-shell")).toBeVisible();
  const pageButton = page.locator(
    '[data-preview-destination="cooperative"]'
  );
  await expect(pageButton).toBeVisible();
  await pageButton.click();
  await expect(page.locator('[data-page="consumer-cooperative"]')).toBeVisible();
}

function collectPageErrors(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("پوسته تعاونی در پیش‌نمایش و قالب مشترک نمایش داده می‌شود", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCooperativePreview(page);

  const cooperative = page.locator('[data-page="consumer-cooperative"]');
  await expect(cooperative.getByRole("heading", { name: "تعاونی مصرف" })).toBeVisible();
  await expect(cooperative.locator(".consumer-cooperative__description"))
    .toContainText("نمای کلی خریدهای نمونه");
  await expect(page.locator('[data-shell-destination="cooperative"]'))
    .toHaveAttribute("aria-current", "page");
  await expect(page.locator('.app-shell-preview__page-button[data-preview-destination="cooperative"]'))
    .toHaveAttribute("aria-pressed", "true");

  expect(errors, "نباید هنگام ساخت پوسته تعاونی خطای JavaScript رخ دهد.").toEqual([]);
});

test("چهار شاخص خلاصه خرید و اقساط با داده ساختگی معتبر نمایش داده می‌شوند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCooperativePreview(page);

  const overview = page.locator("[data-cooperative-overview]");
  await expect(overview.getByRole("heading", {
    name: "نمای کلی خریدها و اقساط"
  })).toBeVisible();
  await expect(overview.locator("[data-overview-metric]")).toHaveCount(4);

  await expect(overview.locator('[data-overview-metric="outstanding-balance"]'))
    .toContainText("مانده اقساط پرداخت‌نشده");
  await expect(overview.locator('[data-overview-metric="outstanding-balance"]'))
    .toContainText("۸٬۴۵۰٬۰۰۰ تومان");
  await expect(overview.locator('[data-overview-metric="next-installment"]'))
    .toContainText("۱٬۷۵۰٬۰۰۰ تومان");
  await expect(overview.locator('[data-overview-metric="next-installment"]'))
    .toContainText("۱۴۰۵/۱۰/۱۵");
  await expect(overview.locator('[data-overview-metric="active-purchases"]'))
    .toContainText("۲ خرید");
  await expect(overview.locator('[data-overview-metric="paid-total"]'))
    .toContainText("۵٬۲۵۰٬۰۰۰ تومان");

  expect(errors, "نباید هنگام محاسبه یا نمایش شاخص‌های تعاونی خطا رخ دهد.").toEqual([]);
});

test("سه زبانه تعاونی با عنوان و وضعیت دسترس‌پذیر ساخته می‌شوند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCooperativePreview(page);

  const navigation = page.getByRole("tablist", { name: "بخش‌های تعاونی مصرف" });
  const tabs = navigation.getByRole("tab");
  await expect(tabs).toHaveCount(3);
  await expect(tabs).toHaveText([
    "اقلام قابل دریافت",
    "خریدها و اقلام دریافتی من",
    "اقساط من"
  ]);
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(0)).toHaveAttribute("tabindex", "0");
  await expect(tabs.nth(1)).toHaveAttribute("tabindex", "-1");
  await expect(page.locator('[data-cooperative-panel="true"]'))
    .toHaveAttribute("data-active-section", "catalog");

  expect(errors, "نباید هنگام ساخت زبانه‌های تعاونی خطای JavaScript رخ دهد.").toEqual([]);
});

test("جابه‌جایی زبانه‌ها محتوای مرحله مربوط را بدون تغییر خلاصه به‌روز می‌کند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCooperativePreview(page);

  const cooperative = page.locator('[data-page="consumer-cooperative"]');
  const overview = cooperative.locator("[data-cooperative-overview]");
  const panel = cooperative.locator("[data-cooperative-panel]");
  const purchasesTab = cooperative.getByRole("tab", {
    name: "خریدها و اقلام دریافتی من"
  });
  const installmentsTab = cooperative.getByRole("tab", { name: "اقساط من" });

  await purchasesTab.click();
  await expect(purchasesTab).toHaveAttribute("aria-selected", "true");
  await expect(panel).toHaveAttribute("data-active-section", "purchases");
  await expect(panel).toContainText("R8.16 تا R8.20");
  await expect(panel).toContainText("هیچ درخواست، خرید، تحویل یا پرداخت واقعی");
  await expect(overview.locator("[data-overview-metric]")).toHaveCount(4);

  await installmentsTab.click();
  await expect(installmentsTab).toHaveAttribute("aria-selected", "true");
  await expect(panel).toHaveAttribute("data-active-section", "installments");
  await expect(panel).toContainText("R8.21 تا R8.26");

  expect(errors, "نباید هنگام جابه‌جایی زبانه‌ها خطای JavaScript رخ دهد.").toEqual([]);
});

test("ناوبری زبانه‌ها با کلیدهای صفحه‌کلید و ترتیب RTL کار می‌کند", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCooperativePreview(page);

  const tabs = page.getByRole("tablist", { name: "بخش‌های تعاونی مصرف" }).getByRole("tab");
  await tabs.nth(0).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("End");
  await expect(tabs.nth(2)).toBeFocused();
  await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("Home");
  await expect(tabs.nth(0)).toBeFocused();
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");

  expect(errors, "نباید هنگام ناوبری صفحه‌کلید خطای JavaScript رخ دهد.").toEqual([]);
});

test("چیدمان تعاونی در عرض ۳۹۰ پیکسل بدون پیمایش افقی است", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openCooperativePreview(page);

  const layout = await page.evaluate(() => {
    const cooperative = document.querySelector('[data-page="consumer-cooperative"]');
    const metrics = document.querySelector(".consumer-cooperative__metrics");
    const tabs = document.querySelector(".consumer-cooperative__tabs");
    const panel = document.querySelector(".consumer-cooperative__panel");

    return {
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      page: cooperative?.scrollWidth ?? 0,
      metrics: metrics?.scrollWidth ?? 0,
      tabs: tabs?.scrollWidth ?? 0,
      panel: panel?.scrollWidth ?? 0,
      productGrid: document.querySelector(".consumer-cooperative__product-grid")?.scrollWidth ?? 0,
      metricColumns: metrics
        ? getComputedStyle(metrics).gridTemplateColumns.trim().split(/\s+/).length
        : 0
    };
  });

  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.page).toBeLessThanOrEqual(layout.viewport);
  expect(layout.metrics).toBeLessThanOrEqual(layout.viewport);
  expect(layout.tabs).toBeLessThanOrEqual(layout.viewport);
  expect(layout.panel).toBeLessThanOrEqual(layout.viewport);
  expect(layout.productGrid).toBeLessThanOrEqual(layout.viewport);
  expect(layout.metricColumns).toBe(1);
  expect(errors, "نباید هنگام چیدمان موبایل تعاونی خطای JavaScript رخ دهد.").toEqual([]);
});

test("داده مستقل کالاها دسته، واحد، قیمت و موجودی نمونه معتبر دارد", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCooperativePreview(page);

  const panel = page.locator("[data-cooperative-panel]");
  const catalog = panel.locator("[data-cooperative-catalog]");
  const cards = catalog.locator("[data-product-card]");
  await expect(cards).toHaveCount(10);
  await expect(cards.first()).toContainText("مرغ و گوشت");
  await expect(cards.first()).toContainText("هر کیلوگرم");
  await expect(cards.first()).toContainText("۱۴۵٬۰۰۰ تومان");
  await expect(cards.first()).toContainText("موجود (نمونه)");
  await expect(cards.first()).toContainText("امکان دریافت قسطی (نمونه)");

  const unavailable = catalog.locator('[data-product-card="lentils"]');
  await expect(unavailable).toContainText("ناموجود (نمونه)");
  await expect(unavailable).toContainText("۱۶۵٬۰۰۰ تومان");
  await expect(catalog.locator("[data-catalog-count]")).toContainText("۱۰ قلم نمونه");
  expect(errors, "نباید هنگام نمایش داده کالاهای نمونه خطای JavaScript رخ دهد.").toEqual([]);
});

test("فیلتر دسته‌بندی همه دسته‌ها را با وضعیت انتخاب دسترس‌پذیر نشان می‌دهد", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCooperativePreview(page);

  const filters = page.getByRole("group", { name: "فیلتر دسته‌بندی کالاها" }).getByRole("button");
  await expect(filters).toHaveCount(6);
  await expect(filters).toHaveText([
    "همه اقلام",
    "مرغ و گوشت",
    "برنج، حبوبات و غلات",
    "روغن و سایر اقلام خوراکی",
    "مواد شوینده و بهداشتی",
    "سایر کالاهای مصرفی"
  ]);
  await expect(filters.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(filters.nth(1)).toHaveAttribute("aria-pressed", "false");
  expect(errors, "نباید هنگام ساخت فیلتر دسته‌بندی خطای JavaScript رخ دهد.").toEqual([]);
});

test("فیلتر دسته‌بندی فقط کالاهای همان گروه را نمایش می‌دهد و قابل بازگشت است", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCooperativePreview(page);

  const panel = page.locator("[data-cooperative-panel]");
  const filters = page.getByRole("group", { name: "فیلتر دسته‌بندی کالاها" });
  const cards = panel.locator("[data-product-card]");

  await filters.getByRole("button", { name: "مواد شوینده و بهداشتی" }).click();
  await expect(filters.getByRole("button", { name: "مواد شوینده و بهداشتی" })).toHaveAttribute("aria-pressed", "true");
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0)).toHaveAttribute("data-product-category", "hygiene");
  await expect(cards.nth(1)).toHaveAttribute("data-product-category", "hygiene");
  await expect(panel.locator("[data-catalog-count]")).toContainText("۲ قلم نمونه");

  await filters.getByRole("button", { name: "برنج، حبوبات و غلات" }).click();
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toHaveAttribute("data-product-category", "grains");

  await filters.getByRole("button", { name: "همه اقلام" }).click();
  await expect(cards).toHaveCount(10);
  await expect(filters.getByRole("button", { name: "همه اقلام" })).toHaveAttribute("aria-pressed", "true");
  expect(errors, "نباید هنگام فیلترکردن دسته‌ها خطای JavaScript رخ دهد.").toEqual([]);
});
