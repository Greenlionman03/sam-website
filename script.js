document.addEventListener("DOMContentLoaded", () => {
  // Theme Toggle (Light / Dark)
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("sam_theme") || "dark";

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    localStorage.setItem("sam_theme", theme);
    if (themeBtn) {
      themeBtn.textContent = `[MODE: ${theme.toUpperCase()}]`;
    }
  }

  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  // Simulated Boot Screen (Index)
  const bootScreen = document.getElementById("boot-screen");
  const bootLog = document.getElementById("boot-log");
  const skipBootBtn = document.getElementById("skip-boot");

  function finishBoot() {
    if (bootScreen) {
      bootScreen.classList.add("hidden");
    }
    startHeroTyping();
  }

  if (bootScreen && bootLog) {
    const lines = [
      "[OK] Mounting /dev/sam_archive...",
      "[OK] Loading character dossiers...",
      "[OK] Verifying gallery slider modules...",
      "READY."
    ];
    let idx = 0;

    function stepBoot() {
      if (idx < lines.length) {
        const lineEl = document.createElement("div");
        lineEl.textContent = lines[idx];
        bootLog.appendChild(lineEl);
        idx += 1;
        setTimeout(stepBoot, 260);
      } else {
        setTimeout(finishBoot, 300);
      }
    }

    if (skipBootBtn) {
      skipBootBtn.addEventListener("click", finishBoot);
    }
    stepBoot();
  } else {
    startHeroTyping();
  }

  // Hero Typing Animation
  function startHeroTyping() {
    const heroEl = document.getElementById("hero-typed");
    if (!heroEl || heroEl.dataset.typedDone === "true") return;
    heroEl.dataset.typedDone = "true";
    const fullText = heroEl.dataset.text || "";
    heroEl.textContent = "";
    let i = 0;

    function typeChar() {
      if (i < fullText.length) {
        heroEl.textContent += fullText.charAt(i);
        i += 1;
        setTimeout(typeChar, 22);
      }
    }
    typeChar();
  }

  // Scroll-Triggered Typing Animation
  const scrollTargets = document.querySelectorAll(".scroll-type");
  scrollTargets.forEach((el) => {
    el.dataset.fullText = el.textContent.trim();
    el.textContent = "";
  });

  if ("IntersectionObserver" in window && scrollTargets.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            if (el.dataset.animated === "true") return;
            el.dataset.animated = "true";
            const text = el.dataset.fullText || "";
            let pos = 0;
            const timer = setInterval(() => {
              el.textContent += text.charAt(pos);
              pos += 1;
              if (pos >= text.length) {
                clearInterval(timer);
              }
            }, 14);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.2 }
    );
    scrollTargets.forEach((el) => observer.observe(el));
  } else {
    scrollTargets.forEach((el) => {
      el.textContent = el.dataset.fullText || "";
    });
  }

  // Gallery Slider & Modal Preview
  const sliderTrack = document.getElementById("slider-track");
  if (sliderTrack) {
    // Simple SVG data-URI placeholders for immediate local/static rendering
    const makePlaceholder = (label, accent) => {
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect width='600' height='400' fill='#14171d'/><rect x='18' y='18' width='564' height='364' fill='none' stroke='${encodeURIComponent(accent)}' stroke-width='3'/><text x='300' y='190' fill='${encodeURIComponent(accent)}' font-family='monospace' font-size='24' text-anchor='middle'>${label}</text><text x='300' y='225' fill='#b8a44c' font-family='monospace' font-size='14' text-anchor='middle'>REPLACE WITH ARTWORK</text></svg>`;
      return `data:image/svg+xml;charset=UTF-8,${svg}`;
    };

    const slides = [
      {
        title: "PLATE_01 // ARCHIVE_PROTAGONIST",
        caption: "Placeholder artwork 01 — Character concept & terminal study.",
        src: makePlaceholder("PLATE 01", "#ffd426")
      },
      {
        title: "PLATE_02 // NIGHT_COURIER",
        caption: "Placeholder artwork 02 — Outer district dispatch illustration.",
        src: makePlaceholder("PLATE 02", "#ffd426")
      },
      {
        title: "PLATE_03 // COMMISSION_SAMPLE",
        caption: "Placeholder artwork 03 — Commission piece & color test.",
        src: makePlaceholder("PLATE 03", "#ffd426")
      }
    ];

    let activeIndex = 0;

    const modal = document.getElementById("image-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalImg = document.getElementById("modal-img");
    const modalCaption = document.getElementById("modal-caption");
    const closeModalBtn = document.getElementById("close-modal");

    function openModal(slide) {
      if (!modal) return;
      modalTitle.textContent = slide.title;
      modalImg.src = slide.src;
      modalImg.alt = slide.caption;
      modalCaption.textContent = slide.caption;
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    }

    function renderSlides() {
      sliderTrack.innerHTML = "";
      slides.forEach((slide, i) => {
        const card = document.createElement("div");
        card.className = `slide-card${i === activeIndex ? " active-slide" : ""}`;
        card.innerHTML = `
          <img src="${slide.src}" alt="${slide.caption}" />
          <div class="slide-caption">${slide.title}</div>
        `;
        card.addEventListener("click", () => {
          activeIndex = i;
          renderSlides();
          openModal(slide);
        });
        sliderTrack.appendChild(card);
      });
    }

    const prevBtn = document.getElementById("prev-slide");
    const nextBtn = document.getElementById("next-slide");

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        activeIndex = (activeIndex - 1 + slides.length) % slides.length;
        renderSlides();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        activeIndex = (activeIndex + 1) % slides.length;
        renderSlides();
      });
    }

    if (closeModalBtn) {
      closeModalBtn.addEventListener("click", closeModal);
    }
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    renderSlides();
  }
});
