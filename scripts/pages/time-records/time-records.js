/**
 * صفحه نمایشی ضبط اوقات؛ داده‌های کارت ساعت و درخواست‌ها ساختگی هستند.
 */

const REQUEST_TYPES = Object.freeze([
  {
    id: "hourly-leave",
    title: "مرخصی ساعتی",
    description: "ثبت خروج یا عدم حضور موقت در بخشی از روز کاری",
    symbol: "◷",
    category: "مرخصی"
  },
  {
    id: "daily-leave",
    title: "مرخصی روزانه",
    description: "درخواست مرخصی برای یک روز کاری کامل",
    symbol: "▣",
    category: "مرخصی"
  },
  {
    id: "inter-site",
    title: "مأموریت بین‌سایتی",
    description: "ثبت رفت‌وآمد کاری میان سایت‌ها و شعب سازمان",
    symbol: "⇄",
    category: "مأموریت"
  },
  {
    id: "in-city",
    title: "مأموریت درون‌شهری",
    description: "ثبت مأموریت کاری در محدوده شهر محل خدمت",
    symbol: "⌖",
    category: "مأموریت"
  },
  {
    id: "out-of-city",
    title: "مأموریت برون‌شهری",
    description: "ثبت مأموریت کاری به مقصد شهری دیگر",
    symbol: "↗",
    category: "مأموریت"
  }
]);

const PERSIAN_MONTH_FORMATTER = new Intl.DateTimeFormat(
  "fa-IR-u-ca-persian",
  { year: "numeric", month: "long" }
);
const PERSIAN_DATE_FORMATTER = new Intl.DateTimeFormat(
  "fa-IR-u-ca-persian",
  { weekday: "long", day: "numeric", month: "long", year: "numeric" }
);
const PERSIAN_NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");
const PERSIAN_TIME_FORMATTER = new Intl.NumberFormat("fa-IR", {
  minimumIntegerDigits: 2,
  useGrouping: false
});
const DAY_MILLISECONDS = 24 * 60 * 60 * 1000;

