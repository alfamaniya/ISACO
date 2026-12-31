/**
 * کاتالوگ ساختگی تعاونی مصرف برای پیش‌نمایش ISACO.
 * هیچ قیمت یا مقدار موجودی از انبار یا سامانه مالی دریافت نمی‌شود.
 */
export const demoConsumerCooperativeCategories = Object.freeze([
  Object.freeze({ id: "meat", label: "مرغ و گوشت" }),
  Object.freeze({ id: "grains", label: "برنج، حبوبات و غلات" }),
  Object.freeze({ id: "food", label: "روغن و سایر اقلام خوراکی" }),
  Object.freeze({ id: "hygiene", label: "مواد شوینده و بهداشتی" }),
  Object.freeze({ id: "goods", label: "سایر کالاهای مصرفی" })
]);

export const demoConsumerCooperativeProducts = Object.freeze([
  Object.freeze({ id: "whole-chicken", name: "مرغ کامل بسته‌بندی", categoryId: "meat", unitLabel: "هر کیلوگرم", stockUnitLabel: "کیلوگرم", unitPrice: 145000, stockQuantity: 8, installmentEligible: true }),
  Object.freeze({ id: "minced-beef", name: "گوشت چرخ‌کرده گوساله", categoryId: "meat", unitLabel: "هر کیلوگرم", stockUnitLabel: "کیلوگرم", unitPrice: 520000, stockQuantity: 2, installmentEligible: false }),
  Object.freeze({ id: "iranian-rice", name: "برنج ایرانی درجه یک", categoryId: "grains", unitLabel: "هر بسته ۱۰ کیلوگرمی", stockUnitLabel: "بسته", unitPrice: 1850000, stockQuantity: 5, installmentEligible: true }),
  Object.freeze({ id: "lentils", name: "عدس بسته‌بندی", categoryId: "grains", unitLabel: "هر بسته ۹۰۰ گرمی", stockUnitLabel: "بسته", unitPrice: 165000, stockQuantity: 0, installmentEligible: false }),
  Object.freeze({ id: "sunflower-oil", name: "روغن مایع آفتابگردان", categoryId: "food", unitLabel: "هر بطری ۱٫۸ لیتری", stockUnitLabel: "بطری", unitPrice: 235000, stockQuantity: 6, installmentEligible: true }),
  Object.freeze({ id: "tomato-paste", name: "رب گوجه‌فرنگی", categoryId: "food", unitLabel: "هر قوطی ۸۰۰ گرمی", stockUnitLabel: "قوطی", unitPrice: 98000, stockQuantity: 3, installmentEligible: false }),
  Object.freeze({ id: "laundry-detergent", name: "مایع لباسشویی", categoryId: "hygiene", unitLabel: "هر بطری ۲ لیتری", stockUnitLabel: "بطری", unitPrice: 245000, stockQuantity: 7, installmentEligible: false }),
  Object.freeze({ id: "dishwashing-liquid", name: "مایع ظرفشویی", categoryId: "hygiene", unitLabel: "هر بطری ۱ لیتری", stockUnitLabel: "بطری", unitPrice: 85000, stockQuantity: 1, installmentEligible: false }),
  Object.freeze({ id: "tissue-pack", name: "دستمال کاغذی", categoryId: "goods", unitLabel: "هر بسته ۱۰ عددی", stockUnitLabel: "بسته", unitPrice: 175000, stockQuantity: 4, installmentEligible: false }),
  Object.freeze({ id: "freezer-bags", name: "کیسه فریزر", categoryId: "goods", unitLabel: "هر بسته ۱۰۰ عددی", stockUnitLabel: "بسته", unitPrice: 62000, stockQuantity: 9, installmentEligible: false })
]);
