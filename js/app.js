
/* =====================================================
   LUGHATI GLOBAL PLATFORM
   CORE ENGINE 3.0 — PART 1
   Architecture | Storage | Language | Events
   ===================================================== */

"use strict";

(() => {
  const VERSION = "3.0.0";
  const STORAGE_KEY = "lughati_platform_v3";

  const DEFAULTS = {
    language: "ar",
    theme: "light",
    sound: true,
    animations: true,
    notifications: true,
    fontSize: "normal",
    privacy: {
      analytics: false
    }
  };

  const LANGUAGES = {
    ar: { name: "العربية", direction: "rtl" },
    en: { name: "English", direction: "ltr" },
    fr: { name: "Français", direction: "ltr" },
    es: { name: "Español", direction: "ltr" },
    de: { name: "Deutsch", direction: "ltr" },
    it: { name: "Italiano", direction: "ltr" },
    pt: { name: "Português", direction: "ltr" },
    tr: { name: "Türkçe", direction: "ltr" },
    zh: { name: "中文", direction: "ltr" },
    ja: { name: "日本語", direction: "ltr" }
  };

  const TRANSLATIONS = {
    ar: {
      home: "الرئيسية",
      languages: "اللغات",
      features: "المميزات",
      academy: "الأكاديمية",
      start: "ابدأ التعلم الآن",
      explore: "اكتشف المنصة",
      welcome: "تعلّم لغة جديدة وافتح أبواب العالم",
      description: "منصتك العالمية لتعلّم اللغات بطريقة ذكية وتفاعلية.",
      search: "ابحث في المنصة...",
      settings: "الإعدادات",
      loading: "جاري التحميل...",
      success: "تم بنجاح",
      error: "حدث خطأ",
      noResults: "لا توجد نتائج",
      footer: "منصة لغتي العالمية لتعلم اللغات."
    },
    en: {
      home: "Home",
      languages: "Languages",
      features: "Features",
      academy: "Academy",
      start: "Start Learning",
      explore: "Explore Platform",
      welcome: "Learn a new language and open the world",
      description: "Your global platform for smart and interactive language learning.",
      search: "Search the platform...",
      settings: "Settings",
      loading: "Loading...",
      success: "Success",
      error: "Something went wrong",
      noResults: "No results found",
      footer: "Lughati Global Language Platform."
    },
    fr: {
      home: "Accueil",
      languages: "Langues",
      features: "Fonctionnalités",
      academy: "Académie",
      start: "Commencer",
      explore: "Découvrir",
      welcome: "Apprenez une nouvelle langue et découvrez le monde",
      description: "Votre plateforme mondiale d'apprentissage interactif.",
      search: "Rechercher...",
      settings: "Paramètres",
      loading: "Chargement...",
      success: "Réussi",
      error: "Une erreur est survenue",
      noResults: "Aucun résultat",
      footer: "Plateforme mondiale Lughati."
    }
  };

  /* STORAGE SYSTEM */

  class StorageManager {
    constructor() {
      this.data = this.load();
    }

    load() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved
          ? this.merge(JSON.parse(saved))
          : structuredClone(DEFAULTS);
      } catch (error) {
        console.warn("Lughati storage recovery:", error);
        return { ...DEFAULTS };
      }
    }

    merge(saved) {
      return {
        ...DEFAULTS,
        ...saved,
        privacy: {
          ...DEFAULTS.privacy,
          ...(saved.privacy || {})
        }
      };
    }

    save() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(this.data)
        );
        return true;
      } catch (error) {
        console.warn("Unable to save settings:", error);
        return false;
      }
    }

    get(key) {
      return this.data[key];
    }

    set(key, value) {
      this.data[key] = value;
      this.save();
      return value;
    }

    reset() {
      this.data = structuredClone(DEFAULTS);
      this.save();
    }
  }

  /* EVENT SYSTEM */

  class EventManager {
    constructor() {
      this.events = new Map();
    }

    on(name, callback) {
      if (!this.events.has(name)) {
        this.events.set(name, new Set());
      }

      this.events.get(name).add(callback);

      return () => this.off(name, callback);
    }

    off(name, callback) {
      this.events.get(name)?.delete(callback);
    }

    emit(name, detail = {}) {
      this.events.get(name)?.forEach(callback => {
        try {
          callback(detail);
        } catch (error) {
          console.error("Lughati event error:", error);
        }
      });

      document.dispatchEvent(
        new CustomEvent("lughati:" + name, { detail })
      );
    }
  }

  /* LANGUAGE SYSTEM */

  class LanguageManager {
    constructor(storage, events) {
      this.storage = storage;
      this.events = events;
      this.current = storage.get("language");
    }

    set(language) {
      if (!LANGUAGES[language]) {
        return false;
      }

      this.current = language;
      this.storage.set("language", language);
      this.apply();

      this.events.emit("languageChanged", {
        language,
        direction: LANGUAGES[language].direction
      });

      return true;
    }

    translate(key) {
      return (
        TRANSLATIONS[this.current]?.[key] ||
        TRANSLATIONS.en[key] ||
        key
      );
    }

    apply() {
      const config = LANGUAGES[this.current];

      document.documentElement.lang = this.current;
      document.documentElement.dir = config.direction;

      document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;
        element.textContent = this.translate(key);
      });

      document.querySelectorAll("[data-language]").forEach(element => {
        element.classList.toggle(
          "active",
          element.dataset.language === this.current
        );
      });

      document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
        element.placeholder = this.translate(
          element.dataset.i18nPlaceholder
        );
      });
    }
  }

  /* INITIALIZE CORE */

  const storage = new StorageManager();
  const events = new EventManager();
  const language = new LanguageManager(storage, events);

  /* =====================================================
     PART 2 — UI | SETTINGS | SEARCH | NAVIGATION
     ===================================================== */

  class UIManager {
    constructor(storage, events) {
      this.storage = storage;
      this.events = events;
      this.notifications = [];
    }

    init() {
      this.applyTheme();
      this.applyFontSize();
      this.bindNavigation();
      this.bindButtons();
      this.bindSearch();
    }

    applyTheme() {
      const theme = this.storage.get("theme");
      document.documentElement.dataset.theme = theme;
      document.body.classList.toggle("dark-mode", theme === "dark");
    }

    toggleTheme() {
      const next =
        this.storage.get("theme") === "dark" ? "light" : "dark";

      this.storage.set("theme", next);
      this.applyTheme();
      this.events.emit("themeChanged", { theme: next });

      return next;
    }

    applyFontSize() {
      const size = this.storage.get("fontSize");
      document.documentElement.dataset.fontSize = size;
    }

    setFontSize(size) {
      if (!["small", "normal", "large"].includes(size)) {
        return false;
      }

      this.storage.set("fontSize", size);
      this.applyFontSize();
      return true;
    }

    notify(message, type = "info", duration = 3500) {
      if (!this.storage.get("notifications")) return;

      const container = this.getNotificationContainer();
      const item = document.createElement("div");

      item.className = "lughati-notification " + type;
      item.setAttribute("role", "status");
      item.textContent = message;

      container.appendChild(item);

      requestAnimationFrame(() => {
        item.classList.add("visible");
      });

      const timer = window.setTimeout(() => {
        item.classList.remove("visible");
        window.setTimeout(() => item.remove(), 300);
      }, duration);

      this.notifications.push({ item, timer });
    }

    getNotificationContainer() {
      let container = document.getElementById(
        "lughati-notifications"
      );

      if (!container) {
        container = document.createElement("div");
        container.id = "lughati-notifications";
        container.setAttribute("aria-live", "polite");

        Object.assign(container.style, {
          position: "fixed",
          top: "20px",
          insetInlineEnd: "20px",
          zIndex: "99999",
          display: "grid",
          gap: "10px",
          maxWidth: "min(360px,90vw)"
        });

        document.body.appendChild(container);
      }

      return container;
    }

    bindNavigation() {
      document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
          const selector = link.getAttribute("href");

          if (!selector || selector === "#") return;

          const target = document.querySelector(selector);

          if (target) {
            event.preventDefault();
            target.scrollIntoView({
              behavior: "smooth",
              block: "start"
            });
          }
        });
      });
    }

    bindButtons() {
      document.querySelectorAll("[data-action]").forEach(button => {
        button.addEventListener("click", () => {
          const action = button.dataset.action;

          if (action === "theme") {
            this.toggleTheme();
          }

          if (action === "start-learning") {
            window.Lughati?.startLearning();
          }

          if (action === "back-to-top") {
            window.scrollTo({
              top: 0,
              behavior: "smooth"
            });
          }
        });
      });
    }

    bindSearch() {
      document.querySelectorAll("[data-lughati-search]").forEach(input => {
        input.addEventListener("input", () => {
          const query = input.value.trim().toLowerCase();

          document.querySelectorAll("[data-searchable]").forEach(item => {
            const content = item.textContent.toLowerCase();
            item.hidden = query.length > 0 && !content.includes(query);
          });

          this.events.emit("search", { query });
        });
      });
    }
  }

  /* NAVIGATION MANAGER */

  class NavigationManager {
    constructor(events) {
      this.events = events;
      this.currentSection = "";
    }

    goTo(sectionId) {
      const target = document.getElementById(sectionId);

      if (!target) return false;

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      this.currentSection = sectionId;

      this.events.emit("navigation", {
        section: sectionId
      });

      return true;
    }

    getCurrentSection() {
      return this.currentSection;
    }
  }

  /* SETTINGS MANAGER */

  class SettingsManager {
    constructor(storage, ui, language) {
      this.storage = storage;
      this.ui = ui;
      this.language = language;
    }

    getAll() {
      return {
        language: this.storage.get("language"),
        theme: this.storage.get("theme"),
        sound: this.storage.get("sound"),
        animations: this.storage.get("animations"),
        notifications: this.storage.get("notifications"),
        fontSize: this.storage.get("fontSize")
      };
    }

    update(key, value) {
      const allowed = [
        "sound",
        "animations",
        "notifications"
      ];

      if (allowed.includes(key)) {
        this.storage.set(key, Boolean(value));
        return true;
      }

      if (key === "language") {
        return this.language.set(value);
      }

      if (key === "theme") {
        this.storage.set("theme", value);
        this.ui.applyTheme();
        return true;
      }

      if (key === "fontSize") {
        return this.ui.setFontSize(value);
      }

      return false;
    }

    reset() {
      this.storage.reset();
      this.language.current = this.storage.get("language");
      this.language.apply();
      this.ui.applyTheme();
      this.ui.applyFontSize();
    }
  }

  const ui = new UIManager(storage, events);
  const navigation = new NavigationManager(events);
  const settings = new SettingsManager(storage, ui, language);

  /* =====================================================
     PART 3 — PLATFORM INTEGRATION & PUBLIC API
     ===================================================== */

  class PlatformEngine {
    constructor() {
      this.version = VERSION;
      this.started = false;
      this.startedAt = null;
    }

    initialize() {
      if (this.started) return;

      try {
        language.apply();
        ui.init();

        this.bindLanguageControls();
        this.bindSettingsControls();
        this.bindLearningButtons();
        this.bindKeyboardShortcuts();

        this.started = true;
        this.startedAt = Date.now();

        events.emit("platformReady", {
          version: this.version,
          language: language.current
        });

        console.info(
          `Lughati Platform ${this.version} initialized successfully.`
        );

      } catch (error) {
        console.error("Lughati initialization error:", error);
      }
    }

    bindLanguageControls() {
      document.querySelectorAll("[data-language]").forEach(button => {
        button.addEventListener("click", () => {
          const selected = button.dataset.language;

          if (language.set(selected)) {
            ui.notify(
              language.translate("success"),
              "success"
            );
          }
        });
      });
    }

    bindSettingsControls() {
      document.querySelectorAll("[data-setting]").forEach(control => {
        const key = control.dataset.setting;

        const update = () => {
          let value = control.type === "checkbox"
            ? control.checked
            : control.value;

          settings.update(key, value);
        };

        control.addEventListener("change", update);
      });
    }

    bindLearningButtons() {
      document.querySelectorAll(
        ".start-learning, [data-start-learning]"
      ).forEach(button => {
        button.addEventListener("click", event => {
          event.preventDefault();
          this.startLearning();
        });
      });
    }

    bindKeyboardShortcuts() {
      document.addEventListener("keydown", event => {
        if (
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === "k"
        ) {
          const search = document.querySelector(
            "[data-lughati-search]"
          );

          if (search) {
            event.preventDefault();
            search.focus();
          }
        }
      });
    }

    startLearning() {
      const lessons = document.getElementById("lughati-lessons");
      const academy = document.getElementById("academy");

      const target = lessons || academy;

      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        events.emit("learningStarted");
      } else {
        ui.notify(
          "قسم التعلم غير متاح حالياً",
          "warning"
        );
      }
    }

    getStatus() {
      return {
        version: this.version,
        running: this.started,
        language: language.current,
        theme: storage.get("theme"),
        uptime: this.startedAt
          ? Date.now() - this.startedAt
          : 0
      };
    }
  }

  /* ERROR HANDLING */

  window.addEventListener("error", event => {
    console.error(
      "Lughati application error:",
      event.message
    );
  });

  window.addEventListener("unhandledrejection", event => {
    console.error(
      "Lughati asynchronous error:",
      event.reason
    );
  });

  /* CREATE PLATFORM INSTANCE */

  const platform = new PlatformEngine();

  /* PUBLIC APPLICATION API */

  const Lughati = Object.freeze({

    version: VERSION,

    initialize: () => platform.initialize(),

    changeLanguage: value => language.set(value),

    translate: key => language.translate(key),

    startLearning: () => platform.startLearning(),

    navigate: section => navigation.goTo(section),

    toggleTheme: () => ui.toggleTheme(),

    notify: (message, type, duration) =>
      ui.notify(message, type, duration),

    getSettings: () => settings.getAll(),

    updateSetting: (key, value) =>
      settings.update(key, value),

    resetSettings: () => settings.reset(),

    getStatus: () => platform.getStatus(),

    on: (event, callback) => events.on(event, callback),

    off: (event, callback) => events.off(event, callback),

    emit: (event, data) => events.emit(event, data),

    getLanguages: () => ({ ...LANGUAGES })

  });

  /* BACKWARD COMPATIBILITY */

  window.Lughati = Lughati;

  window.changeLanguage = value =>
    Lughati.changeLanguage(value);

  window.startLearning = () =>
    Lughati.startLearning();

  /* AUTO START */

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      () => Lughati.initialize(),
      { once: true }
    );
  } else {
    Lughati.initialize();
  }

})();
