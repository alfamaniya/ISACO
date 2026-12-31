/**
 * داده‌های ساختگی پروفایل برای پیش‌نمایش ISACO
 * این مقادیر از هیچ سامانه سازمانی یا کارمند واقعی دریافت نمی‌شوند.
 * شناسه‌ها و اطلاعات تماس زیر صرفاً نمونه غیرعملیاتی هستند.
 */

export const demoStaffProfile = Object.freeze({
  personnelNumber: "IS-2048",
  jobTitle: "کارشناس فناوری اطلاعات",
  organizationalUnit: "واحد فناوری اطلاعات",
  workplace: "دفتر مرکزی",
  identity: Object.freeze([
    Object.freeze({ label: "نام", value: "علیرضا" }),
    Object.freeze({ label: "نام خانوادگی", value: "ممقانیان" }),
    Object.freeze({ label: "نام پدر", value: "محمدرضا" }),
    Object.freeze({ label: "شماره شناسنامه", value: "••••۱۲۳۴" }),
    Object.freeze({ label: "کد ملی", value: "••••••۱۲۳۴" }),
    Object.freeze({ label: "تاریخ تولد", value: "۱۳۷۰/۰۵/۱۲" })
  ]),
  employment: Object.freeze([
    Object.freeze({ label: "شماره کارت پرسنلی", value: "کارت-۸۴۱۲" }),
    Object.freeze({ label: "شماره بیمه", value: "••••••۴۳۲۱" }),
    Object.freeze({ label: "تاریخ استخدام", value: "۱۳۹۵/۰۲/۰۱" }),
    Object.freeze({ label: "عنوان شغل", value: "کارشناس فناوری اطلاعات" }),
    Object.freeze({ label: "پست سازمانی", value: "کارشناس ارشد پشتیبانی سامانه‌ها" }),
    Object.freeze({ label: "واحد یا اداره", value: "واحد فناوری اطلاعات" }),
    Object.freeze({ label: "محل خدمت", value: "دفتر مرکزی" }),
    Object.freeze({ label: "نوع استخدام", value: "قراردادی (نمونه)" }),
    Object.freeze({ label: "وضعیت اشتغال", value: "شاغل (نمونه)" })
  ]),
  contact: Object.freeze([
    Object.freeze({ label: "شماره موبایل", value: "۰۹۱۲•••۴۵۶۷" }),
    Object.freeze({ label: "تلفن محل کار", value: "۰۲۱-۴۴۴۴۱۲۳۴ · داخلی ۲۱۸" }),
    Object.freeze({ label: "ایمیل سازمانی", value: "staff.demo@example.invalid" }),
    Object.freeze({ label: "نشانی", value: "نشانی نمونه: تهران، خیابان فرضی، پلاک ۱۰" })
  ])
});
