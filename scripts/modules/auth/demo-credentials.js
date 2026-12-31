/**
 * اعتبارسنجی دقیق اعتبارنامه نمایشی و پیام خطای عمومی ISACO.
 * این ماژول صرفاً رفتار نمایشی سمت کاربر است و احراز هویت امن محسوب نمی‌شود.
 */

const LOGIN_FORM_SELECTOR = ".login-preview__form";
const USERNAME_INPUT_ID = "login-username";
const PASSWORD_INPUT_ID = "login-password";
const STATUS_NOTE_ID = "login-preview-note";
const FIELDS_VALID_EVENT = "isaco:login-fields-valid";
const CREDENTIALS_CHECKED_EVENT = "isaco:demo-credentials-checked";

const DEMO_USERNAME = "1";
const DEMO_PASSWORD = "1";
const INVALID_CREDENTIALS_MESSAGE =
  "نام کاربری یا رمز عبور اشتباه است.";

const INITIAL_STATUS = {
  title: "نسخه نمایشی سامانه",
  message:
    "کنترل فیلدهای خالی و اعتبارنامه نمایشی انجام می‌شود؛ انتقال به بخش داخلی در مرحله بعد انجام خواهد شد.",
  marker: "i"
};

export function areDemoCredentialsValid(username, password) {
  return username === DEMO_USERNAME && password === DEMO_PASSWORD;
}

export function initializeDemoCredentialsValidation(documentRef = document) {
  const form = documentRef.querySelector(LOGIN_FORM_SELECTOR);
  const usernameInput = documentRef.getElementById(USERNAME_INPUT_ID);
  const passwordInput = documentRef.getElementById(PASSWORD_INPUT_ID);
  const statusNote = documentRef.getElementById(STATUS_NOTE_ID);

  if (!form || !usernameInput || !passwordInput || !statusNote) {
    throw new Error("اجزای لازم برای بررسی اعتبارنامه نمایشی پیدا نشدند.");
  }

  const statusTitle = statusNote.querySelector(".status-message__title");
  const statusText = statusNote.querySelector(".status-message__text");
  const statusMarker = statusNote.querySelector(".status-message__marker");

  if (!statusTitle || !statusText || !statusMarker) {
    throw new Error("اجزای پیام وضعیت صفحه ورود پیدا نشدند.");
  }

  const CustomEventConstructor =
    documentRef.defaultView?.CustomEvent ?? CustomEvent;

  form.dataset.demoCredentialsValid = "false";
  form.dataset.demoCredentialsChecked = "false";

  function clearCredentialError() {
    statusNote.classList.remove("status-message--error");
    statusNote.classList.add("status-message--info");
    statusNote.setAttribute("role", "status");
    statusNote.setAttribute("aria-live", "polite");
    statusTitle.textContent = INITIAL_STATUS.title;
    statusText.textContent = INITIAL_STATUS.message;
    statusMarker.textContent = INITIAL_STATUS.marker;
  }

  function showCredentialError() {
    statusNote.classList.remove("status-message--info");
    statusNote.classList.add("status-message--error");
    statusNote.setAttribute("role", "alert");
    statusNote.setAttribute("aria-live", "assertive");
    statusTitle.textContent = "ورود ناموفق";
    statusText.textContent = INVALID_CREDENTIALS_MESSAGE;
    statusMarker.textContent = "!";
  }

  function resetCredentialResult() {
    form.dataset.demoCredentialsValid = "false";

    if (form.dataset.demoCredentialsChecked === "true") {
      clearCredentialError();
      form.dataset.demoCredentialsChecked = "false";
    }
  }

  function checkCredentials() {
    const accepted = areDemoCredentialsValid(
      usernameInput.value,
      passwordInput.value
    );

    form.dataset.demoCredentialsValid = String(accepted);
    form.dataset.demoCredentialsChecked = "true";

    if (accepted) {
      clearCredentialError();
    } else {
      showCredentialError();
    }

    form.dispatchEvent(
      new CustomEventConstructor(CREDENTIALS_CHECKED_EVENT, {
        detail: { accepted }
      })
    );
  }

  form.addEventListener(FIELDS_VALID_EVENT, checkCredentials);
  usernameInput.addEventListener("input", resetCredentialResult);
  passwordInput.addEventListener("input", resetCredentialResult);

  return form;
}
