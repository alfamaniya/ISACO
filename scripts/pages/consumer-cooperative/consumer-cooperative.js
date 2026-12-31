/**
 * صفحه نمایشی تعاونی مصرف با خلاصه، کاتالوگ کالا و ناوبری سه‌بخشی.
 * تمام داده‌ها محلی و ساختگی هستند؛ این ماژول خرید یا پرداخت واقعی انجام نمی‌دهد.
 */

const TAB_ITEMS = Object.freeze([
  Object.freeze({
    id: "catalog",
    label: "اقلام قابل دریافت",
    title: "اقلام قابل دریافت",
    message: "کالاهای نمونه با دسته‌بندی، واحد عرضه، قیمت و وضعیت موجودی نمایش داده می‌شوند؛ جست‌وجو و جزئیات در مراحل بعدی افزوده می‌شوند."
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

function validateCatalog(categories, products) {
  if (!Array.isArray(categories) || categories.length === 0 || !Array.isArray(products)) {
    throw new TypeError("دسته‌بندی‌ها و فهرست کالاهای تعاونی باید آرایه معتبر باشند.");
  }

  const categoryIds = new Set();
  categories.forEach((category) => {
    if (
      !category ||
      typeof category.id !== "string" ||
      !category.id.trim() ||
      typeof category.label !== "string" ||
      !category.label.trim() ||
      categoryIds.has(category.id)
    ) {
      throw new TypeError("شناسه و عنوان دسته‌بندی کالا باید معتبر و یکتا باشند.");
    }
    categoryIds.add(category.id);
  });

  const productIds = new Set();
  products.forEach((product) => {
    if (
      !product ||
      typeof product.id !== "string" ||
      !product.id.trim() ||
      productIds.has(product.id) ||
      typeof product.name !== "string" ||
      !product.name.trim() ||
      !categoryIds.has(product.categoryId) ||
      typeof product.unitLabel !== "string" ||
      !product.unitLabel.trim() ||
      typeof product.stockUnitLabel !== "string" ||
      !product.stockUnitLabel.trim() ||
      !Number.isSafeInteger(product.unitPrice) ||
      product.unitPrice <= 0 ||
      !Number.isSafeInteger(product.stockQuantity) ||
      product.stockQuantity < 0 ||
      typeof product.installmentEligible !== "boolean"
    ) {
      throw new TypeError("مشخصات هر کالای نمونه باید معتبر و کامل باشند.");
    }
    productIds.add(product.id);
  });
}

function getStockState(product) {
  if (product.stockQuantity === 0) {
    return { key: "unavailable", label: "ناموجود (نمونه)" };
  }
  if (product.stockQuantity <= 2) {
    return { key: "limited", label: "موجودی محدود (نمونه)" };
  }
  return { key: "available", label: "موجود (نمونه)" };
}

function createProductCard(documentRef, product, category) {
  const card = createElement(documentRef, "article", "consumer-cooperative__product-card");
  card.dataset.productCard = product.id;
  card.dataset.productCategory = product.categoryId;

  const categoryLabel = createElement(documentRef, "p", "consumer-cooperative__product-category", category.label);
  const title = createElement(documentRef, "h5", "consumer-cooperative__product-title", product.name);
  const unit = createElement(documentRef, "p", "consumer-cooperative__product-unit", "واحد قیمت‌گذاری: " + product.unitLabel);
  const price = createElement(documentRef, "p", "consumer-cooperative__product-price", formatMoney(product.unitPrice));
  const stockState = getStockState(product);
  const stock = createElement(
    documentRef,
    "p",
    "consumer-cooperative__product-stock consumer-cooperative__product-stock--" + stockState.key,
    stockState.label + " · " + MONEY_FORMATTER.format(product.stockQuantity) + " " + product.stockUnitLabel
  );
  stock.dataset.productStock = stockState.key;
  const installment = createElement(
    documentRef,
    "p",
    "consumer-cooperative__product-installment",
    product.installmentEligible
      ? "امکان دریافت قسطی (نمونه)"
      : "دریافت قسطی در این نمونه تعریف نشده"
  );

  card.append(categoryLabel, title, unit, price, stock, installment);
  return card;
}

function createCatalogContent(documentRef, categories, products) {
  const section = createElement(documentRef, "section", "consumer-cooperative__catalog");
  section.dataset.cooperativeCatalog = "true";

  const filterGroup = createElement(documentRef, "div", "consumer-cooperative__category-filters");
  filterGroup.setAttribute("role", "group");
  filterGroup.setAttribute("aria-label", "فیلتر دسته‌بندی کالاها");

  const filters = [
    { id: "all", label: "همه اقلام" },
    ...categories.map((category) => ({ id: category.id, label: category.label }))
  ];
  const filterButtons = filters.map((filter, index) => {
    const button = createElement(documentRef, "button", "consumer-cooperative__category-filter", filter.label);
    button.type = "button";
    button.dataset.categoryFilter = filter.id;
    button.setAttribute("aria-pressed", String(index === 0));
    return button;
  });

  const resultCount = createElement(documentRef, "p", "consumer-cooperative__catalog-count", "");
  resultCount.setAttribute("role", "status");
  resultCount.setAttribute("aria-live", "polite");
  resultCount.dataset.catalogCount = "true";

  const grid = createElement(documentRef, "div", "consumer-cooperative__product-grid");
  grid.dataset.productGrid = "true";

  function renderProducts(categoryId) {
    const visibleProducts = categoryId === "all"
      ? products
      : products.filter((product) => product.categoryId === categoryId);

    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.categoryFilter === categoryId));
    });
    resultCount.textContent = MONEY_FORMATTER.format(visibleProducts.length) + " قلم نمونه";

    if (visibleProducts.length === 0) {
      const empty = createElement(
        documentRef,
        "p",
        "consumer-cooperative__catalog-empty",
        "در این دسته‌بندی کالای نمونه‌ای برای نمایش وجود ندارد."
      );
      empty.setAttribute("role", "status");
      grid.replaceChildren(empty);
      return;
    }

    grid.replaceChildren(
      ...visibleProducts.map((product) => {
        const category = categories.find((item) => item.id === product.categoryId);
        return createProductCard(documentRef, product, category);
      })
    );
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => renderProducts(button.dataset.categoryFilter));
  });

  filterGroup.append(...filterButtons);
  section.append(filterGroup, resultCount, grid);
  renderProducts("all");
  return section;
}