function createElement(documentRef, tagName, className, text) {
  const element = documentRef.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function getPersianMonthKey(date) {
  const parts = PERSIAN_MONTH_FORMATTER.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return `${year}-${month}`;
}

function startOfPersianMonth(date) {
  const start = new Date(date);
  start.setHours(12, 0, 0, 0);
  const monthKey = getPersianMonthKey(start);

  for (let day = 0; day < 32; day += 1) {
    const previous = new Date(start);
    previous.setDate(previous.getDate() - 1);
    if (getPersianMonthKey(previous) !== monthKey) break;
    start.setTime(previous.getTime());
  }

  return start;
}

function getPersianMonthDays(firstDay) {
  const monthKey = getPersianMonthKey(firstDay);
  const days = [];

  for (let offset = 0; offset < 32; offset += 1) {
    const date = new Date(firstDay);
    date.setDate(firstDay.getDate() + offset);
    if (getPersianMonthKey(date) !== monthKey) break;
    days.push(date);
  }

  return days;
}

function formatPersianDate(date) {
  return PERSIAN_DATE_FORMATTER.format(date);
}

function formatTime(hour, minute = 0) {
  return `${PERSIAN_TIME_FORMATTER.format(hour)}:${PERSIAN_TIME_FORMATTER.format(minute)}`;
}

function formatDuration(minutes) {
  if (minutes === null) return "—";
  return `${PERSIAN_TIME_FORMATTER.format(Math.floor(minutes / 60))}:${PERSIAN_TIME_FORMATTER.format(minutes % 60)}`;
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getRequestStatusLabel(status) {
  const labels = {
    submitted: "ارسال‌شده",
    pending: "در انتظار بررسی",
    approved: "تأییدشده",
    rejected: "ردشده",
    draft: "پیش‌نویس"
  };
  return labels[status] ?? "ثبت‌نشده";
}

function createDemoDay(date, dayIndex) {
  const pattern = dayIndex % 11;
  let punches;

  if (pattern === 0) {
    punches = [];
  } else if (pattern === 4) {
    punches = [
      { type: "ورود", time: "۰۸:۰۲" },
      { type: "خروج", time: "۱۲:۱۷" },
      { type: "ورود", time: "۱۲:۵۸" },
      { type: "خروج", time: "۱۷:۰۶" }
    ];
  } else if (pattern === 7) {
    punches = [
      { type: "ورود", time: "۰۸:۱۱" }
    ];
  } else {
    const minute = (dayIndex * 7) % 60;
    punches = [
      { type: "ورود", time: formatTime(7 + (dayIndex % 3), minute) },
      { type: "خروج", time: formatTime(16 + (dayIndex % 2), (minute + 13) % 60) }
    ];
  }

  const hasPunches = punches.length > 0;
  const incompletePunches = punches.length % 2 === 1;
  const attendanceMinutes = hasPunches && !incompletePunches
    ? 450 + (dayIndex % 5) * 12
    : null;

  return {
    date,
    dateKey: toDateKey(date),
    punches,
    entry: hasPunches ? punches[0].time : null,
    exit: hasPunches && !incompletePunches
      ? punches[punches.length - 1].time
      : null,
    attendanceMinutes,
    leaveMinutes: dayIndex % 9 === 2 ? 90 : 0,
    missionMinutes: dayIndex % 13 === 5 ? 120 : 0,
    overtimeMinutes: hasPunches && dayIndex % 6 === 1 ? 35 : 0,
    shortageMinutes: hasPunches && dayIndex % 8 === 3 ? 25 : 0,
    punchStatus: !hasPunches
      ? "no-punch"
      : incompletePunches
        ? "incomplete"
        : "complete"
  };
}

function createStatusBadge(documentRef, label, status) {
  const badge = createElement(
    documentRef,
    "span",
    `time-records__status time-records__status--${status}`,
    label
  );
  return badge;
}

function createMetric(documentRef, label, value, modifier = "") {
  const metric = createElement(
    documentRef,
    "div",
    `time-records__metric${modifier ? ` time-records__metric--${modifier}` : ""}`
  );
  metric.append(
    createElement(documentRef, "span", "time-records__metric-label", label),
    createElement(documentRef, "strong", "time-records__metric-value", value)
  );
  return metric;
}

function addField(documentRef, container, {
  label,
  name,
  type = "text",
  required = false,
  options = null,
  placeholder = "",
  fullWidth = false
}) {
  const field = createElement(
    documentRef,
    "label",
    `time-records__field${fullWidth ? " time-records__field--full" : ""}`
  );
  field.append(createElement(documentRef, "span", "time-records__field-label", label));

  let control;
  if (options) {
    control = createElement(documentRef, "select", "time-records__control");
    const prompt = createElement(documentRef, "option", "", "انتخاب کنید");
    prompt.value = "";
    control.append(prompt);
    options.forEach((optionText) => {
      const option = createElement(documentRef, "option", "", optionText);
      option.value = optionText;
      control.append(option);
    });
  } else if (type === "textarea") {
    control = createElement(documentRef, "textarea", "time-records__control");
    control.rows = 3;
  } else {
    control = createElement(documentRef, "input", "time-records__control");
    control.type = type;
  }

  control.name = name;
  control.required = required;
  control.placeholder = placeholder;
  field.append(control);
  container.append(field);
  return control;
}

function getFormFields(type) {
  const fields = {
    "hourly-leave": [
      { label: "ساعت شروع مرخصی", name: "startTime", type: "time", required: true },
      { label: "ساعت پایان مرخصی", name: "endTime", type: "time", required: true },
      { label: "علت درخواست", name: "reason", type: "textarea", required: true, fullWidth: true }
    ],
    "daily-leave": [
      { label: "نوع مرخصی", name: "leaveType", options: ["استحقاقی", "استعلاجی", "بدون حقوق"], required: true },
      { label: "علت درخواست", name: "reason", type: "textarea", required: true, fullWidth: true }
    ],
    "inter-site": [
      { label: "سایت مبدأ", name: "origin", options: ["ستاد مرکزی", "نمایندگی تهران", "انبار مرکزی"], required: true },
      { label: "سایت مقصد", name: "destination", options: ["ستاد مرکزی", "نمایندگی تهران", "انبار مرکزی"], required: true },
      { label: "ساعت شروع", name: "startTime", type: "time", required: true },
      { label: "ساعت پایان", name: "endTime", type: "time", required: true },
      { label: "موضوع مأموریت", name: "reason", type: "textarea", required: true, fullWidth: true }
    ],
    "in-city": [
      { label: "مقصد مأموریت", name: "destination", required: true, placeholder: "نشانی یا محل مراجعه" },
      { label: "ساعت خروج", name: "startTime", type: "time", required: true },
      { label: "ساعت بازگشت", name: "endTime", type: "time", required: true },
      { label: "موضوع مأموریت", name: "reason", type: "textarea", required: true, fullWidth: true }
    ],
    "out-of-city": [
      { label: "شهر مقصد", name: "city", required: true },
      { label: "محل یا واحد مقصد", name: "destination", required: false },
      { label: "ساعت حرکت", name: "startTime", type: "time", required: true },
      { label: "ساعت بازگشت", name: "endTime", type: "time", required: false },
      { label: "موضوع مأموریت", name: "reason", type: "textarea", required: true, fullWidth: true }
    ]
  };
  return fields[type];
}

function createRequestDialog(documentRef) {
  const dialog = createElement(documentRef, "dialog", "time-records__dialog");
  dialog.setAttribute("data-time-records-dialog", "true");
  dialog.setAttribute("aria-labelledby", "time-records-dialog-title");
  return dialog;
}

function buildTimeRecordsPage({ documentRef }) {
  const page = createElement(documentRef, "section", "time-records");
  page.setAttribute("data-page", "time-records");
  page.setAttribute("aria-label", "ضبط اوقات");
  const content = createElement(documentRef, "div", "time-records__content");
  const dialog = createRequestDialog(documentRef);
  page.append(content, dialog);

  let activeType = null;
  let activeMonth = startOfPersianMonth(new Date());
  let selectedDateKey = null;
  let requestRecords = new Map();

  function getRequestKey(type, dateKey) {
    return `${type.id}:${dateKey}`;
  }

  function seedDemoRequest(type, days) {
    if (days.length < 6) return;
    const seedIndex = {
      "hourly-leave": 4,
      "daily-leave": 9,
      "inter-site": 14,
      "in-city": 19,
      "out-of-city": 24
    }[type.id];
    const day = days[Math.min(seedIndex, days.length - 1)];
    const key = getRequestKey(type, toDateKey(day));
    if (requestRecords.has(key)) return;

    const demoStatus = {
      "hourly-leave": "pending",
      "daily-leave": "approved",
      "inter-site": "submitted",
      "in-city": "rejected",
      "out-of-city": "approved"
    }[type.id];
    requestRecords.set(key, {
      status: demoStatus,
      reason: "نمونه نمایشی؛ این درخواست به سامانه‌ای ارسال نشده است.",
      fields: {}
    });
  }

  function renderHome() {
    activeType = null;
    content.replaceChildren();

    const header = createElement(documentRef, "header", "time-records__page-header");
    const eyebrow = createElement(documentRef, "p", "time-records__eyebrow", "حضور و غیاب");
    const title = createElement(documentRef, "h2", "time-records__title", "ضبط اوقات");
    const intro = createElement(
      documentRef,
      "p",
      "time-records__intro",
      "نوع درخواست را انتخاب کنید؛ اطلاعات ورود و خروج در این صفحه فقط جهت مشاهده است."
    );
    header.append(eyebrow, title, intro);

    const cards = createElement(documentRef, "div", "time-records__type-grid");
    cards.setAttribute("aria-label", "انواع درخواست مرخصی و مأموریت");
    REQUEST_TYPES.forEach((type) => {
      const card = createElement(documentRef, "button", "time-records__type-card");
      card.type = "button";
      card.dataset.timeRecordsType = type.id;
      card.setAttribute("aria-label", `ثبت ${type.title}`);
      const icon = createElement(documentRef, "span", "time-records__type-icon", type.symbol);
      icon.setAttribute("aria-hidden", "true");
      const cardTitle = createElement(documentRef, "strong", "time-records__type-title", type.title);
      const description = createElement(documentRef, "span", "time-records__type-description", type.description);
      const arrow = createElement(documentRef, "span", "time-records__type-arrow", "←");
      arrow.setAttribute("aria-hidden", "true");
      card.append(icon, cardTitle, description, arrow);
      cards.append(card);
    });

    const notice = createElement(
      documentRef,
      "p",
      "time-records__demo-notice",
      "نسخه نمایشی: اطلاعات تردد و درخواست‌ها ساختگی هستند و ثبت‌ها ارسال واقعی نمی‌شوند."
    );
    content.append(header, cards, notice);
  }

  function openPunchDetails(day) {
    dialog.replaceChildren();
    const heading = createElement(
      documentRef,
      "h3",
      "time-records__dialog-title",
      `جزئیات تردد؛ ${formatPersianDate(day.date)}`
    );
    heading.id = "time-records-dialog-title";
    const description = createElement(
      documentRef,
      "p",
      "time-records__dialog-copy",
      day.punches.length
        ? "رویدادهای زیر نمونه و فقط‌خواندنی هستند."
        : "برای این روز تردد نمونه‌ای ثبت نشده است؛ نبود تردد به‌تنهایی به معنی غیبت نیست."
    );
    const list = createElement(documentRef, "ol", "time-records__punch-list");
    day.punches.forEach((punch) => {
      const item = createElement(documentRef, "li", "time-records__punch-item");
      item.append(
        createElement(documentRef, "span", "", punch.type),
        createElement(documentRef, "strong", "", punch.time)
      );
      list.append(item);
    });
    const close = createElement(documentRef, "button", "time-records__button time-records__button--secondary", "بستن");
    close.type = "button";
    close.dataset.dialogClose = "true";
    dialog.append(heading, description, list, close);
    dialog.showModal();
  }

  function openRequestDetails(day, request) {
    dialog.replaceChildren();
    const heading = createElement(
      documentRef,
      "h3",
      "time-records__dialog-title",
      `${activeType.title}؛ ${formatPersianDate(day.date)}`
    );
    heading.id = "time-records-dialog-title";
    const status = createStatusBadge(
      documentRef,
      getRequestStatusLabel(request.status),
      request.status
    );
    const copy = createElement(
      documentRef,
      "p",
      "time-records__dialog-copy",
      request.reason
    );
    const note = createElement(
      documentRef,
      "p",
      "time-records__demo-notice",
      "این سابقه نمونه است و وضعیت آن از فرایند واقعی تأیید دریافت نشده است."
    );
    const close = createElement(documentRef, "button", "time-records__button time-records__button--secondary", "بازگشت به ماه");
    close.type = "button";
    close.dataset.dialogClose = "true";
    dialog.append(heading, status, copy, note, close);
    dialog.showModal();
  }

  function openRequestForm(day) {
    selectedDateKey = day.dateKey;
    dialog.replaceChildren();
    const form = createElement(documentRef, "form", "time-records__form");
    form.dataset.timeRecordsForm = activeType.id;
    const heading = createElement(
      documentRef,
      "h3",
      "time-records__dialog-title",
      `درخواست ${activeType.title}`
    );
    heading.id = "time-records-dialog-title";
    const dateCard = createElement(documentRef, "div", "time-records__form-date");
    dateCard.append(
      createElement(documentRef, "span", "time-records__metric-label", "تاریخ انتخاب‌شده"),
      createElement(documentRef, "strong", "", formatPersianDate(day.date))
    );
    const reference = createElement(
      documentRef,
      "p",
      "time-records__reference",
      `کارت ساعت (فقط‌خواندنی): ورود ${day.entry ?? "ثبت نشده"} · خروج ${day.exit ?? "ثبت نشده"}`
    );
    const fields = createElement(documentRef, "div", "time-records__form-grid");
    getFormFields(activeType.id).forEach((field) => {
      addField(documentRef, fields, field);
    });
    const error = createElement(documentRef, "p", "time-records__form-error");
    error.setAttribute("role", "alert");
    error.dataset.formError = "true";
    const actions = createElement(documentRef, "div", "time-records__form-actions");
    const submit = createElement(documentRef, "button", "time-records__button time-records__button--primary", "ثبت نمایشی درخواست");
    submit.type = "submit";
    const cancel = createElement(documentRef, "button", "time-records__button time-records__button--secondary", "انصراف");
    cancel.type = "button";
    cancel.dataset.dialogClose = "true";
    actions.append(submit, cancel);
    form.append(heading, dateCard, reference, fields, error, actions);
    dialog.append(form);
    dialog.showModal();
  }

  function openDay(day, request) {
    if (request) {
      openRequestDetails(day, request);
    } else {
      openRequestForm(day);
    }
  }

  function renderMonth() {
    const days = getPersianMonthDays(activeMonth);
    seedDemoRequest(activeType, days);
    const monthKey = getPersianMonthKey(activeMonth);
    const monthTitle = PERSIAN_MONTH_FORMATTER.format(activeMonth);
    const rows = days.map((date, index) => createDemoDay(date, index + 1));
    const requests = rows
      .map((day) => requestRecords.get(getRequestKey(activeType, day.dateKey)))
      .filter(Boolean);

    content.replaceChildren();
    const header = createElement(documentRef, "header", "time-records__month-header");
    const back = createElement(documentRef, "button", "time-records__text-button", "بازگشت به انواع درخواست");
    back.type = "button";
    back.dataset.timeRecordsBack = "true";
    const title = createElement(documentRef, "h2", "time-records__title", activeType.title);
    const subtitle = createElement(
      documentRef,
      "p",
      "time-records__intro",
      "روز موردنظر را انتخاب کنید تا فرم درخواست یا سابقه همان روز باز شود."
    );
    header.append(back, title, subtitle);

    const toolbar = createElement(documentRef, "section", "time-records__month-toolbar");
    toolbar.setAttribute("aria-label", "انتخاب ماه");
    const previous = createElement(documentRef, "button", "time-records__month-button", "ماه قبل");
    previous.type = "button";
    previous.dataset.timeRecordsMonth = "-1";
    previous.setAttribute("aria-label", "نمایش ماه قبل");
    const monthLabel = createElement(documentRef, "strong", "time-records__month-label", monthTitle);
    monthLabel.dataset.timeRecordsMonthLabel = monthKey;
    const next = createElement(documentRef, "button", "time-records__month-button", "ماه بعد");
    next.type = "button";
    next.dataset.timeRecordsMonth = "1";
    next.setAttribute("aria-label", "نمایش ماه بعد");
    toolbar.append(previous, monthLabel, next);

    const summary = createElement(documentRef, "section", "time-records__summary");
    summary.setAttribute("aria-label", "خلاصه ماه");
    const countDays = rows.length;
    const presentDays = rows.filter((day) => day.attendanceMinutes !== null).length;
    const totalAttendance = rows.reduce(
      (total, day) => total + (day.attendanceMinutes ?? 0),
      0
    );
    const pendingCount = requests.filter((request) =>
      ["submitted", "pending", "draft"].includes(request.status)
    ).length;
    summary.append(
      createMetric(documentRef, "روزهای ماه", PERSIAN_NUMBER_FORMATTER.format(countDays)),
      createMetric(documentRef, "روزهای دارای تردد", PERSIAN_NUMBER_FORMATTER.format(presentDays)),
      createMetric(documentRef, "مجموع حضور نمونه", formatDuration(totalAttendance)),
      createMetric(documentRef, "درخواست‌های در جریان", PERSIAN_NUMBER_FORMATTER.format(pendingCount))
    );

    const legend = createElement(documentRef, "p", "time-records__legend");
    legend.append(
      createStatusBadge(documentRef, "تردد کامل", "complete"),
      createStatusBadge(documentRef, "تردد ناقص", "incomplete"),
      createStatusBadge(documentRef, "تردد ثبت نشده", "no-punch")
    );

    const dayList = createElement(documentRef, "div", "time-records__day-list");
    dayList.setAttribute("aria-label", `روزهای ${monthTitle}`);
    rows.forEach((day) => {
      const request = requestRecords.get(getRequestKey(activeType, day.dateKey));
      const card = createElement(documentRef, "article", "time-records__day-card");
      card.dataset.timeRecordsDay = day.dateKey;
      card.dataset.punchStatus = day.punchStatus;
      const cardHeader = createElement(documentRef, "div", "time-records__day-header");
      const dateButton = createElement(
        documentRef,
        "button",
        "time-records__date-button",
        formatPersianDate(day.date)
      );
      dateButton.type = "button";
      dateButton.dataset.timeRecordsOpenDay = day.dateKey;
      const status = request
        ? createStatusBadge(
          documentRef,
          getRequestStatusLabel(request.status),
          request.status
        )
        : createStatusBadge(
          documentRef,
          day.punchStatus === "complete"
            ? "تردد کامل"
            : day.punchStatus === "incomplete"
              ? "تردد ناقص"
              : "تردد ثبت نشده",
          day.punchStatus
        );
      cardHeader.append(dateButton, status);

      const punches = createElement(documentRef, "div", "time-records__punch-summary");
      punches.append(
        createMetric(documentRef, "اولین ورود", day.entry ?? "—"),
        createMetric(documentRef, "آخرین خروج", day.exit ?? "—")
      );

      const metrics = createElement(documentRef, "div", "time-records__metrics");
      metrics.append(
        createMetric(documentRef, "مدت حضور", formatDuration(day.attendanceMinutes)),
        createMetric(documentRef, "مرخصی", formatDuration(day.leaveMinutes)),
        createMetric(documentRef, "مأموریت", formatDuration(day.missionMinutes)),
        createMetric(documentRef, "اضافه‌کار", formatDuration(day.overtimeMinutes)),
        createMetric(documentRef, "کسر حضور", formatDuration(day.shortageMinutes))
      );

      const actions = createElement(documentRef, "div", "time-records__day-actions");
      const punchDetails = createElement(
        documentRef,
        "button",
        "time-records__text-button",
        "جزئیات تردد"
      );
      punchDetails.type = "button";
      punchDetails.dataset.timeRecordsPunches = day.dateKey;
      const requestButton = createElement(
        documentRef,
        "button",
        "time-records__button time-records__button--secondary",
        request ? "مشاهده درخواست" : `ثبت ${activeType.category}`
      );
      requestButton.type = "button";
      requestButton.dataset.timeRecordsOpenDay = day.dateKey;
      actions.append(punchDetails, requestButton);
      card.append(cardHeader, punches, metrics, actions);
      dayList.append(card);
    });

    const dataNotice = createElement(
      documentRef,
      "p",
      "time-records__demo-notice",
      "تمام ساعت‌ها و محاسبات این صفحه ساختگی‌اند؛ اطلاعات واقعی کارت ساعت و قواعد محاسبه سازمانی در این پیش‌نمایش در دسترس نیستند."
    );
    content.append(header, toolbar, summary, legend, dayList, dataNotice);
  }

  function render() {
    if (activeType) renderMonth();
    else renderHome();
  }

  page.addEventListener("click", (event) => {
    const typeButton = event.target.closest("[data-time-records-type]");
    if (typeButton) {
      activeType = REQUEST_TYPES.find((type) => type.id === typeButton.dataset.timeRecordsType);
      if (!activeType) throw new TypeError("نوع درخواست ضبط اوقات معتبر نیست.");
      activeMonth = startOfPersianMonth(new Date());
      render();
      return;
    }

    if (event.target.closest("[data-time-records-back]")) {
      activeType = null;
      render();
      return;
    }

    const monthButton = event.target.closest("[data-time-records-month]");
    if (monthButton) {
      const direction = Number(monthButton.dataset.timeRecordsMonth);
      const monthOffset = direction < 0 ? -15 : 40;
      const probe = new Date(activeMonth.getTime() + monthOffset * DAY_MILLISECONDS);
      activeMonth = startOfPersianMonth(probe);
      renderMonth();
      return;
    }

    const punchButton = event.target.closest("[data-time-records-punches]");
    if (punchButton) {
      const day = getPersianMonthDays(activeMonth)
        .map((date, index) => createDemoDay(date, index + 1))
        .find((record) => record.dateKey === punchButton.dataset.timeRecordsPunches);
      if (day) openPunchDetails(day);
      return;
    }

    const openDayButton = event.target.closest("[data-time-records-open-day]");
    if (openDayButton) {
      const day = getPersianMonthDays(activeMonth)
        .map((date, index) => createDemoDay(date, index + 1))
        .find((record) => record.dateKey === openDayButton.dataset.timeRecordsOpenDay);
      if (!day) throw new TypeError("روز انتخاب‌شده در ماه جاری پیدا نشد.");
      const request = requestRecords.get(getRequestKey(activeType, day.dateKey));
      openDay(day, request);
      return;
    }

    if (event.target.closest("[data-dialog-close]")) {
      dialog.close();
    }
  });

  page.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-time-records-form]");
    if (!form) return;
    event.preventDefault();
    const error = form.querySelector("[data-form-error]");
    error.textContent = "";
    if (!form.reportValidity()) return;

    const values = Object.fromEntries(new FormData(form).entries());
    if (values.startTime && values.endTime && values.endTime <= values.startTime) {
      error.textContent = "ساعت پایان باید بعد از ساعت شروع باشد.";
      form.elements.endTime.focus();
      return;
    }

    const key = getRequestKey(activeType, selectedDateKey);
    const request = {
      status: "submitted",
      reason: values.reason || "درخواست نمایشی",
      fields: values
    };
    requestRecords.set(key, request);
    dialog.close();
    renderMonth();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  render();
  return page;
}

export function createTimeRecordsPage({ documentRef = document } = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت صفحه ضبط اوقات، یک سند معتبر لازم است.");
  }
  return buildTimeRecordsPage({ documentRef });
}
