/**
 * نقطه ورود برنامه نمایشی ISACO
 * داده نمونه کاربر و صفحات پرسنل، سایز البسه، ناهار/شام و تعاونی مصرف از ماژول‌های مستقل تأمین می‌شوند.
 */

import { demoUser } from "../data/demo-user.js?v=1.32.0";
import { demoStaffProfile } from "../data/demo-staff-profile.js?v=1.32.0";
import { createAppShell } from "../layouts/app-shell/app-shell.js?v=1.32.0";
import { createStaffProfilePage } from "../pages/staff-profile/staff-profile.js?v=1.32.0";
import { demoClothingItems, clothingSizeOptions } from "../data/demo-clothing-sizes.js?v=1.32.0";
import { createClothingSizesPage } from "../pages/clothing-sizes/clothing-sizes.js?v=1.32.0";
import { demoStaffLunchWeeks } from "../data/demo-staff-lunch.js?v=1.32.0";
import { createStaffLunchPage } from "../pages/staff-lunch/staff-lunch.js?v=1.32.0";
import { demoConsumerCooperativeOverview } from "../data/demo-consumer-cooperative.js?v=1.32.0";
import {
  demoConsumerCooperativeCategories,
  demoConsumerCooperativeProducts
} from "../data/demo-consumer-cooperative-products.js?v=1.32.0";
import { createConsumerCooperativePage } from "../pages/consumer-cooperative/consumer-cooperative.js?v=1.32.0";
import { createTimeRecordsPage } from "../pages/time-records/time-records.js?v=1.32.0";
import { initializePasswordVisibility } from "../modules/auth/password-visibility.js?v=1.32.0";
import { initializeEmptyFieldValidation } from "../modules/auth/empty-field-validation.js?v=1.32.0";
import { initializeDemoCredentialsValidation } from "../modules/auth/demo-credentials.js?v=1.32.0";
import { initializeSuccessfulLogin } from "../modules/auth/successful-login.js?v=1.32.0";

const APP_ROOT_ID = "app";
const SHELL_PREVIEW_SELECTOR = "[data-app-shell-preview]";
const INITIAL_PREVIEW_DESTINATION = "staff-profile";

function initializeApplication() {
  const appRoot = document.getElementById(APP_ROOT_ID);

  if (!appRoot) {
    throw new Error(
      'عنصر اصلی برنامه با شناسه "app" در فایل HTML پیدا نشد.'
    );
  }

  const shellPreview = appRoot.querySelector(SHELL_PREVIEW_SELECTOR);

  if (!shellPreview) {
    throw new Error("محل نمایش قالب صفحات داخلی پیدا نشد.");
  }

  initializePasswordVisibility(document);
  initializeDemoCredentialsValidation(document);
  initializeEmptyFieldValidation(document);

  const previewPages = {
    "staff-profile": createStaffProfilePage({
      documentRef: document,
      displayName: demoUser.displayName,
      profile: demoStaffProfile
    }),
    clothing: createClothingSizesPage({
      documentRef: document,
      items: demoClothingItems,
      sizes: clothingSizeOptions
    }),
    meals: createStaffLunchPage({
      documentRef: document,
      weeks: demoStaffLunchWeeks,
      initialWeekIndex: 1
    }),
    cooperative: createConsumerCooperativePage({
      documentRef: document,
      overview: demoConsumerCooperativeOverview,
      categories: demoConsumerCooperativeCategories,
      products: demoConsumerCooperativeProducts
    }),
    "time-records": createTimeRecordsPage({ documentRef: document })
  };
  const availableDestinations = Object.keys(previewPages);

  function renderPreview(destination) {
    const pageContent = previewPages[destination];

    if (!pageContent) {
      throw new TypeError("صفحه انتخاب‌شده برای پیش‌نمایش معتبر نیست.");
    }

    shellPreview.replaceChildren(
      createAppShell({
        documentRef: document,
        displayName: demoUser.displayName,
        personnelNumber: demoStaffProfile.personnelNumber,
        pageContent,
        activeDestination: destination,
        availableDestinations
      })
    );
    shellPreview.dataset.appShellInitialized = "true";
  }

  shellPreview.addEventListener("click", (event) => {
    const navigationButton = event.target.closest(
      "[data-shell-navigation-button]"
    );

    if (navigationButton && !navigationButton.disabled) {
      const destination = navigationButton.dataset.shellNavigationButton;
      const clothingPage = previewPages.clothing;
      const isLeavingWithUnsavedChanges =
        destination !== "clothing" &&
        clothingPage.dataset.clothingDirty === "true";

      if (
        isLeavingWithUnsavedChanges &&
        !window.confirm(
          "تغییرات سایز البسه ثبت نشده‌اند. با جابه‌جایی، این تغییرات در نمونه نمایشی ثبت نمی‌شوند. ادامه می‌دهید؟"
        )
      ) {
        return;
      }

      renderPreview(destination);
    }
  });

  renderPreview(INITIAL_PREVIEW_DESTINATION);
  initializeSuccessfulLogin(document);

  appRoot.dataset.appInitialized = "true";
}

initializeApplication();
