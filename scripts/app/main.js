/**
 * نقطه ورود اصلی برنامه ISACO
 * این فایل فقط راه‌اندازی پایه را انجام می‌دهد.
 * بارگذاری ماژول‌های صفحات پس از ایجاد مستقل آن‌ها اضافه خواهد شد.
 */

const APP_ROOT_ID = "app";

function initializeApplication() {
  const appRoot = document.getElementById(APP_ROOT_ID);

  if (!appRoot) {
    throw new Error(
      'عنصر اصلی برنامه با شناسه "app" در فایل HTML پیدا نشد.'
    );
  }

  // نشانه‌ای قابل بررسی برای اطمینان از اجرای موفق نقطه ورود.
  appRoot.dataset.appInitialized = "true";
}

initializeApplication();
