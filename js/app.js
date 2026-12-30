// Lughati - Global Learning Platform

const translations = {
  ar: {
    home: "الرئيسية",
    courses: "الدورات",
    about: "من نحن",
    login: "تسجيل الدخول",
    title: "افتح العالم بتعلم لغة جديدة",
    description: "تعلم اللغات بطريقة سهلة وتفاعلية، وابدأ رحلتك نحو مستقبل عالمي.",
    start: "ابدأ التعلم مجاناً",
    languages: "اللغات المتاحة",
    english: "اللغة الإنجليزية",
    french: "اللغة الفرنسية",
    spanish: "اللغة الإسبانية",
    german: "اللغة الألمانية"
  },

  en: {
    home: "Home",
    courses: "Courses",
    about: "About",
    login: "Login",
    title: "Open the world by learning a new language",
    description: "Learn languages in an easy and interactive way. Start your global journey.",
    start: "Start Learning Free",
    languages: "Available Languages",
    english: "English",
    french: "French",
    spanish: "Spanish",
    german: "German"
  }
};

let currentLanguage = "ar";

function changeLanguage(language) {
  if (!translations[language]) return;

  currentLanguage = language;

  document.querySelectorAll("[data-translate]").forEach(element => {
    const key = element.dataset.translate;

    if (translations[language][key]) {
      element.textContent = translations[language][key];
    }
  });

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
}

function startLearning() {
  alert(
    currentLanguage === "ar"
      ? "مرحباً بك في رحلة تعلم اللغات مع لغتي!"
      : "Welcome to your language learning journey with Lughati!"
  );
}

document.addEventListener("DOMContentLoaded", () => {
  changeLanguage("ar");
});
