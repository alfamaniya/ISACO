/**
 * داده‌های ساختگی صفحه سایز البسه برای پیش‌نمایش ISACO
 * این فهرست فقط برای نمایش رابط است و به انبار یا منابع انسانی متصل نیست.
 */

export const clothingSizeOptions = Object.freeze([
  "S",
  "M",
  "L",
  "XL",
  "2XL",
  "3XL",
  "4XL",
  "5XL",
  "6XL"
]);

export const demoClothingItems = Object.freeze([
  Object.freeze({ id: "winter-windbreaker", label: "بادگیر زمستانی" }),
  Object.freeze({ id: "two-piece-thermal-set", label: "لباس گرم دو تکه" }),
  Object.freeze({ id: "office-coat", label: "کاپشن اداری" }),
  Object.freeze({ id: "work-trousers", label: "شلوار کارگری" }),
  Object.freeze({ id: "work-tshirt", label: "تیشرت کارگری" }),
  Object.freeze({ id: "branch-coat", label: "کاپشن نمایندگی" }),
  Object.freeze({ id: "store-coat", label: "کاپشن فروشگاه" }),
  Object.freeze({
    id: "branch-store-work-trousers",
    label: "شلوار کارگری نمایندگی و فروشگاه"
  }),
  Object.freeze({
    id: "branch-store-work-tshirt",
    label: "تیشرت کارگری نمایندگی و فروشگاه"
  }),
  Object.freeze({
    id: "branch-store-winter-coat",
    label: "کاپشن زمستانی نمایندگی و فروشگاه"
  }),
  Object.freeze({ id: "women-manteau-head-office", label: "مانتو بانوان - ستادی" }),
  Object.freeze({ id: "women-manteau-store", label: "مانتو بانوان - فروشگاه" }),
  Object.freeze({ id: "women-manteau-branch", label: "مانتو بانوان - نمایندگی" })
]);
