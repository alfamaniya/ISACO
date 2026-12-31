/**
 * قالب مستقل صفحات داخلی سامانه ISACO
 *
 * ساختار مشترک، نمایش داده کاربر، محل بارگذاری محتوای صفحه
 * و نوار پنج‌گزینه‌ای را مدیریت می‌کند.
 * گزینه فعال به‌صورت اختیاری به قالب داده می‌شود.
 */

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

const NAVIGATION_ITEMS = [
  { id: "clothing", label: "سایز البسه", icon: "shirt" },
  { id: "meals", label: "ناهار و شام", icon: "meal" },
  { id: "staff-profile", label: "مشخصات پرسنل", icon: "profile" },
  { id: "cooperative", label: "تعاونی مصرف", icon: "basket" },
  { id: "time-records", label: "ضبط اوقات", icon: "clock" }
];

function createElement(documentRef, tagName, className) {
  const element = documentRef.createElement(tagName);

  if (className) {
    element.className = className;
  }

  return element;
}

function createSvgElement(documentRef, tagName, attributes = {}) {
  const element = documentRef.createElementNS(SVG_NAMESPACE, tagName);

  Object.entries(attributes).forEach(([name, value]) => {
    element.setAttribute(name, value);
  });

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

  const icon = createSvgElement(documentRef, "svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.8",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    focusable: "false",
    "aria-hidden": "true"
  });

  if (shape === "sparkle") {
    icon.append(
      createSvgElement(documentRef, "path", {
        d: "M12 3.5 14.1 9.9 20.5 12l-6.4 2.1L12 20.5l-2.1-6.4L3.5 12l6.4-2.1L12 3.5Z"
      })
    );
  } else {
    icon.append(
      createSvgElement(documentRef, "circle", {
        cx: "12",
        cy: "12",
        r: "8"
      }),
      createSvgElement(documentRef, "circle", {
        cx: "12",
        cy: "12",
        r: "2"
      })
    );
  }

  wrapper.append(icon);
  return wrapper;
}

function createNavigationIcon(documentRef, iconName) {
  const icon = createSvgElement(documentRef, "svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.8",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    focusable: "false",
    "aria-hidden": "true"
  });

  const iconPaths = {
    shirt: [
      "M8 4 4.2 5.8 2.5 10.5l4.1 1.6V21h10.8v-8.9l4.1-1.6-1.7-4.7L16 4c-.7 1.4-2 2.1-4 2.1S8.7 5.4 8 4Z"
    ],
    meal: [
      "M4 12h16l-1.5 7h-13L4 12Z",
      "M8 9c-1.5-1.5 1.5-2.5 0-4",
      "M12 9c-1.5-1.5 1.5-2.5 0-4",
      "M16 9c-1.5-1.5 1.5-2.5 0-4"
    ],
    basket: [
      "M4 10h16l-1.4 10H5.4L4 10Z",
      "M8 10l2-5h4l2 5",
      "M8 14v3",
      "M12 14v3",
      "M16 14v3"
    ],
    clock: [
      "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
      "M12 7v5l3.5 2"
    ]
  };

  if (iconName === "profile") {
    icon.append(
      createSvgElement(documentRef, "circle", {
        cx: "12",
        cy: "8",
        r: "3.2"
      }),
      createSvgElement(documentRef, "path", {
        d: "M5 20c.8-3.1 3.3-4.8 7-4.8s6.2 1.7 7 4.8"
      })
    );
    return icon;
  }

  iconPaths[iconName].forEach((pathData) => {
    icon.append(
      createSvgElement(documentRef, "path", { d: pathData })
    );
  });

  return icon;
}

