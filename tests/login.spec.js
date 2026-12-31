import { expect, test } from "@playwright/test";

const successScenarios = [
  { name: "لاتین با کلیک", username: "1", password: "1", submit: "click" },
  { name: "فارسی با کلیک", username: "۱", password: "۱", submit: "click" },
  { name: "عربی با کلیک", username: "١", password: "١", submit: "click" },
  { name: "لاتین با کلید Enter", username: "1", password: "1", submit: "enter" }
];

function collectJavaScriptErrors(page) {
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

async function submitLogin(page, method) {
  if (method === "enter") {
    await page.locator("#login-password").press("Enter");
    return;
  }

  await page.getByRole("button", { name: "ورود به سامانه" }).click();
}

async function expectSuccessfulLogin(page) {
  await expect(page.locator(".login-preview")).toBeHidden();
  await expect(page.locator(".app-shell-preview")).toBeVisible();
  await expect(page.locator("[data-shell-user-name]")).toHaveText(
    "علیرضا ممقانیان"
  );
  await expect(page.locator("[data-shell-user-personnel-number]"))
    .toHaveText("شماره پرسنلی: IS-2048");
  await expect(page.locator(".staff-profile__header")).toHaveCount(0);
  await expect(page.locator(".staff-profile__demo-notice")).toHaveCount(0);
  await expect(page.locator(".app-shell-preview > .status-message"))
    .toHaveCount(0);
  await expect(page.locator(".app-shell-preview__intro")).toHaveCount(0);
  await expect(page.locator(".staff-profile__summary")).toBeFocused();

  // ساخت تمام آیکون‌های نوار پایین باید در زمان مقداردهی قالب بدون خطا انجام شود.
  await expect(
    page.locator('[data-shell-destination="cooperative"] svg path')
  ).toHaveCount(5);
}

async function expectLoginRejected(page) {
  await expect(page.locator(".login-preview")).toBeVisible();
  await expect(page.locator(".app-shell-preview")).toBeHidden();
}

for (const scenario of successScenarios) {
  test(`ورود موفق با ${scenario.name}`, async ({ page }) => {
    const errors = collectJavaScriptErrors(page);

    await page.goto("/");
    await expect(page.locator(".login-preview")).toBeVisible();
    await expect(page.locator(".app-shell-preview")).toBeHidden();

    await page.locator("#login-username").fill(scenario.username);
    await page.locator("#login-password").fill(scenario.password);
    await submitLogin(page, scenario.submit);

    await expectSuccessfulLogin(page);
    expect(errors, "خطای JavaScript نباید هنگام ورود رخ دهد.").toEqual([]);
  });
}

test("صفحه ورود بدون متن راهنما و اعتبارنامه نمایشی نمایش داده می‌شود", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator(".login-preview__card-footer")).toHaveCount(0);
  await expect(page.locator(".login-preview__forgot")).toHaveCount(0);
  await expect(page.locator(".login-preview__subtitle")).toHaveCount(0);
  await expect(page.locator(".login-preview__card-header p")).toHaveCount(0);
  await expect(page.locator("#login-preview-note")).toBeHidden();
  const passwordToggle = page.locator(".login-preview__password-toggle");
  await expect(passwordToggle.locator("svg")).toBeVisible();
  const toggleIsInsidePasswordField = await page.locator("#login-password")
    .evaluate((input) => {
      const inputBox = input.getBoundingClientRect();
      const toggleBox = input.parentElement
        .querySelector(".login-preview__password-toggle")
        .getBoundingClientRect();

      return (
        toggleBox.left >= inputBox.left &&
        toggleBox.right <= inputBox.right &&
        toggleBox.top >= inputBox.top &&
        toggleBox.bottom <= inputBox.bottom
      );
    });
  expect(toggleIsInsidePasswordField).toBe(true);
  await passwordToggle.click();
  await expect(page.locator("#login-password")).toHaveAttribute("type", "text");
  await expect(passwordToggle).toHaveAttribute("aria-pressed", "true");
  await expect(passwordToggle).toHaveAccessibleName("مخفی‌سازی رمز عبور");
  await expect(passwordToggle.locator("svg")).toBeVisible();
  await expect(page.locator("#login-preview-note")).toHaveAttribute(
    "aria-live",
    "polite"
  );
});

