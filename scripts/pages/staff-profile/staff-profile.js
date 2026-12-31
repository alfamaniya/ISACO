/**
 * صفحه مشخصات پرسنل برای نسخه نمایشی ISACO
 * تمام مقادیر با textContent وارد DOM می‌شوند؛ HTML خام از داده دریافت نمی‌شود.
 */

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

function createSummaryField(documentRef, label, value, modifier = "") {
  const field = createElement(
    documentRef,
    "article",
    `staff-profile__field ${modifier}`.trim()
  );
  field.setAttribute("role", "listitem");

  const fieldLabel = createElement(
    documentRef,
    "p",
    "staff-profile__field-label",
    label
  );
  const fieldValue = createElement(
    documentRef,
    "p",
    "staff-profile__field-value",
    value
  );

  field.append(fieldLabel, fieldValue);
  return field;
}

function validateFields(fields, sectionName) {
  if (
    !Array.isArray(fields) ||
    fields.length === 0 ||
    fields.some(
      (field) =>
        !field ||
        typeof field.label !== "string" ||
        !field.label.trim() ||
        typeof field.value !== "string" ||
        !field.value.trim() ||
        (field.sensitive === true &&
          (typeof field.maskedValue !== "string" ||
            !field.maskedValue.trim() ||
            field.maskedValue.trim() === field.value.trim()))
    )
  ) {
    throw new TypeError(`اطلاعات نمونه بخش ${sectionName} کامل و معتبر نیست.`);
  }
}

function validateCompensation(compensation) {
  if (
    !compensation ||
    compensation.currency !== "تومان" ||
    !Array.isArray(compensation.periods) ||
    compensation.periods.length === 0
  ) {
    throw new TypeError("اطلاعات نمونه حقوق و مزایا کامل نیست.");
  }

  const periodIds = new Set();

  for (const period of compensation.periods) {
    if (
      !period ||
      typeof period.id !== "string" ||
      !period.id.trim() ||
      periodIds.has(period.id) ||
      typeof period.label !== "string" ||
      !period.label.trim() ||
      typeof period.paymentDate !== "string" ||
      !period.paymentDate.trim()
    ) {
      throw new TypeError("دوره نمونه حقوق و مزایا معتبر نیست.");
    }

    periodIds.add(period.id);
    validateAmountRows(period.earnings, "پرداختی‌ها");
    validateAmountRows(period.deductions, "کسورات");
  }
}

function validatePersonnelOrders(orders) {
  if (!Array.isArray(orders) || orders.length === 0) {
    throw new TypeError("فهرست احکام نمونه کامل نیست.");
  }

  const requiredFields = [
    "id",
    "number",
    "issueDate",
    "effectiveDate",
    "jobTitle",
    "position",
    "organizationalUnit",
    "workplace",
    "jobGrade",
    "employmentType",
    "status",
    "summary"
  ];
  const ids = new Set();
  let previousIssueDate = Number.POSITIVE_INFINITY;
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  for (const order of orders) {
    if (
      !order ||
      requiredFields.some(
        (field) =>
          typeof order[field] !== "string" || !order[field].trim()
      ) ||
      ids.has(order.id) ||
      !/^[۰-۹]{4}\/[۰-۹]{2}\/[۰-۹]{2}$/.test(order.issueDate)
    ) {
      throw new TypeError("اطلاعات یکی از احکام نمونه کامل یا معتبر نیست.");
    }

    ids.add(order.id);
    const comparableDate = Number(
      order.issueDate
        .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
        .replaceAll("/", "")
    );

    if (
      !Number.isFinite(comparableDate) ||
      comparableDate > previousIssueDate
    ) {
      throw new TypeError("احکام نمونه باید از جدیدترین به قدیمی‌ترین مرتب باشند.");
    }

    previousIssueDate = comparableDate;
  }
}

function createPersonnelOrderDetails(documentRef, order) {
  const fields = [
    ["شماره حکم", order.number],
    ["تاریخ صدور", order.issueDate],
    ["تاریخ اجرا", order.effectiveDate],
    ["عنوان شغل", order.jobTitle],
    ["پست سازمانی", order.position],
    ["واحد سازمانی", order.organizationalUnit],
    ["محل خدمت", order.workplace],
    ["گروه و طبقه شغلی", order.jobGrade],
    ["نوع استخدام", order.employmentType],
    ["وضعیت حکم", order.status]
  ];
  const details = createElement(
    documentRef,
    "dl",
    "staff-profile__order-fields"
  );

  for (const [labelText, valueText] of fields) {
    const field = createElement(
      documentRef,
      "div",
      "staff-profile__order-field"
    );
    field.append(
      createElement(documentRef, "dt", "staff-profile__field-label", labelText),
      createElement(documentRef, "dd", "staff-profile__field-value", valueText)
    );
    details.append(field);
  }

  return details;
}