function createBottomNavigation(
  documentRef,
  activeDestination = null,
  availableDestinations = []
) {
  const navigation = createElement(
    documentRef,
    "nav",
    "app-shell__bottom-nav"
  );
  navigation.setAttribute(
    "aria-label",
    "ناوبری پنج‌گزینه‌ای صفحات داخلی"
  );
  navigation.setAttribute("data-shell-bottom-nav", "true");

  const list = createElement(
    documentRef,
    "ul",
    "app-shell__nav-list"
  );
  list.setAttribute("data-shell-navigation-list", "true");

  NAVIGATION_ITEMS.forEach((item) => {
    const isActive = item.id === activeDestination;
    const classNames = ["app-shell__nav-item"];

    if (item.id === "staff-profile") {
      classNames.push("app-shell__nav-item--profile");
    }

    if (isActive) {
      classNames.push("app-shell__nav-item--active");
    }

    const navigationItem = createElement(
      documentRef,
      "li",
      classNames.join(" ")
    );
    navigationItem.setAttribute("data-shell-destination", item.id);

    if (isActive) {
      navigationItem.setAttribute("aria-current", "page");
      navigationItem.setAttribute("data-shell-active", "true");
    }

    const navigationButton = createElement(
      documentRef,
      "button",
      "app-shell__nav-button"
    );
    navigationButton.type = "button";
    navigationButton.dataset.shellNavigationButton = item.id;
    navigationButton.disabled = !availableDestinations.includes(item.id);

    const iconWrapper = createElement(
      documentRef,
      "span",
      "app-shell__nav-icon"
    );
    iconWrapper.setAttribute("aria-hidden", "true");
    iconWrapper.append(createNavigationIcon(documentRef, item.icon));

    const label = createElement(
      documentRef,
      "span",
      "app-shell__nav-label"
    );
    label.textContent = item.label;

    navigationButton.append(iconWrapper, label);
    navigationItem.append(navigationButton);
    list.append(navigationItem);
  });

  navigation.append(list);
  return navigation;
}

function createPageContentArea(documentRef, pageContent) {
  const content = createElement(
    documentRef,
    "section",
    "app-shell__content"
  );
  content.setAttribute("aria-label", "محتوای صفحه داخلی");
  content.setAttribute("data-shell-content", "true");

  const outlet = createElement(
    documentRef,
    "div",
    "app-shell__content-outlet"
  );
  outlet.setAttribute("data-shell-content-outlet", "true");

  if (pageContent === null || pageContent === undefined) {
    const placeholder = createElement(
      documentRef,
      "div",
      "app-shell__content-placeholder"
    );
    placeholder.setAttribute("data-shell-content-placeholder", "true");
    placeholder.textContent =
      "محتوای صفحه انتخاب‌شده در این قسمت نمایش داده می‌شود.";
    outlet.append(placeholder);
  } else {
    const isSupportedNode =
      pageContent.nodeType === 1 || pageContent.nodeType === 11;

    if (
      !isSupportedNode ||
      pageContent.ownerDocument !== documentRef
    ) {
      throw new TypeError(
        "محتوای صفحه باید یک عنصر یا قطعه DOM متعلق به همان سند باشد."
      );
    }

    outlet.append(pageContent);
  }

  content.append(outlet);
  return content;
}

/**
 * قالب مشترک را می‌سازد.
 * pageContent اختیاری است و باید یک عنصر یا DocumentFragment متعلق
 * به documentRef باشد.
 * activeDestination مقصد فعال و availableDestinations مقصدهای قابل انتخاب را مشخص می‌کنند.
 */
export function createAppShell({
  documentRef = document,
  displayName,
  personnelNumber,
  pageContent = null,
  activeDestination = null,
  availableDestinations = []
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت قالب مشترک، یک سند معتبر لازم است.");
  }

  if (typeof displayName !== "string" || !displayName.trim()) {
    throw new TypeError("نام نمایشی کاربر باید به قالب مشترک داده شود.");
  }

  if (typeof personnelNumber !== "string" || !personnelNumber.trim()) {
    throw new TypeError("شماره پرسنلی کاربر باید به قالب مشترک داده شود.");
  }

  if (
    activeDestination !== null &&
    !NAVIGATION_ITEMS.some((item) => item.id === activeDestination)
  ) {
    throw new TypeError("مقصد فعال باید یکی از پنج مقصد تعریف‌شده باشد.");
  }

  if (
    !Array.isArray(availableDestinations) ||
    availableDestinations.some(
      (destination) =>
        !NAVIGATION_ITEMS.some((item) => item.id === destination)
    )
  ) {
    throw new TypeError("مقصدهای قابل انتخاب باید از گزینه‌های منوی اصلی باشند.");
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

  const userPersonnelNumber = createElement(
    documentRef,
    "span",
    "app-shell__user-personnel-number"
  );
  userPersonnelNumber.setAttribute(
    "data-shell-user-personnel-number",
    "true"
  );
  userPersonnelNumber.textContent = `شماره پرسنلی: ${personnelNumber.trim()}`;

  const userAccount = createElement(
    documentRef,
    "div",
    "app-shell__user-account"
  );
  userAccount.append(userName, userPersonnelNumber);
  headerCenter.append(userAccount);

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

  const content = createPageContentArea(documentRef, pageContent);
  const bottomNavigation = createBottomNavigation(
    documentRef,
    activeDestination,
    availableDestinations
  );

  // نوار پنج‌گزینه‌ای در ابتدای قالب قرار می‌گیرد تا بالای محتوای صفحات باشد.
  shell.append(bottomNavigation, header, content);

  return shell;
}