test("پیام‌های خطای ورود باعث جابه‌جایی کارت نمی‌شوند", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");

  const card = page.locator(".login-preview__card");
  const initialCardBox = await card.boundingBox();
  await page.getByRole("button", { name: "ورود به سامانه" }).click();

  await expect(page.locator("#login-preview-note")).toBeVisible();
  await expect(page.locator("#login-username-error")).toBeVisible();
  await expect(page.locator("#login-password-error")).toBeVisible();
  expect(await card.boundingBox()).toMatchObject({
    x: initialCardBox.x,
    y: initialCardBox.y,
    width: initialCardBox.width,
    height: initialCardBox.height
  });
});

test("نوار پنج‌گزینه‌ای در بالای صفحه ثابت می‌ماند", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const navigation = page.locator("[data-shell-bottom-nav]");
  await expect(navigation).toBeVisible();
  await expect(navigation.locator("[data-shell-destination]")).toHaveCount(5);
  await expect.poll(() =>
    navigation.evaluate((element) => getComputedStyle(element).position)
  ).toBe("sticky");

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect.poll(async () => (await navigation.boundingBox())?.y ?? 999)
    .toBeLessThanOrEqual(1);

  expect(errors, "خطای JavaScript نباید هنگام پیمایش رخ دهد.").toEqual([]);
});

test("پنج مقصد از منوی آیکونی قابل انتخاب هستند", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);
  const destinations = [
    { id: "staff-profile", content: '[data-page="staff-profile"]' },
    { id: "clothing", content: '[data-page="clothing-sizes"]' },
    { id: "meals", content: '[data-page="staff-lunch"]' },
    { id: "cooperative", content: '[data-page="consumer-cooperative"]' },
    { id: "time-records", content: '[data-page="time-records"]' }
  ];

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);
  await expect(page.locator(".app-shell-preview__page-switcher")).toHaveCount(0);

  for (const destination of destinations) {
    const navigationItem = page.locator(
      `[data-shell-destination="${destination.id}"]`
    );
    const navigationButton = navigationItem.locator(
      "[data-shell-navigation-button]"
    );

    await navigationButton.click();
    await expect(navigationItem).toHaveAttribute("aria-current", "page");
    await expect(page.locator(destination.content)).toBeVisible();
  }

  await expect(
    page.locator('[data-shell-navigation-button="time-records"]')
  ).toBeEnabled();
  expect(errors, "خطای JavaScript نباید هنگام جابه‌جایی صفحه رخ دهد.").toEqual([]);
});

test("کارت اطلاعات بانکی با چهار فیلد و مقادیر حساس پوشیده نمایش داده می‌شود", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const banking = page.locator('[data-profile-section="banking"]');
  await expect(banking).toBeVisible();
  await expect(banking.locator("dt")).toHaveText([
    "نام بانک",
    "شماره حساب",
    "شماره شبا",
    "نام صاحب حساب"
  ]);
  await expect(banking.locator('[data-sensitive-field="true"]')).toHaveCount(2);
  await expect(banking.locator("dd").nth(1)).toHaveText("••••••••••••۹۰۱۲");
  await expect(banking.locator("dd").nth(2)).toHaveText(
    "IR•• •••• •••• •••• •••• •••• ••00"
  );

  expect(errors, "خطای JavaScript نباید هنگام نمایش اطلاعات بانکی رخ دهد.")
    .toEqual([]);
});

test("خلاصه حقوق و مزایا با دوره و جمع مبالغ نمونه نمایش داده می‌شود", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const compensation = page.locator('[data-profile-section="compensation"]');
  await expect(compensation).toBeVisible();
  await expect(compensation.getByRole("heading", { name: "حقوق و مزایا" }))
    .toBeVisible();
  await expect(compensation.locator(".staff-profile__compensation-notice"))
    .toContainText("کاملاً ساختگی");

  const summary = compensation.locator(".staff-profile__compensation-summary");
  await expect(summary.locator(".staff-profile__field-label")).toHaveText([
    "دوره پرداخت",
    "جمع پرداختی‌ها",
    "جمع کسورات",
    "خالص پرداختی"
  ]);
  await expect(summary.locator(".staff-profile__field-value")).toHaveText([
    "آذر ۱۴۰۵",
    "۳۵٬۶۵۰٬۰۰۰ تومان",
    "۵٬۰۵۰٬۰۰۰ تومان",
    "۳۰٬۶۰۰٬۰۰۰ تومان"
  ]);

  const details = compensation.locator(".staff-profile__compensation-details");
  const toggle = compensation.locator(".staff-profile__compensation-toggle");
  await expect(details).toBeHidden();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(details).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");

  expect(errors, "خطای JavaScript نباید هنگام نمایش خلاصه حقوق رخ دهد.")
    .toEqual([]);
});

