/**
 * قالب مستقل صفحات داخلی سامانه ISACO
 *
 * در R3.1 فقط ساختار سه ناحیه مشترک ساخته می‌شود.
 * محتوای هدر، مقصدهای ناوبری و رفتار آن‌ها در وظایف بعدی اضافه خواهند شد.
 */

function createElement(documentRef, tagName, className) {
  const element = documentRef.createElement(tagName);

  if (className) {
    element.className = className;
  }

  return element;
}

export function createAppShell({ documentRef = document } = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت قالب مشترک، یک سند معتبر لازم است.");
  }

  const shell = createElement(documentRef, "section", "app-shell");
  shell.setAttribute("aria-label", "قالب مشترک صفحات داخلی");

  const header = createElement(documentRef, "header", "app-shell__header");
  header.setAttribute("aria-label", "هدر مشترک صفحات داخلی");

  const headerGrid = createElement(
    documentRef,
    "div",
    "app-shell__header-grid"
  );

  const headerStart = createElement(
    documentRef,
    "div",
    "app-shell__header-slot app-shell__header-slot--start"
  );
  headerStart.setAttribute("data-shell-slot", "header-start");

  const headerCenter = createElement(
    documentRef,
    "div",
    "app-shell__header-slot app-shell__header-slot--center"
  );
  headerCenter.setAttribute("data-shell-slot", "header-center");

  const headerEnd = createElement(
    documentRef,
    "div",
    "app-shell__header-slot app-shell__header-slot--end"
  );
  headerEnd.setAttribute("data-shell-slot", "header-end");

  headerGrid.append(headerStart, headerCenter, headerEnd);
  header.append(headerGrid);

  const content = createElement(
    documentRef,
    "section",
    "app-shell__content"
  );
  content.setAttribute("aria-label", "محتوای صفحه داخلی");
  content.setAttribute("data-shell-content", "true");

  const contentPlaceholder = createElement(
    documentRef,
    "div",
    "app-shell__content-placeholder"
  );
  contentPlaceholder.textContent = "محل نمایش محتوای صفحات داخلی";
  content.append(contentPlaceholder);

  const bottomNavigation = createElement(
    documentRef,
    "nav",
    "app-shell__bottom-nav"
  );
  bottomNavigation.setAttribute("aria-label", "ناحیه ناوبری صفحات داخلی");
  bottomNavigation.setAttribute("data-shell-bottom-nav", "true");

  const navigationPlaceholder = createElement(
    documentRef,
    "span",
    "app-shell__nav-placeholder"
  );
  navigationPlaceholder.textContent = "جایگاه نوار ناوبری مشترک";
  bottomNavigation.append(navigationPlaceholder);

  shell.append(header, content, bottomNavigation);

  return shell;
}
