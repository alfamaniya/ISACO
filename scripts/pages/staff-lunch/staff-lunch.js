/**
 * صفحه ثبت ناهار و شام برای نسخه نمایشی ISACO
 * همه انتخاب‌ها و ثبت‌ها در حافظه صفحه و صرفاً نمایشی هستند.
 */

const MEAL_KEYS = ["main", "bread", "diet", "dinner"];
const MEAL_ROWS = Object.freeze([
  Object.freeze({ key: "main", category: "lunch", label: "ناهار - غذای اصلی" }),
  Object.freeze({ key: "bread", category: "lunch", label: "ناهار - غذای نانی" }),
  Object.freeze({ key: "diet", category: "lunch", label: "ناهار - غذای رژیمی" }),
  Object.freeze({ key: "dinner", category: "dinner", label: "شام" })
]);
const EMPTY_SELECTION = Object.freeze({ lunch: "", dinner: false });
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
      typeof day.dinnerEligible !== "boolean" ||
      typeof day.menuAvailable !== "boolean" ||
      typeof day.deadlinePassed !== "boolean" ||
      (day.menuAvailable === false && day.deadlinePassed === true)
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

function hasSelection(selection) {
  return Boolean(selection.lunch || selection.dinner);
}

function areSelectionsEqual(first, second) {
  return first.lunch === second.lunch && first.dinner === second.dinner;
}

function formatDay(date) {
  return PERSIAN_DAY_FORMATTER.format(new Date(`${date}T12:00:00.000Z`));
}

function getCurrentSelection(dayId, selectedLunchByDay, selectedDinnerByDay) {
  return {
    lunch: selectedLunchByDay.get(dayId) ?? "",
    dinner: selectedDinnerByDay.has(dayId)
  };
}

function getDaySelectionStatus(
  day,
  selectedLunchByDay,
  selectedDinnerByDay,
  submittedSelections
) {
  if (!day.menuAvailable) {
    return { value: "no-menu", label: "منو اعلام نشده" };
  }

  if (day.deadlinePassed) {
    return { value: "deadline-passed", label: "مهلت پایان‌یافته" };
  }

  const current = getCurrentSelection(
    day.id,
    selectedLunchByDay,
    selectedDinnerByDay
  );
  const submitted = submittedSelections.get(day.id) ?? EMPTY_SELECTION;

  if (areSelectionsEqual(current, submitted)) {
    return hasSelection(current)
      ? { value: "submitted", label: "ثبت‌شده" }
      : { value: "empty", label: "بدون انتخاب" };
  }

  if (hasSelection(current)) {
    return submittedSelections.has(day.id)
      ? { value: "needs-update", label: "نیازمند ثبت مجدد" }
      : { value: "draft", label: "ثبت‌نشده" };
  }

  return hasSelection(submitted)
    ? { value: "cancel-pending", label: "لغو انتخاب؛ در انتظار ثبت" }
    : { value: "empty", label: "بدون انتخاب" };
}

function createMealRow(
  documentRef,
  day,
  meal,
  selectedLunch,
  selectedDinner
) {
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
  const nameText = day.menuAvailable
    ? day.meals[meal.key]
    : "منو هنوز اعلام نشده است";
  const name = createElement(
    documentRef,
    "span",
    "staff-lunch__meal-name",
    nameText
  );
  name.dataset.mealName = "true";
  copy.append(type, name);
  label.append(input, copy);
  row.append(label);

  const isBlocked = !day.menuAvailable || day.deadlinePassed;
  const isDinnerUnavailable = meal.category === "dinner" && !day.dinnerEligible;
  input.disabled = isBlocked || isDinnerUnavailable;

  if (!input.disabled) {
    input.checked = meal.category === "dinner"
      ? selectedDinner
      : selectedLunch === meal.key;
  }

  let hintText = "";
  if (!day.menuAvailable || day.deadlinePassed) {
    input.setAttribute("aria-describedby", `staff-lunch-${day.id}-availability-note`);
  } else if (meal.category === "dinner" && !day.dinnerEligible) {
    hintText = "طبق وضعیت شیفت نمونه، امکان انتخاب شام برای این روز وجود ندارد.";
  } else if (meal.category === "dinner") {
    hintText = "بر اساس وضعیت شیفت نمونه، امکان انتخاب شام فعال است.";
  }

  if (hintText) {
    const hintId = `staff-lunch-${day.id}-${meal.key}-hint`;
    const hint = createElement(
      documentRef,
      "span",
      "staff-lunch__meal-hint",
      hintText
    );
    hint.id = hintId;
    input.setAttribute("aria-describedby", hintId);
    row.append(hint);
  }

  return row;
}