test("تفکیک پرداختی‌ها و کسورات با تغییر دوره حقوق به‌روز می‌شود", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const compensation = page.locator('[data-profile-section="compensation"]');
  await compensation.getByRole("button", { name: "مشاهده جزئیات حقوق" }).click();

  const details = compensation.locator(".staff-profile__compensation-details");
  const periodSelect = details.locator("#staff-profile-compensation-period");
  const tables = details.locator(".staff-profile__amount-table");

  await expect(periodSelect).toHaveValue("1405-09");
  await expect(details.locator(".staff-profile__payment-date"))
    .toHaveText("تاریخ پرداخت نمونه: ۱۴۰۵/۰۹/۳۰");
  await expect(tables).toHaveCount(2);
  await expect(tables.nth(0).locator("tbody tr")).toHaveCount(5);
  await expect(tables.nth(1).locator("tbody tr")).toHaveCount(4);
  await expect(tables.nth(0).locator("tfoot td")).toHaveText("۳۵٬۶۵۰٬۰۰۰");
  await expect(tables.nth(1).locator("tfoot td")).toHaveText("۵٬۰۵۰٬۰۰۰");

  await periodSelect.selectOption("1405-08");
  await expect(details.locator(".staff-profile__payment-date"))
    .toHaveText("تاریخ پرداخت نمونه: ۱۴۰۵/۰۸/۳۰");
  await expect(tables.nth(0).locator("tfoot td")).toHaveText("۳۴٬۶۰۰٬۰۰۰");
  await expect(tables.nth(1).locator("tfoot td")).toHaveText("۴٬۸۹۰٬۰۰۰");
  await expect(
    compensation.locator(".staff-profile__compensation-summary .staff-profile__field-value").nth(3)
  ).toHaveText("۲۹٬۷۱۰٬۰۰۰ تومان");

  expect(errors, "خطای JavaScript نباید هنگام تغییر دوره حقوق رخ دهد.")
    .toEqual([]);
});

test("فیلدهای حساس فقط با اقدام کاربر آشکار و دوباره پوشیده می‌شوند", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  await expect(page.locator('[data-sensitive-field="true"]')).toHaveCount(6);

  const nationalCode = page
    .locator('[data-profile-section="identity"] .staff-profile__detail')
    .filter({ has: page.getByText("کد ملی", { exact: true }) });
  const value = nationalCode.locator(".staff-profile__field-value");
  const revealButton = nationalCode.getByRole("button", {
    name: "نمایش کد ملی"
  });

  await expect(value).toHaveText("••••••۵۶۷۸");
  await expect(revealButton).toHaveAttribute("aria-pressed", "false");

  await revealButton.click();
  await expect(value).toHaveText("۰۰۱۲۳۴۵۶۷۸");
  await expect(
    nationalCode.getByRole("button", { name: "پنهان‌سازی کد ملی" })
  ).toHaveAttribute("aria-pressed", "true");

  await nationalCode.getByRole("button", { name: "پنهان‌سازی کد ملی" }).click();
  await expect(value).toHaveText("••••••۵۶۷۸");
  await expect(revealButton).toHaveAttribute("aria-pressed", "false");

  expect(errors, "خطای JavaScript نباید هنگام آشکارسازی اطلاعات حساس رخ دهد.")
    .toEqual([]);
});

const invalidCredentialScenarios = [
  { name: "نام کاربری نادرست", username: "2", password: "1" },
  { name: "رمز عبور نادرست", username: "1", password: "2" }
];

for (const scenario of invalidCredentialScenarios) {
  test(`جلوگیری از ورود با ${scenario.name}`, async ({ page }) => {
    const errors = collectJavaScriptErrors(page);

    await page.goto("/");
    await page.locator("#login-username").fill(scenario.username);
    await page.locator("#login-password").fill(scenario.password);
    await submitLogin(page, "click");

    await expectLoginRejected(page);
    const statusNote = page.locator("#login-preview-note");
    await expect(statusNote).toBeVisible();
    await expect(statusNote).toContainText(
      "نام کاربری یا رمز عبور اشتباه است."
    );
    await page.locator("#login-username").fill("1");
    await expect(statusNote).toBeHidden();
    expect(errors, "خطای JavaScript نباید در ورود ناموفق رخ دهد.").toEqual([]);
  });
}

