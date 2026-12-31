/**
 * داده‌های کاملاً ساختگی منوی هفتگی ناهار و شام برای پیش‌نمایش ISACO
 * سه هفته پیوسته برای بررسی جابه‌جایی بازه فراهم شده‌اند.
 * وضعیت‌های منو، مهلت و شیفت نمونه‌اند و از سامانه سازمانی نمی‌آیند.
 */

function createMenuDay({
  id,
  date,
  main,
  bread,
  diet,
  dinner,
  dinnerEligible,
  menuAvailable = true,
  deadlinePassed = false
}) {
  return Object.freeze({
    id,
    date,
    meals: Object.freeze({ main, bread, diet, dinner }),
    dinnerEligible,
    menuAvailable,
    deadlinePassed
  });
}

function createWeek(days) {
  return Object.freeze(days.map(createMenuDay));
}

export const demoStaffLunchWeeks = Object.freeze([
  createWeek([
    {
      id: "2026-12-19", date: "2026-12-19",
      main: "چلو خورشت قیمه", bread: "ساندویچ مرغ و سبزیجات",
      diet: "مرغ گریل با سالاد فصل", dinner: "خوراک لوبیا چیتی",
      dinnerEligible: true
    },
    {
      id: "2026-12-20", date: "2026-12-20",
      main: "زرشک‌پلو با مرغ", bread: "لقمه کوکو سبزی",
      diet: "ماهی بخارپز با سبزیجات", dinner: "عدس‌پلو با کشمش",
      dinnerEligible: false
    },
    {
      id: "2026-12-21", date: "2026-12-21",
      main: "چلو کباب تابه‌ای", bread: "ساندویچ فلافل",
      diet: "بوقلمون گریل با سبزیجات", dinner: "خوراک مرغ و قارچ",
      dinnerEligible: true,
      deadlinePassed: true
    },
    {
      id: "2026-12-22", date: "2026-12-22",
      main: "لوبیاپلو با گوشت", bread: "ساندویچ پنیر و گردو",
      diet: "خوراک سبزیجات و حبوبات", dinner: "ماکارونی با گوشت",
      dinnerEligible: false,
      menuAvailable: false
    },
    {
      id: "2026-12-23", date: "2026-12-23",
      main: "چلو جوجه‌کباب", bread: "ساندویچ کتلت خانگی",
      diet: "مرغ آب‌پز با سبزیجات", dinner: "خوراک بادمجان و گوشت",
      dinnerEligible: true
    },
    {
      id: "2026-12-24", date: "2026-12-24",
      main: "سبزی‌پلو با ماهی", bread: "نان و پنیر و سبزی",
      diet: "ماهی گریل با سبزیجات", dinner: "خوراک مرغ و برنج",
      dinnerEligible: false
    },
    {
      id: "2026-12-25", date: "2026-12-25",
      main: "چلو خورشت بامیه", bread: "ساندویچ مرغ و قارچ",
      diet: "خوراک لوبیا و سبزیجات", dinner: "خوراک گوشت و قارچ",
      dinnerEligible: true
    }
  ]),
  createWeek([
    {
      id: "2026-12-26", date: "2026-12-26",
      main: "چلو مرغ زعفرانی", bread: "ساندویچ مرغ و قارچ",
      diet: "مرغ گریل با سبزیجات بخارپز", dinner: "خوراک گوشت و سیب‌زمینی",
      dinnerEligible: true
    },
    {
      id: "2026-12-27", date: "2026-12-27",
      main: "زرشک‌پلو با مرغ", bread: "ساندویچ کتلت خانگی",
      diet: "ماهی گریل با سالاد فصل", dinner: "عدس‌پلو با کشمش",
      dinnerEligible: false
    },
    {
      id: "2026-12-28", date: "2026-12-28",
      main: "قیمه‌پلو", bread: "لقمه کوکو سبزی",
      diet: "بوقلمون گریل با سبزیجات", dinner: "خوراک مرغ و قارچ",
      dinnerEligible: true
    },
    {
      id: "2026-12-29", date: "2026-12-29",
      main: "چلو خورشت قورمه‌سبزی", bread: "ساندویچ مرغ ریش‌ریش",
      diet: "خوراک لوبیا و سبزیجات", dinner: "ماکارونی با گوشت",
      dinnerEligible: false,
      deadlinePassed: true
    },
    {
      id: "2026-12-30", date: "2026-12-30",
      main: "لوبیاپلو با گوشت", bread: "ساندویچ فلافل",
      diet: "مرغ آب‌پز با سبزیجات", dinner: "خوراک بادمجان و گوشت",
      dinnerEligible: true,
      menuAvailable: false
    },
    {
      id: "2026-12-31", date: "2026-12-31",
      main: "چلو جوجه‌کباب", bread: "ساندویچ ژامبون مرغ",
      diet: "ماهی بخارپز با سبزیجات", dinner: "خوراک مرغ و برنج",
      dinnerEligible: false
    },
    {
      id: "2027-01-01", date: "2027-01-01",
      main: "چلو خورشت بامیه", bread: "ساندویچ پنیر و گردو",
      diet: "خوراک سبزیجات و حبوبات", dinner: "خوراک گوشت و قارچ",
      dinnerEligible: true
    }
  ]),
  createWeek([
    {
      id: "2027-01-02", date: "2027-01-02",
      main: "چلو کباب کوبیده", bread: "ساندویچ مرغ گریل",
      diet: "ماهی تنوری با سبزیجات", dinner: "خوراک مرغ و ذرت",
      dinnerEligible: false
    },
    {
      id: "2027-01-03", date: "2027-01-03",
      main: "ته‌چین مرغ", bread: "ساندویچ کوکو سیب‌زمینی",
      diet: "خوراک بوقلمون و سبزیجات", dinner: "عدسی و نان سبوس‌دار",
      dinnerEligible: true
    },
    {
      id: "2027-01-04", date: "2027-01-04",
      main: "چلو خورشت فسنجان", bread: "ساندویچ تن ماهی",
      diet: "مرغ گریل با کلم بروکلی", dinner: "خوراک گوشت و لوبیا",
      dinnerEligible: false
    },
    {
      id: "2027-01-05", date: "2027-01-05",
      main: "استانبولی‌پلو", bread: "ساندویچ فلافل",
      diet: "خوراک عدس و سبزیجات", dinner: "چلو مرغ ساده",
      dinnerEligible: true,
      deadlinePassed: true
    },
    {
      id: "2027-01-06", date: "2027-01-06",
      main: "چلو خورشت کرفس", bread: "ساندویچ مرغ و قارچ",
      diet: "ماهی گریل با سالاد", dinner: "خوراک بادمجان",
      dinnerEligible: false,
      menuAvailable: false
    },
    {
      id: "2027-01-07", date: "2027-01-07",
      main: "باقالی‌پلو با مرغ", bread: "نان و پنیر و گردو",
      diet: "خوراک سبزیجات بخارپز", dinner: "ماکارونی سبزیجات",
      dinnerEligible: true
    },
    {
      id: "2027-01-08", date: "2027-01-08",
      main: "چلو خورشت قیمه", bread: "ساندویچ کتلت",
      diet: "مرغ آب‌پز با سالاد", dinner: "خوراک گوشت و قارچ",
      dinnerEligible: false
    }
  ])
]);

export const demoStaffLunchMenu = demoStaffLunchWeeks[1];
