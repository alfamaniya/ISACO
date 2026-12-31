/**
 * داده‌های ساختگی پروفایل برای پیش‌نمایش ISACO
 * این مقادیر از هیچ سامانه سازمانی یا کارمند واقعی دریافت نمی‌شوند.
 * شناسه‌ها و اطلاعات بانکی و تماس زیر صرفاً نمونه غیرعملیاتی هستند.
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
    Object.freeze({
      label: "شماره شناسنامه",
      value: "۱۲۳۴۵۶۷۸",
      maskedValue: "••••۵۶۷۸",
      sensitive: true
    }),
    Object.freeze({
      label: "کد ملی",
      value: "۰۰۱۲۳۴۵۶۷۸",
      maskedValue: "••••••۵۶۷۸",
      sensitive: true
    }),
    Object.freeze({ label: "تاریخ تولد", value: "۱۳۷۰/۰۵/۱۲" })
  ]),
  employment: Object.freeze([
    Object.freeze({ label: "شماره کارت پرسنلی", value: "کارت-۸۴۱۲" }),
    Object.freeze({
      label: "شماره بیمه",
      value: "۱۲۳۴۵۶۷۸۹۰",
      maskedValue: "••••••۷۸۹۰",
      sensitive: true
    }),
    Object.freeze({ label: "تاریخ استخدام", value: "۱۳۹۵/۰۲/۰۱" }),
    Object.freeze({ label: "عنوان شغل", value: "کارشناس فناوری اطلاعات" }),
    Object.freeze({ label: "پست سازمانی", value: "کارشناس ارشد پشتیبانی سامانه‌ها" }),
    Object.freeze({ label: "واحد یا اداره", value: "واحد فناوری اطلاعات" }),
    Object.freeze({ label: "محل خدمت", value: "دفتر مرکزی" }),
    Object.freeze({ label: "نوع استخدام", value: "قراردادی (نمونه)" }),
    Object.freeze({ label: "وضعیت اشتغال", value: "شاغل (نمونه)" })
  ]),
  contact: Object.freeze([
    Object.freeze({
      label: "شماره موبایل",
      value: "۰۹۱۲۳۴۵۶۷۸۹",
      maskedValue: "۰۹۱۲••••۷۸۹",
      sensitive: true
    }),
    Object.freeze({ label: "تلفن محل کار", value: "۰۲۱-۴۴۴۴۱۲۳۴ · داخلی ۲۱۸" }),
    Object.freeze({ label: "ایمیل سازمانی", value: "staff.demo@example.invalid" }),
    Object.freeze({ label: "نشانی", value: "نشانی نمونه: تهران، خیابان فرضی، پلاک ۱۰" })
  ]),
  banking: Object.freeze([
    Object.freeze({ label: "نام بانک", value: "بانک نمونه" }),
    Object.freeze({
      label: "شماره حساب",
      value: "۰۰۰۰۱۲۳۴۵۶۷۸۹۰۱۲",
      maskedValue: "••••••••••••۹۰۱۲",
      sensitive: true
    }),
    Object.freeze({
      label: "شماره شبا",
      value: "IR00 0000 0000 0000 0000 0000 00",
      maskedValue: "IR•• •••• •••• •••• •••• •••• ••00",
      sensitive: true
    }),
    Object.freeze({ label: "نام صاحب حساب", value: "علیرضا ممقانیان (نمونه)" })
  ]),
  compensation: Object.freeze({
    currency: "تومان",
    periods: Object.freeze([
      Object.freeze({
        id: "1405-09",
        label: "آذر ۱۴۰۵",
        paymentDate: "۱۴۰۵/۰۹/۳۰",
        earnings: Object.freeze([
          Object.freeze({ label: "حقوق پایه", amount: 24500000 }),
          Object.freeze({ label: "مزایای مستمر", amount: 5200000 }),
          Object.freeze({ label: "مزایای غیرمستمر", amount: 2100000 }),
          Object.freeze({ label: "اضافه‌کار", amount: 3000000 }),
          Object.freeze({ label: "سایر پرداختی‌ها", amount: 850000 })
        ]),
        deductions: Object.freeze([
          Object.freeze({ label: "بیمه", amount: 2450000 }),
          Object.freeze({ label: "مالیات", amount: 1350000 }),
          Object.freeze({ label: "قسط وام", amount: 1000000 }),
          Object.freeze({ label: "سایر کسورات", amount: 250000 })
        ])
      }),
      Object.freeze({
        id: "1405-08",
        label: "آبان ۱۴۰۵",
        paymentDate: "۱۴۰۵/۰۸/۳۰",
        earnings: Object.freeze([
          Object.freeze({ label: "حقوق پایه", amount: 24500000 }),
          Object.freeze({ label: "مزایای مستمر", amount: 5200000 }),
          Object.freeze({ label: "مزایای غیرمستمر", amount: 1800000 }),
          Object.freeze({ label: "اضافه‌کار", amount: 2600000 }),
          Object.freeze({ label: "سایر پرداختی‌ها", amount: 500000 })
        ]),
        deductions: Object.freeze([
          Object.freeze({ label: "بیمه", amount: 2450000 }),
          Object.freeze({ label: "مالیات", amount: 1240000 }),
          Object.freeze({ label: "قسط وام", amount: 1000000 }),
          Object.freeze({ label: "سایر کسورات", amount: 200000 })
        ])
      }),
      Object.freeze({
        id: "1405-07",
        label: "مهر ۱۴۰۵",
        paymentDate: "۱۴۰۵/۰۷/۳۰",
        earnings: Object.freeze([
          Object.freeze({ label: "حقوق پایه", amount: 24500000 }),
          Object.freeze({ label: "مزایای مستمر", amount: 5000000 }),
          Object.freeze({ label: "مزایای غیرمستمر", amount: 1500000 }),
          Object.freeze({ label: "اضافه‌کار", amount: 2200000 }),
          Object.freeze({ label: "سایر پرداختی‌ها", amount: 700000 })
        ]),
        deductions: Object.freeze([
          Object.freeze({ label: "بیمه", amount: 2450000 }),
          Object.freeze({ label: "مالیات", amount: 1100000 }),
          Object.freeze({ label: "قسط وام", amount: 1000000 }),
          Object.freeze({ label: "سایر کسورات", amount: 150000 })
        ])
      })
    ])
  }),
  personnelOrders: Object.freeze([
    Object.freeze({
      id: "order-1405-09",
      number: "IS-HR-1405-009 (نمونه)",
      issueDate: "۱۴۰۵/۰۹/۱۵",
      effectiveDate: "۱۴۰۵/۱۰/۰۱",
      jobTitle: "کارشناس فناوری اطلاعات",
      position: "کارشناس ارشد پشتیبانی سامانه‌ها",
      organizationalUnit: "واحد فناوری اطلاعات",
      workplace: "دفتر مرکزی",
      jobGrade: "گروه ۱۲ · طبقه ۳ (نمونه)",
      employmentType: "قراردادی (نمونه)",
      status: "فعال (نمونه)",
      summary: "به‌روزرسانی نمونه عنوان و طبقه شغلی."
    }),
    Object.freeze({
      id: "order-1405-06",
      number: "IS-HR-1405-006 (نمونه)",
      issueDate: "۱۴۰۵/۰۶/۰۱",
      effectiveDate: "۱۴۰۵/۰۶/۱۵",
      jobTitle: "کارشناس فناوری اطلاعات",
      position: "کارشناس پشتیبانی سامانه‌ها",
      organizationalUnit: "واحد فناوری اطلاعات",
      workplace: "دفتر مرکزی",
      jobGrade: "گروه ۱۱ · طبقه ۲ (نمونه)",
      employmentType: "قراردادی (نمونه)",
      status: "جایگزین‌شده (نمونه)",
      summary: "حکم قبلی نمونه پیش از به‌روزرسانی سمت."
    }),
    Object.freeze({
      id: "order-1404-12",
      number: "IS-HR-1404-012 (نمونه)",
      issueDate: "۱۴۰۴/۱۲/۲۰",
      effectiveDate: "۱۴۰۵/۰۱/۰۱",
      jobTitle: "کارشناس فناوری اطلاعات",
      position: "کارشناس پشتیبانی",
      organizationalUnit: "واحد فناوری اطلاعات",
      workplace: "دفتر مرکزی",
      jobGrade: "گروه ۱۰ · طبقه ۱ (نمونه)",
      employmentType: "قراردادی (نمونه)",
      status: "بایگانی‌شده (نمونه)",
      summary: "حکم قدیمی‌تر نمونه برای نمایش سابقه."
    })
  ])
});