const emptyFieldScenarios = [
  {
    name: "هر دو فیلد خالی",
    username: "",
    password: "",
    message: "لطفاً نام کاربری و رمز عبور را وارد کنید."
  },
  {
    name: "نام کاربری خالی",
    username: "",
    password: "1",
    message: "لطفاً نام کاربری را وارد کنید."
  },
  {
    name: "رمز عبور خالی",
    username: "1",
    password: "",
    message: "لطفاً رمز عبور را وارد کنید."
  }
];

for (const scenario of emptyFieldScenarios) {
  test(`جلوگیری از ورود با ${scenario.name}`, async ({ page }) => {
    const errors = collectJavaScriptErrors(page);

    await page.goto("/");
    await page.locator("#login-username").fill(scenario.username);
    await page.locator("#login-password").fill(scenario.password);
    await submitLogin(page, "click");

    await expectLoginRejected(page);
    const statusNote = page.locator("#login-preview-note");
    await expect(statusNote).toBeVisible();
    await expect(statusNote).toContainText(scenario.message);
    expect(errors, "خطای JavaScript نباید در اعتبارسنجی فیلد خالی رخ دهد.")
      .toEqual([]);
  });
}


test("فهرست احکام به ترتیب جدیدترین و جزئیات حکم انتخاب‌شده نمایش داده می‌شود", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const orders = page.locator('[data-profile-section="orders"]');
  await expect(orders.getByRole("heading", { name: "احکام کارگزینی" }))
    .toBeVisible();
  const list = orders.getByRole("list", { name: "فهرست احکام کارگزینی از جدیدترین" });
  await expect(list.getByRole("listitem")).toHaveCount(3);

  const latest = list.locator('[data-order-id="order-1405-09"]');
  const previous = list.locator('[data-order-id="order-1405-06"]');
  await expect(latest).toHaveAttribute("aria-pressed", "true");
  await expect(previous).toHaveAttribute("aria-pressed", "false");
  await expect(orders.locator(".staff-profile__order-detail"))
    .toContainText("۱۴۰۵/۰۹/۱۵");
  await expect(orders.locator(".staff-profile__order-fields dt")).toHaveText([
    "شماره حکم",
    "تاریخ صدور",
    "تاریخ اجرا",
    "عنوان شغل",
    "پست سازمانی",
    "واحد سازمانی",
    "محل خدمت",
    "گروه و طبقه شغلی",
    "نوع استخدام",
    "وضعیت حکم"
  ]);

  await previous.click();
  await expect(previous).toHaveAttribute("aria-pressed", "true");
  await expect(latest).toHaveAttribute("aria-pressed", "false");
  await expect(orders.locator(".staff-profile__order-fields dd").nth(1))
    .toHaveText("۱۴۰۵/۰۶/۰۱");
  await expect(orders.locator(".staff-profile__order-fields dd").nth(4))
    .toHaveText("کارشناس پشتیبانی سامانه‌ها");

  expect(errors, "خطای JavaScript نباید هنگام انتخاب حکم رخ دهد.").toEqual([]);
});

test("ممیزی یکپارچه صفحه: شش گروه اطلاعاتی و پوشیدگی پیش‌فرض شش فیلد حساس", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const profile = page.locator(".staff-profile");
  await expect(profile.locator("[data-profile-section]")).toHaveCount(6);
  await expect(profile.locator("[data-profile-section] h3")).toHaveText([
    "اطلاعات هویتی",
    "اطلاعات استخدامی و سازمانی",
    "اطلاعات تماس",
    "اطلاعات بانکی",
    "حقوق و مزایا",
    "احکام کارگزینی"
  ]);
  await expect(profile.locator('[data-sensitive-field="true"]')).toHaveCount(6);

  const sensitiveFields = profile.locator('[data-sensitive-field="true"]');
  for (let index = 0; index < 6; index += 1) {
    const field = sensitiveFields.nth(index);
    await expect(field.locator("dd")).toContainText("•");
    await expect(field.locator("button[data-sensitive-toggle]"))
      .toHaveAttribute("aria-pressed", "false");
  }

  await expect(
    profile.locator(".staff-profile__compensation-details")
  ).toBeHidden();
  await expect(
    profile.locator(".staff-profile__orders-notice")
  ).toContainText("ساختگی");

  expect(errors, "خطای JavaScript نباید هنگام نمایش کل پروفایل رخ دهد.")
    .toEqual([]);
});

