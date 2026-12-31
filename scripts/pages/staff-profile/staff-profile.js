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
        !field.value.trim()
    )
  ) {
    throw new TypeError(`اطلاعات نمونه بخش ${sectionName} کامل و معتبر نیست.`);
  }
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
      field.value.trim()
    );

    detail.append(label, value);
    details.append(detail);
  }

  section.append(heading, details);
  return section;
}

/**
 * صفحه مشخصات پرسنل را با داده‌های ساختگی می‌سازد.
 * اطلاعات بانکی و حقوقی در وظایف بعدی اضافه می‌شوند.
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
      "اطلاعات نمونه هویتی، شغلی و راه‌های تماس در این صفحه نمایش داده می‌شود."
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

  const identitySection = createInfoSection(documentRef, {
    id: "identity",
    title: "اطلاعات هویتی",
    fields: profile.identity
  });
  const employmentSection = createInfoSection(documentRef, {
    id: "employment",
    title: "اطلاعات استخدامی و سازمانی",
    fields: profile.employment
  });
  const contactSection = createInfoSection(documentRef, {
    id: "contact",
    title: "اطلاعات تماس",
    fields: profile.contact
  });

  page.append(
    pageHeader,
    demoNotice,
    summaryCard,
    identitySection,
    employmentSection,
    contactSection
  );
  return page;
}