function createMenuDayCard(
  documentRef,
  day,
  selectedLunch,
  selectedDinner,
  status
) {
  const article = createElement(documentRef, "article", "staff-lunch__day");
  article.setAttribute("data-menu-day", day.id);
  article.setAttribute("data-menu-date", day.date);
  article.setAttribute("data-dinner-eligible", String(day.dinnerEligible));
  article.setAttribute("data-menu-available", String(day.menuAvailable));
  article.setAttribute("data-deadline-passed", String(day.deadlinePassed));
  article.setAttribute("data-selected-lunch", selectedLunch ?? "");
  article.setAttribute("data-selected-dinner", String(selectedDinner));
  article.setAttribute("data-selection-status", status.value);

  const header = createElement(
    documentRef,
    "header",
    "staff-lunch__day-header"
  );
  const title = createElement(
    documentRef,
    "h3",
    "staff-lunch__day-title",
    formatDay(day.date)
  );
  title.id = `staff-lunch-day-${day.id}`;

  const statusLabel = createElement(
    documentRef,
    "span",
    "staff-lunch__day-status",
    status.label
  );
  statusLabel.dataset.daySelectionStatus = "true";
  header.append(title, statusLabel);

  const meals = createElement(documentRef, "section", "staff-lunch__meals");
  meals.setAttribute("aria-label", "انتخاب وعده‌های این روز");
  meals.dataset.menuMeals = "true";

  MEAL_ROWS.forEach((meal) => {
    meals.append(
      createMealRow(documentRef, day, meal, selectedLunch, selectedDinner)
    );
  });

  article.append(header);
  if (!day.menuAvailable || day.deadlinePassed) {
    const noteText = day.menuAvailable
      ? "مهلت انتخاب این روز به پایان رسیده است؛ گزینه‌های این روز دیگر قابل تغییر نیستند."
      : "برای این روز هنوز منویی اعلام نشده است؛ پس از اعلام منو امکان انتخاب فراهم می‌شود.";
    const dayNotice = createElement(
      documentRef,
      "p",
      "staff-lunch__day-notice",
      noteText
    );
    dayNotice.id = `staff-lunch-${day.id}-availability-note`;
    dayNotice.setAttribute("role", "note");
    article.append(dayNotice);
  }
  article.append(meals);
  article.setAttribute("aria-labelledby", title.id);

  return article;
}

function initializeMealSelection(
  daysList,
  daysById,
  selectedLunchByDay,
  selectedDinnerByDay,
  updateSelectionUi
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
      if (!day.dinnerEligible || !day.menuAvailable || day.deadlinePassed) {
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
    } else if (category === "lunch") {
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
    } else {
      return;
    }

    updateSelectionUi();
  });
}

