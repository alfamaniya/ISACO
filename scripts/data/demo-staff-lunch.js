/**
 * داده‌های کاملاً ساختگی منوی هفتگی ناهار و شام برای پیش‌نمایش ISACO
 * هیچ‌یک از نام غذاها یا وضعیت‌های شیفت از سامانه سازمانی دریافت نمی‌شوند.
 */

function createMenuDay({
  id,
  date,
  main,
  bread,
  diet,
  dinner,
  dinnerEligible
}) {
  return Object.freeze({
    id,
    date,
    meals: Object.freeze({ main, bread, diet, dinner }),
    dinnerEligible
  });
}

export const demoStaffLunchMenu = Object.freeze([
  createMenuDay({
    id: "2026-12-26",
    date: "2026-12-26",
    main: "چلو مرغ زعفرانی",
    bread: "ساندویچ مرغ و قارچ",
    diet: "مرغ گریل با سبزیجات بخارپز",
    dinner: "خوراک گوشت و سیب‌زمینی",
    dinnerEligible: true
  }),
  createMenuDay({
    id: "2026-12-27",
    date: "2026-12-27",
    main: "زرشک‌پلو با مرغ",
    bread: "ساندویچ کتلت خانگی",
    diet: "ماهی گریل با سالاد فصل",
    dinner: "عدس‌پلو با کشمش",
    dinnerEligible: false
  }),
  createMenuDay({
    id: "2026-12-28",
    date: "2026-12-28",
    main: "قیمه‌پلو",
    bread: "لقمه کوکو سبزی",
    diet: "بوقلمون گریل با سبزیجات",
    dinner: "خوراک مرغ و قارچ",
    dinnerEligible: true
  }),
  createMenuDay({
    id: "2026-12-29",
    date: "2026-12-29",
    main: "چلو خورشت قورمه‌سبزی",
    bread: "ساندویچ مرغ ریش‌ریش",
    diet: "خوراک لوبیا و سبزیجات",
    dinner: "ماکارونی با گوشت",
    dinnerEligible: false
  }),
  createMenuDay({
    id: "2026-12-30",
    date: "2026-12-30",
    main: "لوبیاپلو با گوشت",
    bread: "ساندویچ فلافل",
    diet: "مرغ آب‌پز با سبزیجات",
    dinner: "خوراک بادمجان و گوشت",
    dinnerEligible: true
  }),
  createMenuDay({
    id: "2026-12-31",
    date: "2026-12-31",
    main: "چلو جوجه‌کباب",
    bread: "ساندویچ ژامبون مرغ",
    diet: "ماهی بخارپز با سبزیجات",
    dinner: "خوراک مرغ و برنج",
    dinnerEligible: false
  }),
  createMenuDay({
    id: "2027-01-01",
    date: "2027-01-01",
    main: "چلو خورشت بامیه",
    bread: "ساندویچ پنیر و گردو",
    diet: "خوراک سبزیجات و حبوبات",
    dinner: "خوراک گوشت و قارچ",
    dinnerEligible: true
  })
]);
