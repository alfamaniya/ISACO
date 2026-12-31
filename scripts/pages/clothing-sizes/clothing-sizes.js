/**
 * صفحه سایز البسه برای نسخه نمایشی ISACO
 * انتخاب هر قلم مستقل است و هیچ داده‌ای به سامانه بیرونی ارسال نمی‌شود.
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

function validateClothingData(items, sizes) {
  if (
    !Array.isArray(items) ||
    items.length !== 13 ||
    !Array.isArray(sizes) ||
    sizes.length !== 9
  ) {
    throw new TypeError("فهرست ۱۳ قلم لباس و ۹ گزینه سایز باید کامل باشد.");
  }

  const itemIds = new Set();
  const itemLabels = new Set();

  for (const item of items) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !item.id.trim() ||
      typeof item.label !== "string" ||
      !item.label.trim() ||
      itemIds.has(item.id) ||
      itemLabels.has(item.label)
    ) {
      throw new TypeError("شناسه و عنوان اقلام لباس باید یکتا و معتبر باشند.");
    }

    itemIds.add(item.id);
    itemLabels.add(item.label);
  }

  const expectedSizes = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];

  if (
    sizes.some((size, index) => size !== expectedSizes[index]) ||
    new Set(sizes).size !== sizes.length
  ) {
    throw new TypeError("ترتیب گزینه‌های سایز باید از S تا 6XL باشد.");
  }
}

function createSizeOption(documentRef, item, size, index) {
  const option = createElement(
    documentRef,
    "label",
    "clothing-sizes__option"
  );
  const input = createElement(
    documentRef,
    "input",
    "clothing-sizes__option-input"
  );
  const inputId = `clothing-size-${item.id}-${index}`;

  input.type = "radio";
  input.id = inputId;
  input.name = `clothing-size-${item.id}`;
  input.value = size;
  input.setAttribute("aria-label", `${item.label}؛ سایز ${size}`);

  const sizeLabel = createElement(
    documentRef,
    "span",
    "clothing-sizes__option-label",
    size
  );

  option.htmlFor = inputId;
  option.append(input, sizeLabel);
  return { option, input };
}

function createClothingItemRow(documentRef, item, sizes, onSelectionChange) {
  const row = createElement(
    documentRef,
    "article",
    "clothing-sizes__item"
  );
  row.setAttribute("data-clothing-item", item.id);

  const fieldset = createElement(
    documentRef,
    "fieldset",
    "clothing-sizes__fieldset"
  );
  const legend = createElement(
    documentRef,
    "legend",
    "clothing-sizes__item-name",
    item.label
  );
  const options = createElement(
    documentRef,
    "div",
    "clothing-sizes__options"
  );

  sizes.forEach((size, index) => {
    const { option, input } = createSizeOption(
      documentRef,
      item,
      size,
      index
    );
    input.addEventListener("change", () => {
      if (input.checked) {
        onSelectionChange(item, size);
      }
    });
    options.append(option);
  });

  fieldset.append(legend, options);
  row.append(fieldset);
  return row;
}

function createSelectionSummary(documentRef, items) {
  const summary = createElement(
    documentRef,
    "section",
    "clothing-sizes__summary"
  );
  summary.setAttribute("aria-labelledby", "clothing-sizes-summary-title");
  summary.setAttribute("data-clothing-summary", "true");

  const heading = createElement(
    documentRef,
    "h3",
    "clothing-sizes__section-title",
    "خلاصه انتخاب‌ها"
  );
  heading.id = "clothing-sizes-summary-title";

  const count = createElement(
    documentRef,
    "p",
    "clothing-sizes__selection-count",
    `۰ از ${new Intl.NumberFormat("fa-IR").format(items.length)} قلم انتخاب شده`
  );
  count.setAttribute("data-clothing-selection-count", "true");
  count.setAttribute("role", "status");
  count.setAttribute("aria-live", "polite");

  const list = createElement(
    documentRef,
    "ul",
    "clothing-sizes__summary-list"
  );
  list.setAttribute("data-clothing-summary-list", "true");

  const empty = createElement(
    documentRef,
    "p",
    "clothing-sizes__summary-empty",
    "هنوز سایزی انتخاب نشده است."
  );
  empty.setAttribute("data-clothing-summary-empty", "true");

  summary.append(heading, count, empty, list);
  return { summary, count, list, empty };
}

/**
 * صفحه سایز البسه را از داده‌های ساختگی و فقط‌خواندنی می‌سازد.
 * ثبت انتخاب‌ها صرفاً پیام نمایشی دارد و ذخیره پایدار انجام نمی‌شود.
 */