function createTabPanelContent(documentRef, item, catalog) {
  const content = createElement(documentRef, "div", "consumer-cooperative__panel-content");
  const eyebrow = createElement(
    documentRef,
    "p",
    "consumer-cooperative__panel-eyebrow",
    item.id === "catalog" ? "فهرست کالاهای نمونه" : "بخش در حال تکمیل"
  );
  const heading = createElement(documentRef, "h4", "consumer-cooperative__panel-title", item.title);
  content.append(eyebrow, heading);

  if (item.id === "catalog") {
    const introduction = createElement(
      documentRef,
      "p",
      "consumer-cooperative__panel-message",
      "قیمت، واحد عرضه و موجودی هر قلم صرفاً برای نمایش رابط کاربری و به‌صورت ساختگی ثبت شده‌اند."
    );
    introduction.dataset.cooperativePanelMessage = "true";
    content.append(introduction, createCatalogContent(documentRef, catalog.categories, catalog.products));
  } else {
    const message = createElement(documentRef, "p", "consumer-cooperative__panel-message", item.message);
    message.dataset.cooperativePanelMessage = "true";
    const note = createElement(
      documentRef,
      "p",
      "consumer-cooperative__panel-note",
      "این پیش‌نمایش فقط برای بررسی رابط کاربری است؛ هیچ درخواست، خرید، تحویل یا پرداخت واقعی انجام نمی‌شود."
    );
    note.setAttribute("role", "note");
    content.append(message, note);
  }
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
  overview,
  categories,
  products
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت صفحه تعاونی، یک سند معتبر لازم است.");
  }

  validateOverview(overview);
  validateCatalog(categories, products);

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
    "نمای کلی خریدهای نمونه و اقلام قابل دریافت در یک نگاه."
  );
  header.append(eyebrow, title, description);

  const notice = createElement(
    documentRef,
    "aside",
    "consumer-cooperative__notice",
    "همه کالاها، قیمت‌ها، تعدادهای موجودی و اطلاعات مالی این بخش ساختگی هستند و از سامانه مالی یا انبار دریافت نمی‌شوند."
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
    panel.replaceChildren(
      createTabPanelContent(documentRef, item, { categories, products })
    );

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