test("ممیزی واکنش‌گرایی پروفایل در موبایل بدون پیمایش افقی", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const layout = await page.evaluate(() => {
    const gridColumnCount = (selector) => {
      const element = document.querySelector(selector);
      if (!element) {
        return 0;
      }

      return getComputedStyle(element).gridTemplateColumns
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    };

    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      profileColumns: gridColumnCount(".staff-profile"),
      orderColumns: gridColumnCount(".staff-profile__order-fields"),
      detailColumns: gridColumnCount(
        '[data-profile-section="identity"] .staff-profile__details'
      ),
      compensationColumns: gridColumnCount(
        ".staff-profile__compensation-summary"
      )
    };
  });

  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.profileColumns).toBe(1);
  expect(layout.orderColumns).toBe(1);
  expect(layout.detailColumns).toBe(2);
  expect(layout.compensationColumns).toBe(2);
  expect(errors, "خطای JavaScript نباید در چیدمان موبایل رخ دهد.").toEqual([]);
});

test("خلاصه پرسنل در دسکتاپ فشرده است و گروه‌ها در دو ستون قرار می‌گیرند", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const profile = page.locator(".staff-profile");
  const layout = await profile.evaluate((element) => {
    const summary = element.querySelector(".staff-profile__summary");
    const fields = element.querySelector(".staff-profile__fields");
    const columns = (target) =>
      getComputedStyle(target).gridTemplateColumns
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    return {
      profileColumns: columns(element),
      summaryColumns: columns(summary),
      summaryFieldCount: fields.querySelectorAll(".staff-profile__field").length
    };
  });

  expect(layout.profileColumns).toBe(2);
  expect(layout.summaryColumns).toBe(3);
  expect(layout.summaryFieldCount).toBe(2);
  await expect(
    profile.locator('[data-profile-section="identity"]')
  ).toBeVisible();
  await expect(
    profile.locator('[data-profile-section="compensation"]')
  ).toBeVisible();
  await expect(profile.locator('[data-profile-section="orders"]'))
    .toBeVisible();

  expect(errors, "خطای JavaScript نباید در چیدمان فشرده پروفایل رخ دهد.")
    .toEqual([]);
});

test("صفحه سایز البسه ۱۳ قلم مستقل و ۹ گزینه از S تا 6XL دارد", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  await page.locator('[data-shell-navigation-button="clothing"]').click();

  const clothing = page.locator('[data-page="clothing-sizes"]');
  await expect(clothing).toHaveAttribute(
    "aria-label",
    "مشخصات سایز البسه پرسنل"
  );
  await expect(clothing.locator(".clothing-sizes__header")).toBeVisible();
  await expect(clothing.locator(".clothing-sizes__notice"))
    .toContainText("اختیاری است");

  const rows = clothing.locator("[data-clothing-item]");
  await expect(rows).toHaveCount(13);
  await expect(rows.locator("legend")).toHaveText([
    "بادگیر زمستانی",
    "لباس گرم دو تکه",
    "کاپشن اداری",
    "شلوار کارگری",
    "تیشرت کارگری",
    "کاپشن نمایندگی",
    "کاپشن فروشگاه",
    "شلوار کارگری نمایندگی و فروشگاه",
    "تیشرت کارگری نمایندگی و فروشگاه",
    "کاپشن زمستانی نمایندگی و فروشگاه",
    "مانتو بانوان - ستادی",
    "مانتو بانوان - فروشگاه",
    "مانتو بانوان - نمایندگی"
  ]);

  for (let index = 0; index < 13; index += 1) {
    await expect(rows.nth(index).locator('input[type="radio"]')).toHaveCount(9);
    await expect(rows.nth(index).locator('input[type="radio"]').first())
      .toHaveAttribute("name", `clothing-size-${await rows.nth(index).getAttribute("data-clothing-item")}`);
  }

  await expect(rows.first().locator('input[type="radio"]').first())
    .toHaveAttribute("value", "S");
  await expect(rows.first().locator('input[type="radio"]').last())
    .toHaveAttribute("value", "6XL");

  expect(errors, "خطای JavaScript نباید هنگام ساخت صفحه سایز البسه رخ دهد.")
    .toEqual([]);
});

