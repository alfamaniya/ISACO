const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");

menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "بستن منو" : "باز کردن منو");
});

mainNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

// Service cards preselect the matching option in the demo booking form.
document.querySelectorAll("[data-service]").forEach((card) => {
  card.addEventListener("click", () => {
    const serviceSelect = document.querySelector("#serviceSelect");
    if (serviceSelect) serviceSelect.value = card.dataset.service;
  });
});

const bookingForm = document.querySelector("#bookingForm");
const formResult = document.querySelector("#formResult");

bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;

  const formData = new FormData(bookingForm);
  const reference = "IS-1405-" + String(Math.floor(1000 + Math.random() * 9000));
  const customerName = String(formData.get("fullName")).trim();

  formResult.hidden = false;
  formResult.innerHTML = `<strong>درخواست آزمایشی ثبت شد، ${escapeHtml(customerName)} عزیز.</strong><br>کد پیگیری نمایشی شما: <b dir="ltr">${reference}</b><br><small>این اطلاعات فقط در همین صفحه نگهداری می‌شود و به سامانه‌ای ارسال نشده است.</small>`;
  bookingForm.reset();
  formResult.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

const trackingForm = document.querySelector("#trackingForm");
const trackingCode = document.querySelector("#trackingCode");
const trackingResult = document.querySelector("#trackingResult");

trackingForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const code = trackingCode.value.trim().toUpperCase();
  trackingResult.hidden = false;

  if (code === "IS-1405-1024") {
    trackingResult.innerHTML = `<strong>درخواست شما در حال انجام است.</strong><br>خودرو: دنا پلاس · خدمت: بررسی فنی<br><div class="progress-line"><span></span></div><div class="progress-caption"><span>ثبت درخواست</span><span>در حال بررسی</span><span>تحویل</span></div>`;
  } else if (/^IS-1405-\d{4}$/.test(code)) {
    trackingResult.textContent = "این کد در محیط نمایشی نمونه شناخته نشد. برای تست، کد IS-1405-1024 را وارد کنید.";
  } else {
    trackingResult.textContent = "فرمت کد صحیح نیست. نمونه کد: IS-1405-1024";
  }
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const target = document.querySelector(anchor.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});