function createPersonnelOrdersSection(documentRef, orders) {
  const section = createElement(
    documentRef,
    "article",
    "staff-profile__section staff-profile__orders"
  );
  section.setAttribute("data-profile-section", "orders");
  section.setAttribute("aria-labelledby", "staff-profile-orders-title");

  const heading = createElement(
    documentRef,
    "h3",
    "staff-profile__section-title",
    "احکام کارگزینی"
  );
  heading.id = "staff-profile-orders-title";

  const notice = createElement(
    documentRef,
    "p",
    "staff-profile__orders-notice",
    "احکام این بخش ساختگی، فقط‌خواندنی و صرفاً برای نمایش سابقه هستند."
  );
  notice.setAttribute("role", "note");

  const orderList = createElement(
    documentRef,
    "div",
    "staff-profile__order-list"
  );
  orderList.setAttribute("role", "list");
  orderList.setAttribute("aria-label", "فهرست احکام کارگزینی از جدیدترین");

  const detailRegion = createElement(
    documentRef,
    "section",
    "staff-profile__order-detail"
  );
  detailRegion.setAttribute("role", "region");
  detailRegion.setAttribute("aria-live", "polite");
  detailRegion.setAttribute(
    "aria-labelledby",
    "staff-profile-order-detail-title"
  );

  const detailHeading = createElement(
    documentRef,
    "h4",
    "staff-profile__order-detail-title",
    "جزئیات حکم انتخاب‌شده"
  );
  detailHeading.id = "staff-profile-order-detail-title";

  const detailSummary = createElement(
    documentRef,
    "p",
    "staff-profile__order-summary"
  );

  const orderButtons = new Map();

  function selectOrder(order) {
    for (const [orderId, button] of orderButtons) {
      button.setAttribute("aria-pressed", String(orderId === order.id));
    }

    detailSummary.textContent = order.summary;
    detailRegion.replaceChildren(
      detailHeading,
      detailSummary,
      createPersonnelOrderDetails(documentRef, order)
    );
  }

  for (const order of orders) {
    const item = createElement(
      documentRef,
      "article",
      "staff-profile__order-item"
    );
    item.setAttribute("role", "listitem");

    const button = createElement(
      documentRef,
      "button",
      "staff-profile__order-select",
      `حکم شماره ${order.number}`
    );
    button.type = "button";
    button.setAttribute("data-order-id", order.id);
    button.setAttribute("aria-pressed", "false");

    const metadata = createElement(
      documentRef,
      "p",
      "staff-profile__order-meta",
      `تاریخ صدور: ${order.issueDate} · تاریخ اجرا: ${order.effectiveDate}`
    );

    button.addEventListener("click", () => selectOrder(order));
    orderButtons.set(order.id, button);
    item.append(button, metadata);
    orderList.append(item);
  }

  detailRegion.append(detailHeading, detailSummary);
  selectOrder(orders[0]);
  section.append(heading, notice, orderList, detailRegion);
  return section;
}

function validateAmountRows(rows, sectionName) {
  if (
    !Array.isArray(rows) ||
    rows.length === 0 ||
    rows.some(
      (row) =>
        !row ||
        typeof row.label !== "string" ||
        !row.label.trim() ||
        !Number.isSafeInteger(row.amount) ||
        row.amount < 0
    )
  ) {
    throw new TypeError(`ردیف‌های نمونه بخش ${sectionName} معتبر نیستند.`);
  }
}

function sumAmounts(rows) {
  return rows.reduce((total, row) => total + row.amount, 0);
}

function formatAmount(amount, currency) {
  return `${new Intl.NumberFormat("fa-IR").format(amount)} ${currency}`;
}

