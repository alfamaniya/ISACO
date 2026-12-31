/**
 * پوسته نمایشی تعاونی مصرف، خلاصه خرید و اقساط و ناوبری سه‌بخشی.
 * تمام داده‌ها محلی و ساختگی هستند؛ این ماژول خرید یا پرداخت واقعی انجام نمی‌دهد.
 */

const TAB_ITEMS = Object.freeze([
  Object.freeze({
    id: "catalog",
    label: "اقلام قابل دریافت",
    title: "اقلام قابل دریافت",
    message: "فهرست کالاها، دسته‌بندی، جست‌وجو و جزئیات درخواست در مراحل R8.4 تا R8.15 تکمیل می‌شوند."
  }),
  Object.freeze({
    id: "purchases",
    label: "خریدها و اقلام دریافتی من",
    title: "خریدها و اقلام دریافتی من",
    message: "فهرست درخواست‌ها، وضعیت خریدها و اقلام تحویل‌شده در مراحل R8.16 تا R8.20 تکمیل می‌شوند."
  }),
  Object.freeze({
    id: "installments",
    label: "اقساط من",
    title: "اقساط من",
    message: "جزئیات برنامه اقساط، سوابق پرداخت و هشدار سررسید در مراحل R8.21 تا R8.26 تکمیل می‌شوند."
  })
]);

const MONEY_FORMATTER = new Intl.NumberFormat("fa-IR");
const PERSIAN_DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "UTC"
});

function createElement(documentRef, tagName, className, textContent) {
  const element = documentRef.createElement(tagName);

  if (className) {
    element.className = className;
  }

  if (textContent !== undefined) {
    element.textContent = textContent;
  }

  return element;
}