test("انتخاب هر قلم لباس مستقل است و تغییر سایز یک ردیف انتخاب ردیف دیگر را حفظ می‌کند", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);
  await page.locator('[data-shell-navigation-button="clothing"]').click();

  const clothing = page.locator('[data-page="clothing-sizes"]');
  const rows = clothing.locator("[data-clothing-item]");
  const firstRow = rows.nth(0);
  const secondRow = rows.nth(1);

  await firstRow.getByText("S", { exact: true }).click();
  await secondRow.getByText("6XL", { exact: true }).click();
  await firstRow.getByText("M", { exact: true }).click();

  await expect(firstRow.locator('input[value="M"]')).toBeChecked();
  await expect(firstRow.locator('input[value="S"]')).not.toBeChecked();
  await expect(secondRow.locator('input[value="6XL"]')).toBeChecked();
  await expect(clothing.locator(".clothing-sizes__selection-count"))
    .toHaveText("۲ از ۱۳ قلم انتخاب شده");
  await expect(clothing.locator(".clothing-sizes__summary-item")).toHaveCount(2);
  await expect(clothing.locator(".clothing-sizes__summary-name")).toHaveText([
    "بادگیر زمستانی",
    "لباس گرم دو تکه"
  ]);
  await expect(clothing.locator(".clothing-sizes__summary-size")).toHaveText([
    "M",
    "6XL"
  ]);

  expect(errors, "خطای JavaScript نباید هنگام انتخاب مستقل سایزها رخ دهد.")
    .toEqual([]);
});

test("انتخاب‌ها ثبت، پاک و به آخرین ثبت نمایشی بازگردانده می‌شوند", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);
  await page.locator('[data-shell-navigation-button="clothing"]').click();

  const clothing = page.locator('[data-page="clothing-sizes"]');
  const save = clothing.locator("[data-clothing-save]");
  await expect(save).toBeDisabled();
  await expect(clothing.locator("[data-clothing-summary-empty]"))
    .toBeVisible();
  await expect(clothing.locator(".clothing-sizes__selection-count"))
    .toHaveText("۰ از ۱۳ قلم انتخاب شده");
  await expect(clothing.locator("[data-clothing-clear-all]")).toBeHidden();
  await expect(clothing.locator("[data-clothing-restore]")).toBeHidden();

  const officeCoat = clothing.locator('[data-clothing-item="office-coat"]');
  await officeCoat.getByText("XL", { exact: true }).click();
  await expect(save).toBeEnabled();
  await expect(clothing.locator(".clothing-sizes__summary-item")).toHaveCount(1);
  await expect(clothing.locator("[data-clothing-change-status]"))
    .toHaveText("تغییر ثبت‌نشده دارید.");
  await expect(officeCoat.locator("[data-clothing-clear-item]")).toBeVisible();
  await save.click();
  await expect(clothing.locator("[data-clothing-save-status]"))
    .toContainText("ثبت نمایشی شد");
  await expect(clothing.locator("[data-clothing-save-status]"))
    .toContainText("پس از بارگذاری مجدد ذخیره نمی‌شوند");
  await expect(save).toBeDisabled();
  await expect(clothing.locator("[data-clothing-change-status]"))
    .toContainText("مطابقت دارند");
  await expect(save).toHaveText("ثبت شد");

  await officeCoat.getByText("M", { exact: true }).click();
  await expect(save).toBeEnabled();
  await expect(save).toHaveText("ثبت تغییرات");
  await expect(clothing.locator("[data-clothing-restore]")).toBeVisible();
  await officeCoat.locator("[data-clothing-clear-item]").click();
  await expect(officeCoat.locator('input[type="radio"]:checked')).toHaveCount(0);
  await expect(clothing.locator(".clothing-sizes__summary-item")).toHaveCount(0);

  await clothing.locator("[data-clothing-restore]").click();
  await expect(officeCoat.locator('input[value="XL"]')).toBeChecked();
  await expect(save).toBeDisabled();
  await expect(clothing.locator("[data-clothing-save-status]"))
    .toHaveText("انتخاب‌ها به آخرین ثبت نمایشی بازگردانده شدند.");

  await clothing.locator("[data-clothing-clear-all]").click();
  await expect(clothing.locator(".clothing-sizes__selection-count"))
    .toHaveText("۰ از ۱۳ قلم انتخاب شده");
  await expect(save).toBeEnabled();
  await save.click();
  await expect(save).toBeDisabled();
  await expect(clothing.locator("[data-clothing-summary-empty]")).toBeVisible();

  expect(errors, "خطای JavaScript نباید هنگام ثبت نمایشی سایزها رخ دهد.")
    .toEqual([]);
});

