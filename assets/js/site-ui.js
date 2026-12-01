(() => {
  const THEME_KEY = "pref-theme";
  const root = document.documentElement;
  const mediaDark = window.matchMedia("(prefers-color-scheme: dark)");

  function preferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
    return mediaDark.matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.dataset.theme = isDark ? "dark" : "light";
    root.classList.toggle("dark", isDark);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta && !document.getElementById("panel")) {
      themeMeta.setAttribute("content", isDark ? "#121824" : "#f4f6f9");
    }
    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(isDark));
    }
  }

  applyTheme(preferredTheme());

  const toggle = document.getElementById("theme-toggle");
  if (toggle && !toggle.dataset.themeBound) {
    toggle.dataset.themeBound = "1";
    toggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors.
      }
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === THEME_KEY && (event.newValue === "dark" || event.newValue === "light")) {
      applyTheme(event.newValue);
    }
  });

  // Desktop Sticky TOC: auto-open on wide screens + ScrollSpy highlight
  const tocDetails = document.querySelector(".post-single > .toc details");
  if (!tocDetails) return;

  const desktopQuery = window.matchMedia("(min-width: 1180px)");
  const syncTocOpen = (matches) => {
    tocDetails.open = matches;
  };
  syncTocOpen(desktopQuery.matches);
  desktopQuery.addEventListener("change", (event) => syncTocOpen(event.matches));

  const tocLinks = [...tocDetails.querySelectorAll('a[href^="#"]')];
  const entries = tocLinks
    .map((link) => {
      const rawId = link.getAttribute("href").slice(1);
      if (!rawId) return null;
      let id = rawId;
      try {
        id = decodeURIComponent(rawId);
      } catch {
        // Keep raw ID if malformed.
      }
      const heading = document.getElementById(id);
      return heading ? { link, heading, id } : null;
    })
    .filter(Boolean);

  if (!entries.length) return;

  let activeId = "";
  const setActive = (id) => {
    if (!id || id === activeId) return;
    activeId = id;
    for (const item of entries) {
      const active = item.id === id;
      item.link.classList.toggle("is-active", active);
      if (active) {
        item.link.setAttribute("aria-current", "location");
      } else {
        item.link.removeAttribute("aria-current");
      }
    }
    const current = entries.find((item) => item.id === id);
    const scrollBox = tocDetails.querySelector(".inner");
    if (current && scrollBox && desktopQuery.matches) {
      const boxRect = scrollBox.getBoundingClientRect();
      const linkRect = current.link.getBoundingClientRect();
      if (linkRect.top < boxRect.top + 8 || linkRect.bottom > boxRect.bottom - 8) {
        current.link.scrollIntoView({ block: "nearest" });
      }
    }
  };

  const visibleHeadings = new Set();
  const observer = new IntersectionObserver(
    (records) => {
      for (const record of records) {
        if (record.isIntersecting) visibleHeadings.add(record.target.id);
        else visibleHeadings.delete(record.target.id);
      }
      if (visibleHeadings.size) {
        const firstVisible = entries.find((item) => visibleHeadings.has(item.id));
        if (firstVisible) setActive(firstVisible.id);
      } else {
        const scrollY = window.scrollY + 120;
        let fallback = entries[0];
        for (const item of entries) {
          if (item.heading.offsetTop <= scrollY) fallback = item;
          else break;
        }
        if (fallback) setActive(fallback.id);
      }
    },
    { rootMargin: "-8% 0px -74% 0px", threshold: [0, 1] },
  );

  for (const item of entries) {
    observer.observe(item.heading);
  }
  setActive(entries[0].id);

  window.addEventListener(
    "scroll",
    () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        setActive(entries[entries.length - 1].id);
      }
    },
    { passive: true },
  );
})();
