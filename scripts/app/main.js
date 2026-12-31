/**
 * نقطه ورود برنامه نمایشی ISACO
 * فقط اجزای واقعی متصل به پیش‌نمایش اصلی را مقداردهی می‌کند.
 */

import { createAppShell } from "../layouts/app-shell/app-shell.js?v=1.6.0";

const APP_ROOT_ID = "app";
const SHELL_PREVIEW_SELECTOR = "[data-app-shell-preview]";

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

  shellPreview.replaceChildren(
    createAppShell({ documentRef: document })
  );
  shellPreview.dataset.appShellInitialized = "true";

  appRoot.dataset.appInitialized = "true";
}

initializeApplication();