test("پیش‌نمایش بین صفحات جابه‌جا می‌شود و انتخاب سایز را حفظ می‌کند؛ چیدمان موبایل تک‌ستونه است", async ({ page }) => {
  const errors = collectJavaScriptErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/");
  await page.locator("#login-username").fill("1");
  await page.locator("#login-password").fill("1");
  await submitLogin(page, "click");
  await expectSuccessfulLogin(page);

  const clothingButton = page.getByRole("button", {
    name: "سایز البسه",
    exact: true
  });
  const staffButton = page.getByRole("button", {
    name: "مشخصات پرسنل",
    exact: true
  });

  await clothingButton.click();
  const clothing = page.locator('[data-page="clothing-sizes"]');
  const firstRow = clothing.locator('[data-clothing-item="winter-windbreaker"]');
  await firstRow.getByText("2XL", { exact: true }).click();

  const layout = await page.evaluate(() => {
    const columns = (selector) => {
      const element = document.querySelector(selector);
      return element
        ? getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length
        : 0;
    };

    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      itemColumns: columns(".clothing-sizes__list"),
      sizeColumns: columns(".clothing-sizes__options"),
      itemNameAboveOptions: (() => {
        const name = document.querySelector(".clothing-sizes__item-name");
        const options = document.querySelector(".clothing-sizes__options");
        return name.getBoundingClientRect().bottom <= options.getBoundingClientRect().top;
      })(),
      itemNameCentered: (() => {
        const name = document.querySelector(".clothing-sizes__item-name");
        const item = document.querySelector(".clothing-sizes__item");
        const nameRect = name.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        return Math.abs(
          (nameRect.left + nameRect.width / 2) -
          (itemRect.left + itemRect.width / 2)
        ) < 2;
      })()
    };
  });

  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.itemColumns).toBe(1);
  expect(layout.sizeColumns).toBe(9);
  expect(layout.itemNameAboveOptions).toBe(true);
  expect(layout.itemNameCentered).toBe(true);

  await page.setViewportSize({ width: 320, height: 844 });
  const narrowLayout = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    sizeColumns: getComputedStyle(
      document.querySelector(".clothing-sizes__options")
    ).gridTemplateColumns.trim().split(/\s+/).length,
    sizeLabelsFit: Array.from(
      document.querySelectorAll(".clothing-sizes__option-label")
    ).every((label) => label.scrollWidth <= label.clientWidth)
  }));
  expect(narrowLayout.documentWidth).toBeLessThanOrEqual(narrowLayout.viewportWidth);
  expect(narrowLayout.sizeColumns).toBe(9);
  expect(narrowLayout.sizeLabelsFit).toBe(true);

  const dismissedDialogs = [];
  page.once("dialog", async (dialog) => {
    dismissedDialogs.push(dialog.message());
    await dialog.dismiss();
  });
  await staffButton.click();
  await expect(page.locator('[data-page="clothing-sizes"]')).toBeVisible();
  expect(dismissedDialogs).toHaveLength(1);

  page.once("dialog", (dialog) => dialog.accept());
  await staffButton.click();
  await expect(page.locator('[data-page="staff-profile"]')).toBeVisible();
  await expect(page.locator('[data-shell-destination="staff-profile"]'))
    .toHaveAttribute("aria-current", "page");
  await expect(page.locator('[data-shell-destination="clothing"]'))
    .not.toHaveAttribute("aria-current");

  await clothingButton.click();
  await expect(firstRow.locator('input[value="2XL"]')).toBeChecked();
  await expect(
    page.locator('[data-shell-destination="clothing"][aria-current="page"]')
  ).toBeVisible();

  expect(errors, "خطای JavaScript نباید هنگام جابه‌جایی صفحات پیش‌نمایش رخ دهد.")
    .toEqual([]);
});
