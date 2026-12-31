/**
 * صفحه ثبت ناهار و شام برای نسخه نمایشی ISACO
 * این مرحله ساختار هفتگی و سربرگ تاریخ‌ها را فراهم می‌کند؛ انتخاب وعده‌ها
 * و ثبت نمایشی در وظایف بعدی R7 اضافه می‌شوند.
 */

const MEAL_KEYS = ["main", "bread", "diet", "dinner"];
const PERSIAN_DAY_FORMATTER = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC"
});
const PERSIAN_RANGE_FORMATTER = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC"
});
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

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

function parseMenuDate(dateValue) {
  if (
    typeof dateValue !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateValue)
  ) {
    throw new TypeError("تاریخ هر روز منو باید با قالب YYYY-MM-DD معتبر باشد.");
  }

  const timestamp = Date.parse(`${dateValue}T00:00:00.000Z`);

  if (Number.isNaN(timestamp)) {
    throw new TypeError("تاریخ منو معتبر نیست.");
  }

  return timestamp;
}

function validateMenuData(days) {
  if (!Array.isArray(days) || days.length !== 7) {
    throw new TypeError("منوی نمایشی باید دقیقاً هفت روز داشته باشد.");
  }

  const ids = new Set();
  const timestamps = [];

  days.forEach((day) => {
    if (
      !day ||
      typeof day.id !== "string" ||
      !day.id.trim() ||
      ids.has(day.id) ||
      typeof day.date !== "string" ||
      day.id !== day.date ||
      !day.meals ||
      MEAL_KEYS.some(
        (key) => typeof day.meals[key] !== "string" || !day.meals[key].trim()
      ) ||
      typeof day.dinnerEligible !== "boolean"
    ) {
      throw new TypeError("اطلاعات هر روز منو باید کامل و دارای شناسه یکتا باشد.");
    }

    ids.add(day.id);
    timestamps.push(parseMenuDate(day.date));
  });

  if (
    timestamps[0] % DAY_IN_MILLISECONDS !== 0 ||
    new Date(timestamps[0]).getUTCDay() !== 6 ||
    timestamps.some(
      (timestamp, index) =>
        index > 0 && timestamp - timestamps[index - 1] !== DAY_IN_MILLISECONDS
    )
  ) {
    throw new TypeError("روزهای منو باید هفت روز پیوسته از شنبه تا جمعه باشند.");
  }
}

function createMenuDayCard(documentRef, day) {
  const article = createElement(
    documentRef,
    "article",
    "staff-lunch__day"
  );
  article.setAttribute("data-menu-day", day.id);
  article.setAttribute("data-menu-date", day.date);

  const header = createElement(
    documentRef,
    "header",
    "staff-lunch__day-header"
  );
  const title = createElement(
    documentRef,
    "h3",
    "staff-lunch__day-title",
    PERSIAN_DAY_FORMATTER.format(new Date(`${day.date}T12:00:00.000Z`))
  );
  title.id = `staff-lunch-day-${day.id}`;

  const placeholder = createElement(
    documentRef,
    "p",
    "staff-lunch__day-placeholder",
    "جزئیات گزینه‌های غذا در گام بعدی به این روز اضافه می‌شود."
  );
  placeholder.setAttribute("role", "note");

  header.append(title);
  article.append(header, placeholder);
  article.setAttribute("aria-labelledby", title.id);

  return article;
}

/**
 * صفحه هفتگی ناهار و شام را از داده ساختگی و فقط‌خواندنی می‌سازد.
 */
export function createStaffLunchPage({
  documentRef = document,
  days
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت صفحه ناهار و شام، یک سند معتبر لازم است.");
  }

  validateMenuData(days);

  const page = createElement(
    documentRef,
    "section",
    "staff-lunch"
  );
  page.setAttribute("data-page", "staff-lunch");
  page.setAttribute("aria-labelledby", "staff-lunch-title");

  const header = createElement(
    documentRef,
    "header",
    "staff-lunch__header"
  );
  const eyebrow = createElement(
    documentRef,
    "p",
    "staff-lunch__eyebrow",
    "برنامه غذایی پرسنل · نسخه نمایشی"
  );
  const title = createElement(
    documentRef,
    "h2",
    "staff-lunch__title",
    "ثبت ناهار و شام پرسنل"
  );
  title.id = "staff-lunch-title";
  const description = createElement(
    documentRef,
    "p",
    "staff-lunch__description",
    "منوی نمونه هفتگی به تفکیک روز نمایش داده می‌شود."
  );
  header.append(eyebrow, title, description);

  const range = createElement(
    documentRef,
    "section",
    "staff-lunch__range"
  );
  range.setAttribute("aria-labelledby", "staff-lunch-range-title");
  const rangeTitle = createElement(
    documentRef,
    "h3",
    "staff-lunch__range-title",
    "بازه منوی نمایش‌داده‌شده"
  );
  rangeTitle.id = "staff-lunch-range-title";

  const firstDate = new Date(`${days[0].date}T12:00:00.000Z`);
  const lastDate = new Date(`${days[days.length - 1].date}T12:00:00.000Z`);
  const rangeValue = createElement(
    documentRef,
    "p",
    "staff-lunch__range-value",
    `${PERSIAN_RANGE_FORMATTER.format(firstDate)} تا ${PERSIAN_RANGE_FORMATTER.format(lastDate)}`
  );
  rangeValue.setAttribute("data-menu-range", "true");
  range.append(rangeTitle, rangeValue);

  const notice = createElement(
    documentRef,
    "p",
    "staff-lunch__notice",
    "نام غذاها، تاریخ منو و وضعیت شیفت در این پیش‌نمایش ساختگی هستند و هیچ سفارشی به آشپزخانه ارسال نمی‌شود."
  );
  notice.setAttribute("role", "note");

  const daysSection = createElement(
    documentRef,
    "section",
    "staff-lunch__days-section"
  );
  daysSection.setAttribute("aria-label", "روزهای منوی هفتگی");

  const daysList = createElement(
    documentRef,
    "div",
    "staff-lunch__days"
  );
  daysList.setAttribute("data-menu-days", "true");
  days.forEach((day) => {
    daysList.append(createMenuDayCard(documentRef, day));
  });

  daysSection.append(daysList);
  page.append(header, range, notice, daysSection);

  return page;
}
