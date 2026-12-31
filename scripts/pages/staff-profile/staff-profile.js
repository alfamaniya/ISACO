/**
 * پوسته و خلاصه صفحه مشخصات پرسنل برای نسخه نمایشی ISACO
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

function createSummaryField(documentRef, label, value) {
  const field = createElement(
    documentRef,
    "article",
    "staff-profile__field"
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

/**
 * صفحه خلاصه مشخصات پرسنل را می‌سازد.
 * profile باید فقط شامل داده‌های ساختگی و غیرحساس نسخه نمایشی باشد.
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
    throw new TypeError("اطلاعات نمونه پروفایل کامل و معتبر نیست.");
  }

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
  pageHeader.append(
    createElement(
      documentRef,
      "p",
      "staff-profile__eyebrow",
      "پروفایل کارمند · نسخه نمایشی"
    ),
    createElement(
      documentRef,
      "h2",
      "staff-profile__title",
      "مشخصات پرسنل"
    ),
    createElement(
      documentRef,
      "p",
      "staff-profile__description",
      "خلاصه اطلاعات نمونه کارمند در این بخش نمایش داده می‌شود."
    )
  );
  pageHeader.querySelector("h2").id = "staff-profile-title";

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

  const fields = createElement(
    documentRef,
    "div",
    "staff-profile__fields"
  );
  fields.setAttribute("role", "list");
  fields.setAttribute("aria-label", "اطلاعات خلاصه کارمند");
  fields.append(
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

  summaryCard.append(avatar, identity, fields);

  page.append(pageHeader, demoNotice, summaryCard);
  return page;
}