/**
 * صفحه هفتگی ناهار و شام را از داده ساختگی و فقط‌خواندنی می‌سازد.
 * انتخاب و ثبت نمایشی بین جابه‌جایی هفته‌ها در حافظه همان صفحه حفظ می‌شوند.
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

  const daysById = new Map(menuWeeks.flat().map((day) => [day.id, day]));
  const selectedLunchByDay = new Map();
  const selectedDinnerByDay = new Set();
  const submittedSelections = new Map();
  let activeWeekIndex = startingWeekIndex;

  const page = createElement(documentRef, "section", "staff-lunch");
  page.setAttribute("data-page", "staff-lunch");
  page.setAttribute("aria-labelledby", "staff-lunch-title");

  const header = createElement(documentRef, "header", "staff-lunch__header");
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

  const range = createElement(documentRef, "section", "staff-lunch__range");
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

  const rangeValue = createElement(documentRef, "p", "staff-lunch__range-value");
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

  const summary = createElement(
    documentRef,
    "section",
    "staff-lunch__summary"
  );
  summary.setAttribute("aria-labelledby", "staff-lunch-summary-title");
  summary.dataset.selectionSummary = "true";

  const summaryHeading = createElement(
    documentRef,
    "h3",
    "staff-lunch__summary-title",
    "خلاصه انتخاب‌های شما"
  );
  summaryHeading.id = "staff-lunch-summary-title";

  const summaryStats = createElement(
    documentRef,
    "p",
    "staff-lunch__summary-stats"
  );
  summaryStats.dataset.summaryStats = "true";
  summaryStats.setAttribute("aria-live", "polite");

  const summaryEmpty = createElement(
    documentRef,
    "p",
    "staff-lunch__summary-empty",
    "هنوز انتخابی انجام نشده است."
  );
  summaryEmpty.dataset.summaryEmpty = "true";

  const summaryList = createElement(
    documentRef,
    "ul",
    "staff-lunch__summary-list"
  );
  summaryList.dataset.summaryList = "true";

  const submitButton = createElement(
    documentRef,
    "button",
    "staff-lunch__submit-button",
    "ثبت نمایشی انتخاب‌ها"
  );
  submitButton.type = "button";
  submitButton.dataset.submitSelections = "true";
  submitButton.disabled = true;

  const submissionMessage = createElement(
    documentRef,
    "p",
    "staff-lunch__submission-message"
  );
  submissionMessage.dataset.submissionMessage = "true";
  submissionMessage.setAttribute("role", "status");
  submissionMessage.setAttribute("aria-live", "polite");
  submissionMessage.hidden = true;

  const summaryFootnote = createElement(
    documentRef,
    "p",
    "staff-lunch__summary-footnote",
    "ثبت این انتخاب‌ها فقط نمایشی است و با بارگذاری مجدد صفحه پاک می‌شود؛ هیچ سفارش واقعی به آشپزخانه ارسال نمی‌شود."
  );

  summary.append(
    summaryHeading,
    summaryStats,
    summaryEmpty,
    summaryList,
    submitButton,
    submissionMessage,
    summaryFootnote
  );

  function getCurrentState(dayId) {
    return getCurrentSelection(dayId, selectedLunchByDay, selectedDinnerByDay);
  }

  function hasPendingChanges() {
    for (const dayId of daysById.keys()) {
      const current = getCurrentState(dayId);
      const submitted = submittedSelections.get(dayId) ?? EMPTY_SELECTION;
      if (!areSelectionsEqual(current, submitted)) {
        return true;
      }
    }
    return false;
  }

  function getSummaryEntries() {
    const entries = [];

    for (const day of daysById.values()) {
      const current = getCurrentState(day.id);
      const submitted = submittedSelections.get(day.id) ?? EMPTY_SELECTION;
      const status = getDaySelectionStatus(
        day,
        selectedLunchByDay,
        selectedDinnerByDay,
        submittedSelections
      );

      if (hasSelection(current)) {
        entries.push({
          day,
          current,
          status,
          cancelled: false
        });
      } else if (hasSelection(submitted) && !areSelectionsEqual(current, submitted)) {
        entries.push({
          day,
          current,
          status,
          cancelled: true
        });
      }
    }

    return entries;
  }

  function updateDayStatuses() {
    daysList.querySelectorAll("[data-menu-day]").forEach((card) => {
      const day = daysById.get(card.dataset.menuDay);
      if (!day) {
        return;
      }

      const status = getDaySelectionStatus(
        day,
        selectedLunchByDay,
        selectedDinnerByDay,
        submittedSelections
      );
      card.dataset.selectionStatus = status.value;
      const statusLabel = card.querySelector("[data-day-selection-status]");
      if (statusLabel) {
        statusLabel.textContent = status.label;
      }
    });
  }

  function updateSummary() {
    const entries = getSummaryEntries();
    const selectedMealCount = entries.reduce((count, entry) => {
      if (entry.cancelled) {
        return count;
      }
      return count + Number(Boolean(entry.current.lunch)) + Number(entry.current.dinner);
    }, 0);
    const selectedDayCount = entries.filter((entry) => !entry.cancelled).length;
    const cancelledDayCount = entries.filter((entry) => entry.cancelled).length;
    const numberFormat = new Intl.NumberFormat("fa-IR");

    summaryStats.textContent =
      `${numberFormat.format(selectedDayCount)} روز دارای انتخاب · ${numberFormat.format(selectedMealCount)} وعده انتخاب‌شده` +
      (cancelledDayCount
        ? ` · ${numberFormat.format(cancelledDayCount)} لغو در انتظار ثبت`
        : "");

    summaryList.replaceChildren();
    entries.forEach(({ day, current, status, cancelled }) => {
      const item = createElement(documentRef, "li", "staff-lunch__summary-item");
      item.dataset.summaryDay = day.id;
      item.dataset.summaryStatus = status.value;

      const itemTitle = createElement(
        documentRef,
        "strong",
        "staff-lunch__summary-day",
        formatDay(day.date)
      );
      const itemDetails = cancelled
        ? "لغو انتخاب قبلی؛ برای اعمال این تغییر، ثبت نمایشی را انجام دهید."
        : [
            current.lunch ? `ناهار: ${day.meals[current.lunch]}` : "",
            current.dinner ? `شام: ${day.meals.dinner}` : ""
          ].filter(Boolean).join(" · ");
      const itemDescription = createElement(
        documentRef,
        "span",
        "staff-lunch__summary-details",
        itemDetails
      );
      const itemStatus = createElement(
        documentRef,
        "span",
        "staff-lunch__summary-status",
        status.label
      );

      item.append(itemTitle, itemDescription, itemStatus);
      summaryList.append(item);
    });

    summaryEmpty.hidden = entries.length > 0;
    summaryList.hidden = entries.length === 0;
    submitButton.disabled = !hasPendingChanges();
    updateDayStatuses();
  }

  function renderActiveWeek() {
    const activeDays = menuWeeks[activeWeekIndex];
    daysList.replaceChildren();
    daysList.dataset.weekIndex = String(activeWeekIndex);

    activeDays.forEach((day) => {
      const status = getDaySelectionStatus(
        day,
        selectedLunchByDay,
        selectedDinnerByDay,
        submittedSelections
      );
      daysList.append(
        createMenuDayCard(
          documentRef,
          day,
          selectedLunchByDay.get(day.id) ?? "",
          selectedDinnerByDay.has(day.id),
          status
        )
      );
    });
  }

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

  submitButton.addEventListener("click", () => {
    if (!hasPendingChanges()) {
      return;
    }

    submittedSelections.clear();
    for (const dayId of daysById.keys()) {
      const current = getCurrentState(dayId);
      submittedSelections.set(dayId, Object.freeze({ ...current }));
    }

    const currentMealCount = Array.from(submittedSelections.values()).reduce(
      (count, selection) =>
        count + Number(Boolean(selection.lunch)) + Number(selection.dinner),
      0
    );

    submissionMessage.textContent = currentMealCount
      ? `ثبت نمایشی ${new Intl.NumberFormat("fa-IR").format(currentMealCount)} وعده با موفقیت انجام شد. این ثبت فقط در همین پیش‌نمایش نگهداری می‌شود.`
      : "لغو انتخاب‌های قبلی به‌صورت نمایشی ثبت شد. این تغییر فقط در همین پیش‌نمایش نگهداری می‌شود.";
    submissionMessage.hidden = false;
    updateSummary();
  });

  initializeMealSelection(
    daysList,
    daysById,
    selectedLunchByDay,
    selectedDinnerByDay,
    () => {
      if (!submissionMessage.hidden && hasPendingChanges()) {
        submissionMessage.textContent =
          "پس از آخرین ثبت، تغییرات تازه‌ای وجود دارد که هنوز ثبت نمایشی نشده‌اند.";
      }
      updateSummary();
    }
  );

  updateRange();
  renderActiveWeek();
  updateSummary();

  daysSection.append(daysList);
  page.append(header, range, notice, daysSection, summary);

  return page;
}
