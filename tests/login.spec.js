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
  // هدر برنامه و عنوان خود صفحه متن یکسان دارند؛ عنوان یکتای محتوای صفحه هدف است.
  await expect(page.locator("#staff-profile-title")).toBeVisible();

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
    await expect(page.locator("#login-preview-note")).toContainText(
      "نام کاربری یا رمز عبور اشتباه است."
    );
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
    await expect(page.locator("#login-preview-note")).toContainText(
      scenario.message
    );
    expect(errors, "خطای JavaScript نباید در اعتبارسنجی فیلد خالی رخ دهد.")
      .toEqual([]);
  });
}
