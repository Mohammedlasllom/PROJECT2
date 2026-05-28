/*
  ==========================================================
  Minimal JS (Generic)
  - AOS init
  - Mobile menu overlay
  - Category tabs filter
  - Desktop-only 3D tilt (mouse tracking)
  ==========================================================
*/

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  // ===== Year placeholder in footer
  const yearEl = document.querySelector("[data-year]");
  const yearValue = String(new Date().getFullYear());
  if (yearEl) yearEl.textContent = yearValue;

  // ==========================================================
  // Dual-language (EN/AR) — generic i18n via data attributes
  // - Any element with [data-i18n] must have data-en and data-ar.
  // - For aria labels: use [data-i18n-aria] with data-en-aria/data-ar-aria.
  // - For small templates like this, this approach is clean & very customizable.
  // ==========================================================
  const html = document.documentElement;
  const langToggle = document.querySelector("[data-lang-toggle]");
  const langLabel = document.querySelector("[data-lang-label]");

  const getDefaultLang = () => {
    const stored = localStorage.getItem("lux_lang");
    if (stored === "en" || stored === "ar") return stored;
    const navLang = (navigator.language || "en").toLowerCase();
    return navLang.startsWith("ar") ? "ar" : "en";
  };

  const applyLang = (lang) => {
    const isAr = lang === "ar";
    html.lang = lang;
    html.dir = isAr ? "rtl" : "ltr";
    localStorage.setItem("lux_lang", lang);

    // Visible text
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = isAr ? el.dataset.ar : el.dataset.en;
      if (typeof value === "string") el.textContent = value;
    });

    // Aria labels
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const value = isAr ? el.dataset.arAria : el.dataset.enAria;
      if (typeof value === "string") el.setAttribute("aria-label", value);
    });

    // Footer template string example: {year}
    document.querySelectorAll("[data-i18n-template='year']").forEach((el) => {
      const value = isAr ? el.dataset.ar : el.dataset.en;
      if (typeof value === "string") {
        el.textContent = value.replace("{year}", yearValue);
      }
    });

    // Toggle label shows the *other* language
    if (langLabel) langLabel.textContent = isAr ? "EN" : "العربية";

    // Update title + description (optional, but feels premium)
    document.title = isAr
      ? "ساعات فاخرة وأقلام راقية — قالب هبوط"
      : "Luxury Watches & Premium Pens — Landing Template";

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        isAr
          ? "قالب صفحة هبوط عام وفاخر للتجارة الإلكترونية للساعات والأقلام الراقية."
          : "Generic luxurious e-commerce landing page template for Luxury Watches & Premium Pens."
      );
    }

    // Recalculate AOS positions after direction/text changes
    if (window.AOS && typeof window.AOS.refreshHard === "function") {
      window.AOS.refreshHard();
    }
  };

  const currentLang = getDefaultLang();
  applyLang(currentLang);

  if (langToggle) {
    langToggle.addEventListener("click", () => {
      const next = html.lang === "ar" ? "en" : "ar";
      applyLang(next);
    });
  }

  // ===== AOS init (CDN loaded in HTML)
  if (window.AOS) {
    window.AOS.init({
      duration: 1200,
      easing: "ease-out-cubic",
      once: true,
      offset: 80,
      disable: prefersReducedMotion,
    });
  }

  // ===== Mobile navigation overlay
  const overlay = document.querySelector("[data-nav-overlay]");
  const toggleBtn = document.querySelector("[data-nav-toggle]");
  const closeBtn = document.querySelector("[data-nav-close]");
  const overlayLinks = document.querySelectorAll("[data-nav-link]");

  const setOverlayOpen = (open) => {
    if (!overlay || !toggleBtn) return;
    overlay.hidden = !open;
    toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.documentElement.style.overflow = open ? "hidden" : "";
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (toggleBtn && overlay) {
    toggleBtn.addEventListener("click", () => setOverlayOpen(true));
  }
  if (closeBtn) {
    closeBtn.addEventListener("click", () => setOverlayOpen(false));
  }
  overlayLinks.forEach((a) => a.addEventListener("click", () => setOverlayOpen(false)));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOverlayOpen(false);
  });

  // Close if user clicks outside the glass panel
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      const panel = overlay.querySelector(".nav-overlay__glass");
      if (panel && !panel.contains(e.target)) setOverlayOpen(false);
    });
  }

  // ===== Category tabs -> filter products
  const tabs = Array.from(document.querySelectorAll(".tab[data-category]"));
  const items = Array.from(document.querySelectorAll("[data-item][data-category]"));
  let activeCategory = tabs[0]?.dataset.category;

  const setActiveCategory = (cat) => {
    activeCategory = cat;
    tabs.forEach((t) => {
      const isActive = t.dataset.category === cat;
      t.classList.toggle("is-active", isActive);
      t.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    items.forEach((card) => {
      card.style.display = card.dataset.category === cat ? "" : "none";
    });

    // Recalculate AOS positions after DOM changes
    if (window.AOS && typeof window.AOS.refreshHard === "function") {
      window.AOS.refreshHard();
    }
  };

  tabs.forEach((t) => t.addEventListener("click", () => setActiveCategory(t.dataset.category)));
  if (tabs.length) setActiveCategory(activeCategory);

  // ===== 3D tilt (desktop only)
  // Disabled on touch (hover:none) or reduced motion
  if (!prefersReducedMotion && canHover && isFinePointer) {
    const tiltEls = Array.from(document.querySelectorAll("[data-tilt]"));
    const MAX_ROT = 10; // degrees
    const DEFAULT_Z = 14; // px

    const reset = (el) => {
      el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
    };

    const onMove = (e, el) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width; // 0..1
      const y = (e.clientY - rect.top) / rect.height; // 0..1
      const rotY = (x - 0.5) * (MAX_ROT * 2);
      const rotX = (0.5 - y) * (MAX_ROT * 2);
      const depth = Number(el.dataset.tiltDepth || DEFAULT_Z);

      // subtle depth: translateZ for premium floating
      el.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
        2
      )}deg) translateZ(${depth}px)`;
    };

    tiltEls.forEach((el) => {
      reset(el);
      el.addEventListener("mousemove", (e) => onMove(e, el));
      el.addEventListener("mouseleave", () => reset(el));
    });
  }
})();