function validateOverview(overview) {
  const amountKeys = [
    "outstandingBalance",
    "nextInstallmentAmount",
    "paidTotal"
  ];

  if (!overview || typeof overview !== "object") {
    throw new TypeError("داده خلاصه تعاونی باید یک شیء معتبر باشد.");
  }

  amountKeys.forEach((key) => {
    if (
      !Number.isSafeInteger(overview[key]) ||
      overview[key] < 0
    ) {
      throw new TypeError("مبلغ‌های خلاصه تعاونی باید عدد صحیح و نامنفی باشند.");
    }
  });

  if (
    !Number.isInteger(overview.activePurchases) ||
    overview.activePurchases < 0 ||
    typeof overview.nextInstallmentDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(overview.nextInstallmentDate)
  ) {
    throw new TypeError("تعداد خریدها یا تاریخ قسط بعدی معتبر نیست.");
  }

  const timestamp = Date.parse(
    overview.nextInstallmentDate + "T00:00:00.000Z"
  );
  if (
    Number.isNaN(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !==
      overview.nextInstallmentDate
  ) {
    throw new TypeError("تاریخ قسط بعدی باید یک تاریخ ISO معتبر باشد.");
  }
}

function formatMoney(amount) {
  return MONEY_FORMATTER.format(amount) + " تومان";
}

function formatPersianDate(dateValue) {
  return PERSIAN_DATE_FORMATTER.format(
    new Date(dateValue + "T12:00:00.000Z")
  );
}

function createMetricCard(documentRef, { key, label, value, detail = "" }) {
  const card = createElement(
    documentRef,
    "article",
    "consumer-cooperative__metric"
  );
  card.dataset.overviewMetric = key;

  const title = createElement(
    documentRef,
    "h4",
    "consumer-cooperative__metric-label",
    label
  );
  const amount = createElement(
    documentRef,
    "p",
    "consumer-cooperative__metric-value",
    value
  );
  amount.dataset.overviewValue = "true";

  card.append(title, amount);

  if (detail) {
    const supporting = createElement(
      documentRef,
      "p",
      "consumer-cooperative__metric-detail",
      detail
    );
    supporting.dataset.overviewDetail = "true";
    card.append(supporting);
  }

  return card;
}

function createOverview(documentRef, overview) {
  const section = createElement(
    documentRef,
    "section",
    "consumer-cooperative__overview"
  );
  section.dataset.cooperativeOverview = "true";
  section.setAttribute("aria-labelledby", "consumer-cooperative-overview-title");

  const heading = createElement(
    documentRef,
    "h3",
    "consumer-cooperative__section-title",
    "نمای کلی خریدها و اقساط"
  );
  heading.id = "consumer-cooperative-overview-title";

  const grid = createElement(
    documentRef,
    "div",
    "consumer-cooperative__metrics"
  );
  grid.append(
    createMetricCard(documentRef, {
      key: "outstanding-balance",
      label: "مانده اقساط پرداخت‌نشده",
      value: formatMoney(overview.outstandingBalance)
    }),
    createMetricCard(documentRef, {
      key: "next-installment",
      label: "قسط بعدی",
      value: formatMoney(overview.nextInstallmentAmount),
      detail: "سررسید: " + formatPersianDate(overview.nextInstallmentDate)
    }),
    createMetricCard(documentRef, {
      key: "active-purchases",
      label: "خریدهای دارای اقساط باز",
      value: MONEY_FORMATTER.format(overview.activePurchases) + " خرید"
    }),
    createMetricCard(documentRef, {
      key: "paid-total",
      label: "مجموع مبالغ پرداخت‌شده",
      value: formatMoney(overview.paidTotal)
    })
  );

  section.append(heading, grid);
  return section;
}

function createTabPanelContent(documentRef, item) {
  const content = createElement(
    documentRef,
    "div",
    "consumer-cooperative__panel-content"
  );

  const eyebrow = createElement(
    documentRef,
    "p",
    "consumer-cooperative__panel-eyebrow",
    "بخش در حال تکمیل"
  );
  const heading = createElement(
    documentRef,
    "h4",
    "consumer-cooperative__panel-title",
    item.title
  );
  const message = createElement(
    documentRef,
    "p",
    "consumer-cooperative__panel-message",
    item.message
  );
  message.dataset.cooperativePanelMessage = "true";

  const note = createElement(
    documentRef,
    "p",
    "consumer-cooperative__panel-note",
    "این پیش‌نمایش فقط برای بررسی رابط کاربری است؛ هیچ درخواست، خرید، تحویل یا پرداخت واقعی انجام نمی‌شود."
  );
  note.setAttribute("role", "note");

  content.append(eyebrow, heading, message, note);
  return content;
}

function createSectionNavigation(documentRef) {
  const navigation = createElement(
    documentRef,
    "nav",
    "consumer-cooperative__tabs"
  );
  navigation.setAttribute("role", "tablist");
  navigation.setAttribute("aria-label", "بخش‌های تعاونی مصرف");
  navigation.setAttribute("dir", "rtl");

  const buttons = TAB_ITEMS.map((item, index) => {
    const button = createElement(
      documentRef,
      "button",
      "consumer-cooperative__tab",
      item.label
    );
    button.type = "button";
    button.id = "consumer-cooperative-tab-" + item.id;
    button.dataset.cooperativeTab = item.id;
    button.setAttribute("role", "tab");
    button.setAttribute(
      "aria-controls",
      "consumer-cooperative-tab-panel"
    );
    button.setAttribute("aria-selected", String(index === 0));
    button.tabIndex = index === 0 ? 0 : -1;
    return button;
  });

  navigation.append(...buttons);
  return { navigation, buttons };
}

/**
 * صفحه تعاونی مصرف را با داده خلاصه مستقل و صرفاً ساختگی می‌سازد.
 * زبانه‌ها کار می‌کنند؛ محتوای فهرست کالا، خرید و اقساط در وظایف بعدی افزوده می‌شود.
 */
export function createConsumerCooperativePage({
  documentRef = document,
  overview
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت صفحه تعاونی، یک سند معتبر لازم است.");
  }

  validateOverview(overview);

  const page = createElement(
    documentRef,
    "section",
    "consumer-cooperative"
  );
  page.dataset.page = "consumer-cooperative";
  page.setAttribute(
    "aria-labelledby",
    "consumer-cooperative-title"
  );

  const header = createElement(
    documentRef,
    "header",
    "consumer-cooperative__header"
  );
  const eyebrow = createElement(
    documentRef,
    "p",
    "consumer-cooperative__eyebrow",
    "خدمات تعاونی مصرف · نسخه نمایشی"
  );
  const title = createElement(
    documentRef,
    "h2",
    "consumer-cooperative__title",
    "تعاونی مصرف"
  );
  title.id = "consumer-cooperative-title";

  const description = createElement(
    documentRef,
    "p",
    "consumer-cooperative__description",
    "نمای کلی خریدهای نمونه و وضعیت اقساط در یک نگاه."
  );
  header.append(eyebrow, title, description);

  const notice = createElement(
    documentRef,
    "aside",
    "consumer-cooperative__notice",
    "همه مبلغ‌ها، تعدادها و تاریخ‌های این بخش ساختگی هستند و از سامانه مالی یا انبار دریافت نمی‌شوند."
  );
  notice.setAttribute("role", "note");

  const overviewSection = createOverview(documentRef, overview);
  const { navigation, buttons } = createSectionNavigation(documentRef);

  const panel = createElement(
    documentRef,
    "section",
    "consumer-cooperative__panel"
  );
  panel.id = "consumer-cooperative-tab-panel";
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", buttons[0].id);
  panel.tabIndex = 0;
  panel.dataset.cooperativePanel = "true";

  let activeTabIndex = 0;

  function selectTab(index, shouldFocus = false) {
    if (!Number.isInteger(index) || index < 0 || index >= TAB_ITEMS.length) {
      return;
    }

    activeTabIndex = index;
    const item = TAB_ITEMS[index];

    buttons.forEach((button, buttonIndex) => {
      const selected = buttonIndex === index;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });

    panel.setAttribute("aria-labelledby", buttons[index].id);
    panel.dataset.activeSection = item.id;
    panel.replaceChildren(createTabPanelContent(documentRef, item));

    if (shouldFocus) {
      buttons[index].focus();
    }
  }

  buttons.forEach((button, index) => {
    button.addEventListener("click", () => selectTab(index));
  });

  navigation.addEventListener("keydown", (event) => {
    let nextIndex = activeTabIndex;

    if (event.key === "ArrowLeft") {
      nextIndex = (activeTabIndex + 1) % TAB_ITEMS.length;
    } else if (event.key === "ArrowRight") {
      nextIndex = (activeTabIndex - 1 + TAB_ITEMS.length) % TAB_ITEMS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TAB_ITEMS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    selectTab(nextIndex, true);
  });

  selectTab(0);

  page.append(
    header,
    notice,
    overviewSection,
    navigation,
    panel
  );

  return page;
}