function createSensitiveToggle(documentRef, field, valueElement) {
  const button = createElement(
    documentRef,
    "button",
    "staff-profile__sensitive-toggle",
    "نمایش"
  );
  button.setAttribute("type", "button");
  button.setAttribute("data-sensitive-toggle", "true");
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", `نمایش ${field.label.trim()}`);

  button.addEventListener("click", () => {
    const isRevealed = button.getAttribute("aria-pressed") === "true";
    const nextRevealed = !isRevealed;

    valueElement.textContent = nextRevealed
      ? field.value.trim()
      : field.maskedValue.trim();
    button.setAttribute("aria-pressed", String(nextRevealed));
    button.setAttribute(
      "aria-label",
      `${nextRevealed ? "پنهان‌سازی" : "نمایش"} ${field.label.trim()}`
    );
    button.textContent = nextRevealed ? "پنهان‌سازی" : "نمایش";
  });

  return button;
}

function createInfoSection(documentRef, { id, title, fields }) {
  const section = createElement(
    documentRef,
    "article",
    "staff-profile__section"
  );
  const headingId = `staff-profile-${id}-title`;
  section.setAttribute("aria-labelledby", headingId);
  section.setAttribute("data-profile-section", id);

  const heading = createElement(
    documentRef,
    "h3",
    "staff-profile__section-title",
    title
  );
  heading.id = headingId;

  const details = createElement(
    documentRef,
    "dl",
    "staff-profile__details"
  );

  for (const field of fields) {
    const detail = createElement(
      documentRef,
      "div",
      "staff-profile__detail"
    );
    const label = createElement(
      documentRef,
      "dt",
      "staff-profile__field-label",
      field.label.trim()
    );
    const value = createElement(
      documentRef,
      "dd",
      "staff-profile__field-value",
      field.sensitive === true
        ? field.maskedValue.trim()
        : field.value.trim()
    );

    detail.append(label, value);

    if (field.sensitive === true) {
      detail.setAttribute("data-sensitive-field", "true");
      detail.append(createSensitiveToggle(documentRef, field, value));
    }

    details.append(detail);
  }

  section.append(heading, details);
  return section;
}

function createAmountTable(documentRef, title, rows, currency) {
  const wrapper = createElement(
    documentRef,
    "section",
    "staff-profile__amount-group"
  );
  const heading = createElement(
    documentRef,
    "h4",
    "staff-profile__amount-title",
    title
  );
  const table = createElement(
    documentRef,
    "table",
    "staff-profile__amount-table"
  );
  const caption = createElement(
    documentRef,
    "caption",
    "staff-profile__amount-caption",
    `${title} به ${currency}`
  );
  const head = createElement(documentRef, "thead");
  const headerRow = createElement(documentRef, "tr");
  const labelHeading = createElement(documentRef, "th", "", "شرح");
  const amountHeading = createElement(
    documentRef,
    "th",
    "",
    `مبلغ (${currency})`
  );
  amountHeading.setAttribute("scope", "col");
  labelHeading.setAttribute("scope", "col");
  headerRow.append(labelHeading, amountHeading);
  head.append(headerRow);

  const body = createElement(documentRef, "tbody");

  for (const row of rows) {
    const tableRow = createElement(documentRef, "tr");
    const labelCell = createElement(documentRef, "th", "", row.label);
    const amountCell = createElement(
      documentRef,
      "td",
      "staff-profile__amount-value",
      new Intl.NumberFormat("fa-IR").format(row.amount)
    );
    labelCell.setAttribute("scope", "row");
    tableRow.append(labelCell, amountCell);
    body.append(tableRow);
  }

  const total = sumAmounts(rows);
  const footer = createElement(documentRef, "tfoot");
  const totalRow = createElement(documentRef, "tr");
  const totalLabel = createElement(documentRef, "th", "", "جمع");
  const totalValue = createElement(
    documentRef,
    "td",
    "staff-profile__amount-value",
    new Intl.NumberFormat("fa-IR").format(total)
  );
  totalLabel.setAttribute("scope", "row");
  totalRow.append(totalLabel, totalValue);
  footer.append(totalRow);

  table.append(caption, head, body, footer);
  wrapper.append(heading, table);
  return wrapper;
}

