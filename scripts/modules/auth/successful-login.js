/**
 * اتصال نتیجه اعتبارنامه نمایشی صحیح به نمایش قالب مشترک داخلی.
 * این ماژول فقط وضعیت نمایشی دو بخش صفحه را جابه‌جا می‌کند؛
 * احراز هویت امن یا مدیریت نشست ایجاد نمی‌کند.
 */

const LOGIN_FORM_SELECTOR = ".login-preview__form";
const LOGIN_PREVIEW_SELECTOR = ".login-preview";
const APP_SHELL_PREVIEW_SELECTOR = ".app-shell-preview";
const PASSWORD_INPUT_ID = "login-password";
const SHELL_TITLE_ID = "app-shell-preview-title";
const CREDENTIALS_CHECKED_EVENT = "isaco:demo-credentials-checked";

export function initializeSuccessfulLogin(documentRef = document) {
  const form = documentRef.querySelector(LOGIN_FORM_SELECTOR);
  const loginPreview = documentRef.querySelector(LOGIN_PREVIEW_SELECTOR);
  const appShellPreview = documentRef.querySelector(
    APP_SHELL_PREVIEW_SELECTOR
  );
  const shellMount = appShellPreview?.querySelector(
    "[data-app-shell-preview]"
  );
  const passwordInput = documentRef.getElementById(PASSWORD_INPUT_ID);
  const shellTitle = documentRef.getElementById(SHELL_TITLE_ID);

  if (
    !form ||
    !loginPreview ||
    !appShellPreview ||
    !shellMount ||
    !passwordInput ||
    !shellTitle
  ) {
    throw new Error(
      "اجزای لازم برای اتصال ورود موفق به قالب داخلی پیدا نشدند."
    );
  }

  // تا پیش از پذیرش اعتبارنامه، فقط صفحه ورود قابل مشاهده است.
  loginPreview.hidden = false;
  appShellPreview.hidden = true;

  let hasEnteredShell = false;

  function handleCredentialsChecked(event) {
    if (event.detail?.accepted !== true || hasEnteredShell) {
      return;
    }

    hasEnteredShell = true;
    passwordInput.value = "";
    loginPreview.hidden = true;
    appShellPreview.hidden = false;

    // پس از تغییر بخش قابل مشاهده، تمرکز صفحه به عنوان محتوای داخلی منتقل می‌شود.
    shellTitle.setAttribute("tabindex", "-1");
    shellTitle.focus();
  }

  form.addEventListener(
    CREDENTIALS_CHECKED_EVENT,
    handleCredentialsChecked
  );

  return form;
}
