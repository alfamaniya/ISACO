/**
 * ماژول مستقل نمایش و مخفی‌سازی رمز عبور در فرم ورود نمایشی ISACO.
 * این ماژول فقط وضعیت دیداری فیلد را تغییر می‌دهد و هیچ اعتبارسنجی یا احراز هویتی انجام نمی‌دهد.
 */

const PASSWORD_INPUT_ID = "login-password";
const PASSWORD_TOGGLE_SELECTOR = ".login-preview__password-toggle";

export function initializePasswordVisibility(documentRef = document) {
  const passwordInput = documentRef.getElementById(PASSWORD_INPUT_ID);
  const toggleButton = documentRef.querySelector(PASSWORD_TOGGLE_SELECTOR);

  if (!passwordInput || !toggleButton) {
    throw new Error("فیلد رمز عبور یا کنترل نمایش آن در صفحه ورود پیدا نشد.");
  }

  passwordInput.type = "password";
  toggleButton.type = "button";
  toggleButton.disabled = false;
  toggleButton.setAttribute("aria-controls", PASSWORD_INPUT_ID);
  toggleButton.setAttribute("aria-pressed", "false");
  toggleButton.setAttribute("aria-label", "نمایش رمز عبور");
  toggleButton.textContent = "◎";

  toggleButton.addEventListener("click", () => {
    const shouldReveal = passwordInput.type === "password";

    passwordInput.type = shouldReveal ? "text" : "password";
    toggleButton.setAttribute("aria-pressed", String(shouldReveal));
    toggleButton.setAttribute(
      "aria-label",
      shouldReveal ? "مخفی‌سازی رمز عبور" : "نمایش رمز عبور"
    );
    toggleButton.textContent = shouldReveal ? "◉" : "◎";
  });

  return toggleButton;
}
