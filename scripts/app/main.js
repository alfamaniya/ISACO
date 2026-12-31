/**
 * نقطه ورود برنامه نمایشی ISACO
 * داده نمونه کاربر و صفحه پرسنل از ماژول‌های مستقل تأمین می‌شوند.
 */

import { demoUser } from "../data/demo-user.js?v=1.19.1";
import { demoStaffProfile } from "../data/demo-staff-profile.js?v=1.19.1";
import { createAppShell } from "../layouts/app-shell/app-shell.js?v=1.19.1";
import { createStaffProfilePage } from "../pages/staff-profile/staff-profile.js?v=1.19.1";
import { initializePasswordVisibility } from "../modules/auth/password-visibility.js?v=1.19.1";
import { initializeEmptyFieldValidation } from "../modules/auth/empty-field-validation.js?v=1.19.1";
import { initializeDemoCredentialsValidation } from "../modules/auth/demo-credentials.js?v=1.19.1";
import { initializeSuccessfulLogin } from "../modules/auth/successful-login.js?v=1.19.1";

const APP_ROOT_ID = "app";
const SHELL_PREVIEW_SELECTOR = "[data-app-shell-preview]";
const PREVIEW_ACTIVE_DESTINATION = "staff-profile";

function initializeApplication() {
  const appRoot = document.getElementById(APP_ROOT_ID);

  if (!appRoot) {
    throw new Error(
      'عنصر اصلی برنامه با شناسه "app" در فایل HTML پیدا نشد.'
    );
  }

  const shellPreview = appRoot.querySelector(SHELL_PREVIEW_SELECTOR);

  if (!shellPreview) {
    throw new Error("محل پیش‌نمایش قالب مشترک در صفحه پیدا نشد.");
  }

  initializePasswordVisibility(document);
  initializeDemoCredentialsValidation(document);
  initializeEmptyFieldValidation(document);

  const staffProfilePage = createStaffProfilePage({
    documentRef: document,
    displayName: demoUser.displayName,
    profile: demoStaffProfile
  });

  shellPreview.replaceChildren(
    createAppShell({
      documentRef: document,
      displayName: demoUser.displayName,
      pageContent: staffProfilePage,
      activeDestination: PREVIEW_ACTIVE_DESTINATION
    })
  );
  shellPreview.dataset.appShellInitialized = "true";

  initializeSuccessfulLogin(document);

  appRoot.dataset.appInitialized = "true";
}

initializeApplication();
