/**
 * قالب مستقل صفحات داخلی سامانه ISACO
 *
 * ساختار مشترک و نمایش داده کاربر را مدیریت می‌کند.
 * نمادهای دو طرف هدر در این مرحله صرفاً تزئینی و غیرتعاملی هستند.
 */

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

function createElement(documentRef, tagName, className) {
  const element = documentRef.createElement(tagName);

  if (className) {
    element.className = className;
  }

  return element;
}

function createDecorativeIcon(documentRef, shape, slotName) {
  const wrapper = createElement(
    documentRef,
    "span",
    "app-shell__header-icon"
  );
  wrapper.setAttribute("data-shell-icon", slotName);
  wrapper.setAttribute("aria-hidden", "true");

  const icon = documentRef.createElementNS(SVG_NAMESPACE, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "1.8");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("stroke-linejoin", "round");
  icon.setAttribute("focusable", "false");
  icon.setAttribute("aria-hidden", "true");

  if (shape === "sparkle") {
    const path = documentRef.createElementNS(SVG_NAMESPACE, "path");
    path.setAttribute(
      "d",
      "M12 3.5 14.1 9.9 20.5 12l-6.4 2.1L12 20.5l-2.1-6.4L3.5 12l6.4-2.1L12 3.5Z"
    );
    icon.append(path);
  } else {
    const outerCircle = documentRef.createElementNS(
      SVG_NAMESPACE,
      "circle"
    );
    outerCircle.setAttribute("cx", "12");
    outerCircle.setAttribute("cy", "12");
    outerCircle.setAttribute("r", "8");

    const innerCircle = documentRef.createElementNS(
      SVG_NAMESPACE,
      "circle"
    );
    innerCircle.setAttribute("cx", "12");
    innerCircle.setAttribute("cy", "12");
    innerCircle.setAttribute("r", "2");

    icon.append(outerCircle, innerCircle);
  }

  wrapper.append(icon);
  return wrapper;
}

export function createAppShell({
  documentRef = document,
  displayName
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت قالب مشترک، یک سند معتبر لازم است.");
  }

  if (typeof displayName !== "string" || !displayName.trim()) {
    throw new TypeError("نام نمایشی کاربر باید به قالب مشترک داده شود.");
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

  // در صفحه راست‌چین، start سمت راست و end سمت چپ است.
  const headerStart = createElement(
    documentRef,
    "div",
    "app-shell__header-slot app-shell__header-slot--start"
  );
  headerStart.setAttribute("data-shell-slot", "header-right");
  headerStart.append(
    createDecorativeIcon(documentRef, "orbit", "right")
  );

  const headerCenter = createElement(
    documentRef,
    "div",
    "app-shell__header-slot app-shell__header-slot--center"
  );
  headerCenter.setAttribute("data-shell-slot", "header-center");

  const userName = createElement(
    documentRef,
    "span",
    "app-shell__user-name"
  );
  userName.setAttribute("data-shell-user-name", "true");
  userName.textContent = displayName.trim();
  headerCenter.append(userName);

  const headerEnd = createElement(
    documentRef,
    "div",
    "app-shell__header-slot app-shell__header-slot--end"
  );
  headerEnd.setAttribute("data-shell-slot", "header-left");
  headerEnd.append(
    createDecorativeIcon(documentRef, "sparkle", "left")
  );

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