function createCompensationSection(documentRef, compensation) {
  const section = createElement(
    documentRef,
    "article",
    "staff-profile__section staff-profile__compensation"
  );
  section.setAttribute("data-profile-section", "compensation");
  section.setAttribute("aria-labelledby", "staff-profile-compensation-title");

  const heading = createElement(
    documentRef,
    "h3",
    "staff-profile__section-title",
    "حقوق و مزایا"
  );
  heading.id = "staff-profile-compensation-title";

  const notice = createElement(
    documentRef,
    "p",
    "staff-profile__compensation-notice",
    "مبالغ این بخش کاملاً ساختگی و صرفاً برای نمایش رابط کاربری هستند."
  );
  notice.setAttribute("role", "note");

  const summary = createElement(
    documentRef,
    "div",
    "staff-profile__fields staff-profile__compensation-summary"
  );
  summary.setAttribute("role", "list");
  summary.setAttribute("aria-label", "خلاصه حقوق و مزایا");

  const periodField = createSummaryField(documentRef, "دوره پرداخت", "");
  const grossField = createSummaryField(documentRef, "جمع پرداختی‌ها", "");
  const deductionsField = createSummaryField(documentRef, "جمع کسورات", "");
  const netField = createSummaryField(
    documentRef,
    "خالص پرداختی",
    "",
    "staff-profile__field--highlight"
  );
  const periodValue = periodField.querySelector(".staff-profile__field-value");
  const grossValue = grossField.querySelector(".staff-profile__field-value");
  const deductionsValue = deductionsField.querySelector(
    ".staff-profile__field-value"
  );
  const netValue = netField.querySelector(".staff-profile__field-value");
  summary.append(periodField, grossField, deductionsField, netField);

  const toggle = createElement(
    documentRef,
    "button",
    "staff-profile__compensation-toggle",
    "مشاهده جزئیات حقوق"
  );
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "staff-profile-compensation-details");

  const details = createElement(
    documentRef,
    "div",
    "staff-profile__compensation-details"
  );
  details.id = "staff-profile-compensation-details";
  details.hidden = true;
  details.setAttribute("aria-live", "polite");

  const periodControl = createElement(
    documentRef,
    "div",
    "staff-profile__period-control"
  );
  const periodLabel = createElement(
    documentRef,
    "label",
    "staff-profile__period-label",
    "انتخاب دوره حقوق"
  );
  periodLabel.htmlFor = "staff-profile-compensation-period";
  const periodSelect = createElement(
    documentRef,
    "select",
    "staff-profile__period-select"
  );
  periodSelect.id = "staff-profile-compensation-period";
  periodSelect.setAttribute("aria-label", "انتخاب دوره حقوق و مزایا");

  for (const period of compensation.periods) {
    const option = createElement(
      documentRef,
      "option",
      "",
      period.label
    );
    option.value = period.id;
    periodSelect.append(option);
  }
  periodControl.append(periodLabel, periodSelect);

  const paymentDate = createElement(
    documentRef,
    "p",
    "staff-profile__payment-date"
  );
  const tables = createElement(
    documentRef,
    "div",
    "staff-profile__amount-tables"
  );

  function renderPeriod(period) {
    const gross = sumAmounts(period.earnings);
    const deductions = sumAmounts(period.deductions);
    const net = gross - deductions;

    periodValue.textContent = period.label;
    grossValue.textContent = formatAmount(gross, compensation.currency);
    deductionsValue.textContent = formatAmount(
      deductions,
      compensation.currency
    );
    netValue.textContent = formatAmount(net, compensation.currency);
    paymentDate.textContent = `تاریخ پرداخت نمونه: ${period.paymentDate}`;

    tables.replaceChildren(
      createAmountTable(
        documentRef,
        "پرداختی‌ها",
        period.earnings,
        compensation.currency
      ),
      createAmountTable(
        documentRef,
        "کسورات",
        period.deductions,
        compensation.currency
      )
    );
  }

  periodSelect.addEventListener("change", () => {
    const selectedPeriod = compensation.periods.find(
      (period) => period.id === periodSelect.value
    );

    if (selectedPeriod) {
      renderPeriod(selectedPeriod);
    }
  });

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    const nextExpanded = !expanded;
    details.hidden = !nextExpanded;
    toggle.setAttribute("aria-expanded", String(nextExpanded));
    toggle.textContent = nextExpanded
      ? "بستن جزئیات حقوق"
      : "مشاهده جزئیات حقوق";
  });

  details.append(periodControl, paymentDate, tables);
  renderPeriod(compensation.periods[0]);
  section.append(heading, notice, summary, toggle, details);
  return section;
}

/**
 * صفحه مشخصات پرسنل را با داده‌های ساختگی می‌سازد.
 * فیلدهای حساس در حالت اولیه پوشیده‌اند و فقط با اقدام مستقیم کاربر آشکار می‌شوند.
 */
