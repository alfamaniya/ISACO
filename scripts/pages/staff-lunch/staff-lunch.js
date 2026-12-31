/**
 * صفحه ثبت ناهار و شام برای نسخه نمایشی ISACO
 * انتخاب ناهار و شام مستقل و وضعیت شام بر پایه داده ساختگی همان روز است.
 */

const MEAL_KEYS = ["main", "bread", "diet", "dinner"];
const MEAL_ROWS = Object.freeze([
  Object.freeze({ key: "main", category: "lunch", label: "ناهار - غذای اصلی" }),
  Object.freeze({ key: "bread", category: "lunch", label: "ناهار - غذای نانی" }),
  Object.freeze({ key: "diet", category: "lunch", label: "ناهار - غذای رژیمی" }),
  Object.freeze({ key: "dinner", category: "dinner", label: "شام" })
]);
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

  if (
    Number.isNaN(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== dateValue
  ) {
    throw new TypeError("تاریخ منو معتبر نیست.");
  }

  return timestamp;
}

function validateMenuWeek(days, knownIds) {
  if (!Array.isArray(days) || days.length !== 7) {
    throw new TypeError("هر بازه منوی نمایشی باید دقیقاً هفت روز داشته باشد.");
  }

  const timestamps = [];

  days.forEach((day) => {
    if (
      !day ||
      typeof day.id !== "string" ||
      !day.id.trim() ||
      knownIds.has(day.id) ||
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

    knownIds.add(day.id);
    timestamps.push(parseMenuDate(day.date));
  });

  if (
    new Date(timestamps[0]).getUTCDay() !== 6 ||
    timestamps.some(
      (timestamp, index) =>
        index > 0 && timestamp - timestamps[index - 1] !== DAY_IN_MILLISECONDS
    )
  ) {
    throw new TypeError("روزهای هر منو باید هفت روز پیوسته از شنبه تا جمعه باشند.");
  }

  return timestamps;
}

function validateMenuWeeks(weeks) {
  if (!Array.isArray(weeks) || weeks.length === 0) {
    throw new TypeError("برای نمایش منو، دست‌کم یک بازه هفت‌روزه لازم است.");
  }

  const knownIds = new Set();
  let lastTimestamp = null;

  weeks.forEach((week) => {
    const timestamps = validateMenuWeek(week, knownIds);

    if (
      lastTimestamp !== null &&
      timestamps[0] - lastTimestamp !== DAY_IN_MILLISECONDS
    ) {
      throw new TypeError("بازه‌های منو باید بدون فاصله و به‌ترتیب زمانی باشند.");
    }

    lastTimestamp = timestamps[timestamps.length - 1];
  });
}

function createMealRow(documentRef, day, meal, selectedLunch, selectedDinner) {
  const row = createElement(documentRef, "div", "staff-lunch__meal-row");
  row.dataset.mealRow = "true";
  row.dataset.mealKey = meal.key;
  row.dataset.mealCategory = meal.category;

  const input = createElement(documentRef, "input", "staff-lunch__meal-checkbox");
  input.type = "checkbox";
  input.id = `staff-lunch-${day.id}-${meal.key}`;
  input.dataset.mealSelect = "true";
  input.dataset.mealDay = day.id;
  input.dataset.mealKey = meal.key;
  input.dataset.mealCategory = meal.category;

  const label = createElement(documentRef, "label", "staff-lunch__meal-label");
  label.htmlFor = input.id;

  const copy = createElement(documentRef, "span", "staff-lunch__meal-copy");
  const type = createElement(
    documentRef,
    "span",
    "staff-lunch__meal-type",
    meal.label
  );
  const name = createElement(
    documentRef,
    "span",
    "staff-lunch__meal-name",
    day.meals[meal.key]
  );
  name.dataset.mealName = "true";
  copy.append(type, name);
  label.append(input, copy);
  row.append(label);

  if (meal.category === "dinner") {
    const eligible = day.dinnerEligible === true;
    const hintId = `staff-lunch-${day.id}-dinner-hint`;
    const hintText = eligible
      ? "بر اساس وضعیت شیفت نمونه، امکان انتخاب شام فعال است."
      : "طبق وضعیت شیفت نمونه، امکان انتخاب شام برای این روز وجود ندارد.";
    const hint = createElement(
      documentRef,
      "span",
      "staff-lunch__meal-hint",
      hintText
    );

    input.disabled = !eligible;
    input.checked = eligible && selectedDinner;
    input.setAttribute("aria-describedby", hintId);
    hint.id = hintId;
    row.append(hint);
  } else {
    input.checked = selectedLunch === meal.key;
  }

  return row;
}

function createMenuDayCard(documentRef, day, selectedLunch, selectedDinner) {
  const article = createElement(documentRef, "article", "staff-lunch__day");
  article.setAttribute("data-menu-day", day.id);
  article.setAttribute("data-menu-date", day.date);
  article.setAttribute("data-dinner-eligible", String(day.dinnerEligible));
  article.setAttribute("data-selected-lunch", selectedLunch ?? "");
  article.setAttribute("data-selected-dinner", String(selectedDinner));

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

  const meals = createElement(documentRef, "section", "staff-lunch__meals");
  meals.setAttribute("aria-label", "انتخاب وعده‌های این روز");
  meals.dataset.menuMeals = "true";

  MEAL_ROWS.forEach((meal) => {
    meals.append(
      createMealRow(documentRef, day, meal, selectedLunch, selectedDinner)
    );
  });

  header.append(title);
  article.append(header, meals);
  article.setAttribute("aria-labelledby", title.id);

  return article;
}

function initializeMealSelection(
  daysList,
  daysById,
  selectedLunchByDay,
  selectedDinnerByDay
) {
  daysList.addEventListener("change", (event) => {
    const input = event.target;

    if (
      !input ||
      input.tagName !== "INPUT" ||
      input.dataset.mealSelect !== "true"
    ) {
      return;
    }

    const dayId = input.dataset.mealDay;
    const mealKey = input.dataset.mealKey;
    const category = input.dataset.mealCategory;
    const dayCard = input.closest("[data-menu-day]");
    const day = daysById.get(dayId);

    if (!dayCard || !day || !mealKey || input.disabled) {
      return;
    }

    if (category === "dinner") {
      if (!day.dinnerEligible) {
        input.checked = false;
        return;
      }

      if (input.checked) {
        selectedDinnerByDay.add(dayId);
      } else {
        selectedDinnerByDay.delete(dayId);
      }

      dayCard.setAttribute(
        "data-selected-dinner",
        String(selectedDinnerByDay.has(dayId))
      );
      return;
    }

    if (category !== "lunch") {
      return;
    }

    if (input.checked) {
      selectedLunchByDay.set(dayId, mealKey);
    } else if (selectedLunchByDay.get(dayId) === mealKey) {
      selectedLunchByDay.delete(dayId);
    }

    const selectedMeal = selectedLunchByDay.get(dayId) ?? "";

    dayCard
      .querySelectorAll('[data-meal-select][data-meal-category="lunch"]')
      .forEach((choice) => {
        choice.checked = choice.dataset.mealKey === selectedMeal;
      });

    dayCard.setAttribute("data-selected-lunch", selectedMeal);
  });
}

/**
 * صفحه هفتگی ناهار و شام را از داده ساختگی و فقط‌خواندنی می‌سازد.
 * انتخاب‌ها بین جابه‌جایی هفته‌ها در حافظه همان صفحه حفظ می‌شوند.
 */
export function createStaffLunchPage({
  documentRef = document,
  days,
  weeks,
  initialWeekIndex
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت صفحه ناهار و شام، یک سند معتبر لازم است.");
  }

  const menuWeeks = weeks ?? (Array.isArray(days) ? [days] : null);
  validateMenuWeeks(menuWeeks);

  const startingWeekIndex = initialWeekIndex ??
    (menuWeeks.length > 1 ? 1 : 0);

  if (
    !Number.isInteger(startingWeekIndex) ||
    startingWeekIndex < 0 ||
    startingWeekIndex >= menuWeeks.length
  ) {
    throw new RangeError("شماره بازه آغازین منو معتبر نیست.");
  }

  const daysById = new Map(
    menuWeeks.flat().map((day) => [day.id, day])
  );
  const selectedLunchByDay = new Map();
  const selectedDinnerByDay = new Set();
  let activeWeekIndex = startingWeekIndex;

  const page = createElement(documentRef, "section", "staff-lunch");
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
  range.dataset.menuWeekNavigation = "true";

  const rangeTitle = createElement(
    documentRef,
    "h3",
    "staff-lunch__range-title",
    "بازه منوی نمایش‌داده‌شده"
  );
  rangeTitle.id = "staff-lunch-range-title";

  const rangeNavigation = createElement(
    documentRef,
    "div",
    "staff-lunch__range-navigation"
  );
  const previousButton = createElement(
    documentRef,
    "button",
    "staff-lunch__week-button",
    "هفته قبل"
  );
  previousButton.type = "button";
  previousButton.dataset.weekNav = "previous";
  previousButton.setAttribute("aria-label", "نمایش هفته قبل");

  const rangeValue = createElement(
    documentRef,
    "p",
    "staff-lunch__range-value"
  );
  rangeValue.setAttribute("data-menu-range", "true");
  rangeValue.setAttribute("aria-live", "polite");

  const nextButton = createElement(
    documentRef,
    "button",
    "staff-lunch__week-button",
    "هفته بعد"
  );
  nextButton.type = "button";
  nextButton.dataset.weekNav = "next";
  nextButton.setAttribute("aria-label", "نمایش هفته بعد");

  rangeNavigation.append(previousButton, rangeValue, nextButton);
  range.append(rangeTitle, rangeNavigation);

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

  const daysList = createElement(documentRef, "div", "staff-lunch__days");
  daysList.setAttribute("data-menu-days", "true");

  function updateRange() {
    const activeDays = menuWeeks[activeWeekIndex];
    const firstDate = new Date(`${activeDays[0].date}T12:00:00.000Z`);
    const lastDate = new Date(
      `${activeDays[activeDays.length - 1].date}T12:00:00.000Z`
    );

    rangeValue.textContent =
      `${PERSIAN_RANGE_FORMATTER.format(firstDate)} تا ${PERSIAN_RANGE_FORMATTER.format(lastDate)}`;
    previousButton.disabled = activeWeekIndex === 0;
    nextButton.disabled = activeWeekIndex === menuWeeks.length - 1;
    range.dataset.weekIndex = String(activeWeekIndex);
  }

  function renderActiveWeek() {
    const activeDays = menuWeeks[activeWeekIndex];
    daysList.replaceChildren();
    daysList.dataset.weekIndex = String(activeWeekIndex);

    activeDays.forEach((day) => {
      daysList.append(
        createMenuDayCard(
          documentRef,
          day,
          selectedLunchByDay.get(day.id) ?? "",
          selectedDinnerByDay.has(day.id)
        )
      );
    });
  }

  range.addEventListener("click", (event) => {
    const button = event.target.closest("[data-week-nav]");

    if (!button || button.disabled) {
      return;
    }

    if (button.dataset.weekNav === "previous" && activeWeekIndex > 0) {
      activeWeekIndex -= 1;
    } else if (
      button.dataset.weekNav === "next" &&
      activeWeekIndex < menuWeeks.length - 1
    ) {
      activeWeekIndex += 1;
    } else {
      return;
    }

    updateRange();
    renderActiveWeek();
  });

  initializeMealSelection(
    daysList,
    daysById,
    selectedLunchByDay,
    selectedDinnerByDay
  );
  updateRange();
  renderActiveWeek();

  daysSection.append(daysList);
  page.append(header, range, notice, daysSection);

  return page;
}
