/**
 * اتصال نتیجه اعتبارنامه نمایشی صحیح به نمایش قالب مشترک داخلی.
 * این ماژول فقط وضعیت نمایشی دو بخش صفحه را جابه‌جا می‌کند؛
 * احراز هویت امن یا مدیریت نشست ایجاد نمی‌کند.
 */

const LOGIN_FORM_SELECTOR = ".login-preview__form";
const LOGIN_PREVIEW_SELECTOR = ".login-preview";
const APP_SHELL_PREVIEW_SELECTOR = ".app-shell-preview";
const PASSWORD_INPUT_ID = "login-password";
const INITIAL_PAGE_FOCUS_SELECTOR =
  '[data-page="staff-profile"] .staff-profile__summary';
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
  const initialPageFocus = documentRef.querySelector(
    INITIAL_PAGE_FOCUS_SELECTOR
  );

  if (
    !form ||
    !loginPreview ||
    !appShellPreview ||
    !shellMount ||
    !passwordInput ||
    !initialPageFocus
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

    // پس از تغییر بخش قابل مشاهده، تمرکز صفحه به خلاصه محتوای داخلی منتقل می‌شود.
    initialPageFocus.focus();
  }

  form.addEventListener(
    CREDENTIALS_CHECKED_EVENT,
    handleCredentialsChecked
  );

  return form;
}