export function createStaffProfilePage({
  documentRef = document,
  displayName,
  profile
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت صفحه پرسنل، یک سند معتبر لازم است.");
  }

  if (typeof displayName !== "string" || !displayName.trim()) {
    throw new TypeError("نام نمایشی پروفایل باید مشخص باشد.");
  }

  const requiredFields = [
    "personnelNumber",
    "jobTitle",
    "organizationalUnit",
    "workplace"
  ];

  if (
    !profile ||
    requiredFields.some(
      (field) =>
        typeof profile[field] !== "string" || !profile[field].trim()
    )
  ) {
    throw new TypeError("اطلاعات نمونه خلاصه پروفایل کامل و معتبر نیست.");
  }

  validateFields(profile.identity, "هویتی");
  validateFields(profile.employment, "استخدامی و سازمانی");
  validateFields(profile.contact, "تماس");
  validateFields(profile.banking, "بانکی");
  validateCompensation(profile.compensation);
  validatePersonnelOrders(profile.personnelOrders);

  const page = createElement(
    documentRef,
    "section",
    "staff-profile"
  );
  page.setAttribute("aria-labelledby", "staff-profile-title");
  page.setAttribute("data-page", "staff-profile");

  const pageHeader = createElement(
    documentRef,
    "header",
    "staff-profile__header"
  );
  const title = createElement(
    documentRef,
    "h2",
    "staff-profile__title",
    "مشخصات پرسنل"
  );
  title.id = "staff-profile-title";
  pageHeader.append(
    createElement(
      documentRef,
      "p",
      "staff-profile__eyebrow",
      "پروفایل کارمند · نسخه نمایشی"
    ),
    title,
    createElement(
      documentRef,
      "p",
      "staff-profile__description",
      "اطلاعات نمونه هویتی، استخدامی، تماس، بانکی و حقوق و مزایا در این صفحه نمایش داده می‌شود."
    )
  );

  const demoNotice = createElement(
    documentRef,
    "p",
    "staff-profile__demo-notice",
    "تمام اطلاعات این صفحه ساختگی است و به سامانه واقعی سازمان متصل نیست."
  );
  demoNotice.setAttribute("role", "note");

  const summaryCard = createElement(
    documentRef,
    "article",
    "staff-profile__summary"
  );
  summaryCard.setAttribute("aria-label", "خلاصه مشخصات نمونه کارمند");

  const avatar = createElement(
    documentRef,
    "div",
    "staff-profile__avatar",
    "ع‌م"
  );
  avatar.setAttribute("aria-hidden", "true");

  const identity = createElement(
    documentRef,
    "div",
    "staff-profile__identity"
  );
  identity.append(
    createElement(
      documentRef,
      "h3",
      "staff-profile__name",
      displayName.trim()
    ),
    createElement(
      documentRef,
      "p",
      "staff-profile__job-title",
      profile.jobTitle.trim()
    )
  );

  const summaryFields = createElement(
    documentRef,
    "div",
    "staff-profile__fields"
  );
  summaryFields.setAttribute("role", "list");
  summaryFields.setAttribute("aria-label", "اطلاعات خلاصه کارمند");
  summaryFields.append(
    createSummaryField(
      documentRef,
      "شماره پرسنلی",
      profile.personnelNumber.trim()
    ),
    createSummaryField(
      documentRef,
      "واحد سازمانی",
      profile.organizationalUnit.trim()
    ),
    createSummaryField(
      documentRef,
      "محل خدمت",
      profile.workplace.trim()
    )
  );

  summaryCard.append(avatar, identity, summaryFields);

  const sections = [
    createInfoSection(documentRef, {
      id: "identity",
      title: "اطلاعات هویتی",
      fields: profile.identity
    }),
    createInfoSection(documentRef, {
      id: "employment",
      title: "اطلاعات استخدامی و سازمانی",
      fields: profile.employment
    }),
    createInfoSection(documentRef, {
      id: "contact",
      title: "اطلاعات تماس",
      fields: profile.contact
    }),
    createInfoSection(documentRef, {
      id: "banking",
      title: "اطلاعات بانکی",
      fields: profile.banking
    }),
    createCompensationSection(documentRef, profile.compensation),
    createPersonnelOrdersSection(documentRef, profile.personnelOrders)
  ];

  page.append(pageHeader, demoNotice, summaryCard, ...sections);
  return page;
}
