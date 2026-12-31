/**
 * اعتبارسنجی مستقل خالی‌نبودن فیلدهای صفحه ورود نمایشی ISACO.
 * این ماژول فقط خطاهای فیلد خالی را بررسی و در صورت معتبر بودن فرم،
 * رویداد داخلی isaco:login-fields-valid را برای مرحله بعد صادر می‌کند.
 */

const LOGIN_FORM_SELECTOR = ".login-preview__form";
const USERNAME_INPUT_ID = "login-username";
const PASSWORD_INPUT_ID = "login-password";
const USERNAME_ERROR_ID = "login-username-error";
const PASSWORD_ERROR_ID = "login-password-error";
const STATUS_NOTE_ID = "login-preview-note";
const FIELDS_VALID_EVENT = "isaco:login-fields-valid";

const INITIAL_STATUS = {
  title: "نسخه نمایشی سامانه",
  message:
    "ورود نمایشی با اعتبارنامه ثابت بررسی می‌شود؛ پس از ورود صحیح، قالب داخلی سامانه نمایش داده خواهد شد.",
  marker: "i"
};

const EMPTY_FIELD_MESSAGES = {
  username: "لطفاً نام کاربری را وارد کنید.",
  password: "لطفاً رمز عبور را وارد کنید.",
  both: "لطفاً نام کاربری و رمز عبور را وارد کنید."
};

export function initializeEmptyFieldValidation(documentRef = document) {
  const form = documentRef.querySelector(LOGIN_FORM_SELECTOR);
  const usernameInput = documentRef.getElementById(USERNAME_INPUT_ID);
  const passwordInput = documentRef.getElementById(PASSWORD_INPUT_ID);
  const usernameError = documentRef.getElementById(USERNAME_ERROR_ID);
  const passwordError = documentRef.getElementById(PASSWORD_ERROR_ID);
  const statusNote = documentRef.getElementById(STATUS_NOTE_ID);

  if (
    !form ||
    !usernameInput ||
    !passwordInput ||
    !usernameError ||
    !passwordError ||
    !statusNote
  ) {
    throw new Error("اجزای لازم برای بررسی فیلدهای خالی صفحه ورود پیدا نشدند.");
  }

  const statusTitle = statusNote.querySelector(".status-message__title");
  const statusText = statusNote.querySelector(".status-message__text");
  const statusMarker = statusNote.querySelector(".status-message__marker");

  if (!statusTitle || !statusText || !statusMarker) {
    throw new Error("اجزای پیام وضعیت صفحه ورود پیدا نشدند.");
  }

  const CustomEventConstructor =
    documentRef.defaultView?.CustomEvent ?? CustomEvent;
  let hasAttemptedSubmit = false;

  function setFieldError(input, errorElement, message) {
    const hasError = Boolean(message);

    if (hasError) {
      input.setAttribute("aria-invalid", "true");
      errorElement.textContent = message;
      errorElement.hidden = false;
      return;
    }

    input.removeAttribute("aria-invalid");
    errorElement.textContent = "";
    errorElement.hidden = true;
  }

  function setStatusError(message) {
    statusNote.classList.remove("status-message--info");
    statusNote.classList.add("status-message--error");
    statusNote.setAttribute("role", "alert");
    statusNote.setAttribute("aria-live", "assertive");
    statusTitle.textContent = "تکمیل اطلاعات";
    statusText.textContent = message;
    statusMarker.textContent = "!";
    statusNote.hidden = false;
  }

  function restoreInitialStatus() {
    statusNote.hidden = true;
    statusNote.classList.remove("status-message--error");
    statusNote.classList.add("status-message--info");
    statusNote.setAttribute("role", "status");
    statusNote.setAttribute("aria-live", "polite");
    statusTitle.textContent = INITIAL_STATUS.title;
    statusText.textContent = INITIAL_STATUS.message;
    statusMarker.textContent = INITIAL_STATUS.marker;
  }

  function validateEmptyFields({ focusFirstInvalid = false } = {}) {
    const usernameIsEmpty = usernameInput.value.trim() === "";
    const passwordIsEmpty = passwordInput.value.trim() === "";

    setFieldError(
      usernameInput,
      usernameError,
      usernameIsEmpty ? EMPTY_FIELD_MESSAGES.username : ""
    );
    setFieldError(
      passwordInput,
      passwordError,
      passwordIsEmpty ? EMPTY_FIELD_MESSAGES.password : ""
    );

    if (usernameIsEmpty || passwordIsEmpty) {
      const message =
        usernameIsEmpty && passwordIsEmpty
          ? EMPTY_FIELD_MESSAGES.both
          : usernameIsEmpty
            ? EMPTY_FIELD_MESSAGES.username
            : EMPTY_FIELD_MESSAGES.password;

      setStatusError(message);

      if (focusFirstInvalid) {
        (usernameIsEmpty ? usernameInput : passwordInput).focus();
      }

      return false;
    }

    restoreInitialStatus();
    return true;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    hasAttemptedSubmit = true;

    if (validateEmptyFields({ focusFirstInvalid: true })) {
      form.dispatchEvent(
        new CustomEventConstructor(FIELDS_VALID_EVENT)
      );
    }
  });

  [usernameInput, passwordInput].forEach((input) => {
    input.addEventListener("input", () => {
      if (hasAttemptedSubmit) {
        validateEmptyFields();
      }
    });
  });

  return form;
}