export function createClothingSizesPage({
  documentRef = document,
  items,
  sizes
} = {}) {
  if (!documentRef || typeof documentRef.createElement !== "function") {
    throw new TypeError("برای ساخت صفحه سایز البسه، یک سند معتبر لازم است.");
  }

  validateClothingData(items, sizes);

  const page = createElement(
    documentRef,
    "section",
    "clothing-sizes"
  );
  page.setAttribute("data-page", "clothing-sizes");
  page.setAttribute("aria-labelledby", "clothing-sizes-title");

  const header = createElement(
    documentRef,
    "header",
    "clothing-sizes__header"
  );
  const eyebrow = createElement(
    documentRef,
    "p",
    "clothing-sizes__eyebrow",
    "مشخصات لباس پرسنل · نسخه نمایشی"
  );
  const title = createElement(
    documentRef,
    "h2",
    "clothing-sizes__title",
    "مشخصات سایز البسه پرسنل"
  );
  title.id = "clothing-sizes-title";
  const description = createElement(
    documentRef,
    "p",
    "clothing-sizes__description",
    "برای هر قلم لباس، یک سایز مستقل انتخاب کنید. انتخاب همه اقلام اجباری نیست."
  );
  header.append(eyebrow, title, description);

  const notice = createElement(
    documentRef,
    "p",
    "clothing-sizes__notice",
    "این اطلاعات نمونه و ساختگی هستند؛ ثبت این صفحه به معنی درخواست یا تحویل لباس نیست."
  );
  notice.setAttribute("role", "note");

  const list = createElement(
    documentRef,
    "div",
    "clothing-sizes__list"
  );
  list.setAttribute("aria-label", "فهرست ۱۳ قلم لباس");
  list.setAttribute("data-clothing-list", "true");

  const selections = new Map();
  const {
    summary,
    count,
    list: summaryList,
    empty
  } = createSelectionSummary(documentRef, items);

  const saveButton = createElement(
    documentRef,
    "button",
    "clothing-sizes__save",
    "ثبت نمایشی سایزهای انتخاب‌شده"
  );
  saveButton.type = "button";
  saveButton.disabled = true;
  saveButton.setAttribute("data-clothing-save", "true");

  const saveStatus = createElement(
    documentRef,
    "p",
    "clothing-sizes__save-status"
  );
  saveStatus.setAttribute("role", "status");
  saveStatus.setAttribute("aria-live", "polite");
  saveStatus.setAttribute("data-clothing-save-status", "true");

  function renderSummary() {
    const selectedItems = items.filter((item) => selections.has(item.id));
    const countText = new Intl.NumberFormat("fa-IR").format(selectedItems.length);
    const totalText = new Intl.NumberFormat("fa-IR").format(items.length);

    count.textContent = `${countText} از ${totalText} قلم انتخاب شده`;
    saveButton.disabled = selectedItems.length === 0;
    empty.hidden = selectedItems.length > 0;

    summaryList.replaceChildren(
      ...selectedItems.map((item) => {
        const entry = createElement(
          documentRef,
          "li",
          "clothing-sizes__summary-item"
        );
        const label = createElement(
          documentRef,
          "span",
          "clothing-sizes__summary-name",
          item.label
        );
        const value = createElement(
          documentRef,
          "strong",
          "clothing-sizes__summary-size",
          selections.get(item.id)
        );
        entry.append(label, value);
        return entry;
      })
    );

    saveStatus.textContent = "";
  }

  items.forEach((item) => {
    list.append(
      createClothingItemRow(documentRef, item, sizes, (selectedItem, size) => {
        selections.set(selectedItem.id, size);
        renderSummary();
      })
    );
  });

  saveButton.addEventListener("click", () => {
    if (selections.size === 0) {
      saveStatus.textContent = "برای ثبت نمایشی، ابتدا حداقل یک سایز انتخاب کنید.";
      return;
    }

    const selectedCount = new Intl.NumberFormat("fa-IR").format(selections.size);
    saveStatus.textContent =
      `انتخاب سایز ${selectedCount} قلم لباس در پیش‌نمایش ثبت نمایشی شد. این اطلاعات پس از بارگذاری مجدد ذخیره نمی‌شوند.`;
  });

  page.append(
    header,
    notice,
    list,
    summary,
    saveButton,
    saveStatus
  );

  return page;
}
