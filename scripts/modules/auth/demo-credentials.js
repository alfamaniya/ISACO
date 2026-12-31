/**
 * اعتبارسنجی دقیق اعتبارنامه نمایشی ISACO.
 * این بررسی فقط برای دمو است و جایگزین احراز هویت امن یا سمت سرور نیست.
 */

const LOGIN_FORM_SELECTOR = ".login-preview__form";
const USERNAME_INPUT_ID = "login-username";
const PASSWORD_INPUT_ID = "login-password";
const FIELDS_VALID_EVENT = "isaco:login-fields-valid";
const CREDENTIALS_CHECKED_EVENT = "isaco:demo-credentials-checked";

const DEMO_USERNAME = "1";
const DEMO_PASSWORD = "1";

export function areDemoCredentialsValid(username, password) {
  return username === DEMO_USERNAME && password === DEMO_PASSWORD;
}

export function initializeDemoCredentialsValidation(documentRef = document) {
  const form = documentRef.querySelector(LOGIN_FORM_SELECTOR);
  const usernameInput = documentRef.getElementById(USERNAME_INPUT_ID);
  const passwordInput = documentRef.getElementById(PASSWORD_INPUT_ID);

  if (!form || !usernameInput || !passwordInput) {
    throw new Error("اجزای لازم برای بررسی اعتبارنامه نمایشی پیدا نشدند.");
  }

  const CustomEventConstructor =
    documentRef.defaultView?.CustomEvent ?? CustomEvent;

  form.dataset.demoCredentialsValid = "false";

  function resetCredentialResult() {
    form.dataset.demoCredentialsValid = "false";
  }

  function checkCredentials() {
    const accepted = areDemoCredentialsValid(
      usernameInput.value,
      passwordInput.value
    );

    form.dataset.demoCredentialsValid = String(accepted);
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
