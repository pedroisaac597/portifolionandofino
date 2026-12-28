document.addEventListener("DOMContentLoaded", () => {
  ensureResponsiveCss();
  initMobileNav();

  const revealItems = document.querySelectorAll("[data-reveal]");

  if (!("IntersectionObserver" in window) || revealItems.length === 0) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index % 3, 2) * 80}ms`;
      observer.observe(el);
    });
  }

});

function ensureResponsiveCss() {
  if (document.querySelector('link[data-responsive-css]')) return;

  const base = document.querySelector('script[src*="main.js"]');
  const src = base ? base.getAttribute("src") : "";
  const prefix = src.includes("../") ? "../css/" : "css/";

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `${prefix}responsive.css`;
  link.setAttribute("data-responsive-css", "true");
  document.head.appendChild(link);
}

function initMobileNav() {
  const configs = [
    { shell: ".site-nav", inner: ".site-nav__inner", nav: ".nav-links" },
    { shell: ".header", inner: ".header__inner", nav: "nav.nav, .nav" },
    { shell: "header.nav, .nav", inner: ".nav__inner", nav: ".nav-links" },
    { shell: ".top", inner: ".top__row", nav: "nav.menu, .menu" },
  ];

  configs.forEach((config) => {
    document.querySelectorAll(config.shell).forEach((shell) => {
      if (shell.dataset.mobileReady === "true") return;

      const inner = shell.querySelector(config.inner);
      const nav = shell.querySelector(config.nav);
      if (!inner || !nav) return;

      const links = [...nav.querySelectorAll("a")].filter((a) => {
        const href = a.getAttribute("href") || "";
        return href.startsWith("#") || href.endsWith(".html") || href === "/" || href.includes("index");
      });

      if (links.length < 2) return;

      shell.dataset.mobileReady = "true";
      shell.setAttribute("data-mobile-nav", "true");

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "mobile-nav-toggle";
      toggle.setAttribute("aria-label", "Abrir menu");
      toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = "<span></span><span></span><span></span>";

      const panel = document.createElement("div");
      panel.className = "mobile-nav-panel";
      panel.setAttribute("hidden", "");

      const bg = getComputedStyle(shell).backgroundColor;
      const isLight = isLightColor(bg) || isLightColor(getComputedStyle(document.body).backgroundColor);
      panel.classList.add(shell.classList.contains("site-nav") || shell.classList.contains("nav") ? "is-dark" : isLight ? "is-light" : "is-dark");

      // Prefer dark panel for dark-themed headers
      if (
        shell.classList.contains("site-nav") ||
        getComputedStyle(shell).color.includes("255") ||
        shell.classList.contains("nav")
      ) {
        panel.classList.remove("is-light");
        panel.classList.add("is-dark");
      }

      // Light headers (dentista luxo, ember top, rental)
      if (shell.classList.contains("top") || (shell.classList.contains("header") && isLightColor(bg))) {
        panel.classList.remove("is-dark");
        panel.classList.add("is-light");
      }

      links.forEach((link) => {
        const item = document.createElement("a");
        item.href = link.getAttribute("href");
        item.textContent = link.textContent.trim();
        item.addEventListener("click", () => closePanel());
        panel.appendChild(item);
      });

      // Prefer placing toggle near actions / end of header row
      const actions =
        inner.querySelector(".header__actions") ||
        inner.querySelector(".btn") ||
        inner.querySelector(".pill") ||
        null;

      if (actions && actions.parentElement === inner) {
        inner.insertBefore(toggle, actions);
      } else {
        inner.appendChild(toggle);
      }

      shell.appendChild(panel);

      function closePanel() {
        panel.classList.remove("is-open");
        panel.setAttribute("hidden", "");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menu");
      }

      function openPanel() {
        panel.classList.add("is-open");
        panel.removeAttribute("hidden");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Fechar menu");
      }

      toggle.addEventListener("click", () => {
        if (panel.classList.contains("is-open")) closePanel();
        else openPanel();
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth >= 900) closePanel();
      });
    });
  });
}

function isLightColor(color) {
  if (!color || color === "transparent" || color === "rgba(0, 0, 0, 0)") return false;
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return false;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luma > 0.72;
}

