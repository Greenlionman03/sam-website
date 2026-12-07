document.addEventListener("DOMContentLoaded", () => {
  // Light / Dark Theme Toggle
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

  // Boot Screen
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
      "[OK] Mounting /dev/sam_art_archive...",
      "[OK] Loading 24 character filing slots...",
      "[OK] Initializing horizontal gallery slider...",
      "[OK] Commission inquiry terminal ready."
    ];
    let idx = 0;

    function stepBoot() {
      if (idx < lines.length) {
        const lineEl = document.createElement("div");
        lineEl.textContent = lines[idx];
        bootLog.appendChild(lineEl);
        idx += 1;
        setTimeout(stepBoot, 240);
      } else {
        setTimeout(finishBoot, 280);
      }
    }

    if (skipBootBtn) {
      skipBootBtn.addEventListener("click", finishBoot);
    }
    stepBoot();
  } else {
    startHeroTyping();
  }

  // Hero Typewriter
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
        setTimeout(typeChar, 20);
      }
    }
    typeChar();
  }

  // Scroll-Triggered Typewriter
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

  // 24 Character Filing Slots (characters.html)
  const charsGrid = document.getElementById("characters-grid");
  if (charsGrid) {
    const charSlots = Array.from({ length: 24 }, (_, index) => {
      const num = String(index + 1).padStart(2, "0");
      return {
        code: `SLOT_${num}`,
        name: `CHARACTER_FILE_${num}`,
        summary: `Filing slot #${num} — Lore & illustration record.`,
        lore: `Character filing slot #${num} is reserved for Sam's original character lore, design notes, and story history. Edit this entry in script.js or connect your character data.`
      };
    });

    const charModal = document.getElementById("char-modal");
    const charModalTitle = document.getElementById("char-modal-title");
    const charModalHeading = document.getElementById("char-modal-heading");
    const charModalLore = document.getElementById("char-modal-lore");
    const closeCharModal = document.getElementById("close-char-modal");

    function openCharModal(slot) {
      if (!charModal) return;
      charModalTitle.textContent = `CHAR://${slot.code}.TXT`;
      charModalHeading.textContent = `${slot.code} // ${slot.name}`;
      charModalLore.textContent = slot.lore;
      charModal.classList.add("open");
      charModal.setAttribute("aria-hidden", "false");
    }

    function closeCharModalFn() {
      if (!charModal) return;
      charModal.classList.remove("open");
      charModal.setAttribute("aria-hidden", "true");
    }

    charSlots.forEach((slot) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "char-slot-card";
      card.innerHTML = `
        <span class="slot-code">${slot.code}</span>
        <span class="slot-title">${slot.name}</span>
        <span class="slot-preview">${slot.summary}</span>
      `;
      card.addEventListener("click", () => openCharModal(slot));
      charsGrid.appendChild(card);
    });

    if (closeCharModal) {
      closeCharModal.addEventListener("click", closeCharModalFn);
    }
    if (charModal) {
      charModal.addEventListener("click", (e) => {
        if (e.target === charModal) closeCharModalFn();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCharModalFn();
    });
  }

  // Horizontal Gallery Slider & Pop-Up Preview (gallery.html)
  const sliderTrack = document.getElementById("slider-track");
  if (sliderTrack) {
    const makePlaceholder = (label) => {
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='400' viewBox='0 0 640 400'><rect width='640' height='400' fill='#14171d'/><rect x='18' y='18' width='604' height='364' fill='none' stroke='%23ffd426' stroke-width='3'/><text x='320' y='190' fill='%23ffd426' font-family='monospace' font-size='26' text-anchor='middle'>${label}</text><text x='320' y='226' fill='%23b8a44c' font-family='monospace' font-size='14' text-anchor='middle'>SAM'S ART ARCHIVE</text></svg>`;
      return `data:image/svg+xml;charset=UTF-8,${svg}`;
    };

    const slides = [
      {
        title: "PLATE_01 // ARCHIVE_KEEPER",
        caption: "Archive plate 01 — Character study and terminal framing.",
        src: makePlaceholder("PLATE 01")
      },
      {
        title: "PLATE_02 // SIGNAL_RUNNER",
        caption: "Archive plate 02 — Story dispatch illustration.",
        src: makePlaceholder("PLATE 02")
      },
      {
        title: "PLATE_03 // CHARACTER_SHEET",
        caption: "Archive plate 03 — Outfit & palette exploration.",
        src: makePlaceholder("PLATE 03")
      },
      {
        title: "PLATE_04 // COMMISSION_WORK",
        caption: "Archive plate 04 — Commissioned artwork showcase.",
        src: makePlaceholder("PLATE 04")
      }
    ];

    let activeIndex = 0;
    const counterEl = document.getElementById("slide-counter");
    const modal = document.getElementById("image-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalImg = document.getElementById("modal-img");
    const modalCaption = document.getElementById("modal-caption");
    const closeModalBtn = document.getElementById("close-modal");

    function updateCounter() {
      if (counterEl) {
        const cur = String(activeIndex + 1).padStart(2, "0");
        const tot = String(slides.length).padStart(2, "0");
        counterEl.textContent = `PLATE ${cur} / ${tot}`;
      }
    }

    function openImageModal(slide) {
      if (!modal) return;
      modalTitle.textContent = slide.title;
      modalImg.src = slide.src;
      modalImg.alt = slide.caption;
      modalCaption.textContent = slide.caption;
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }

    function closeImageModal() {
      if (!modal) return;
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    }

    function renderSlides(scrollToActive = false) {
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
          updateCounter();
          renderSlides(false);
          openImageModal(slide);
        });
        sliderTrack.appendChild(card);
      });

      updateCounter();

      if (scrollToActive && sliderTrack.children[activeIndex]) {
        sliderTrack.children[activeIndex].scrollIntoView({
          behavior: "smooth",
          inline: "start",
          block: "nearest"
        });
      }
    }

    const prevBtn = document.getElementById("prev-slide");
    const nextBtn = document.getElementById("next-slide");

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        activeIndex = (activeIndex - 1 + slides.length) % slides.length;
        renderSlides(true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        activeIndex = (activeIndex + 1) % slides.length;
        renderSlides(true);
      });
    }

    if (closeModalBtn) {
      closeModalBtn.addEventListener("click", closeImageModal);
    }
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeImageModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeImageModal();
    });

    renderSlides(false);
  }

  // Commission Inquiry Form (commissions.html)
  const commForm = document.getElementById("commission-form");
  const inquiryOutput = document.getElementById("inquiry-output");
  if (commForm && inquiryOutput) {
    commForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = (document.getElementById("client-name")?.value || "").trim();
      const emailVal = (document.getElementById("client-email")?.value || "").trim();
      const typeVal = document.getElementById("comm-type")?.value || "Character Illustration";
      const detailsVal = (document.getElementById("comm-details")?.value || "").trim();

      if (!nameVal || !emailVal || !detailsVal) {
        inquiryOutput.innerHTML = `<div class="inquiry-receipt">[ERR] Please complete Name/Handle, Contact Email, and Project Brief before transmitting.</div>`;
        return;
      }

      const escapeHtml = (str) =>
        str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

      inquiryOutput.innerHTML = `
        <div class="inquiry-receipt">
          <div><strong>[OK] INQUIRY PACKET PREPARED</strong></div>
          <div><strong>NAME/HANDLE:</strong> ${escapeHtml(nameVal)}</div>
          <div><strong>CONTACT EMAIL:</strong> ${escapeHtml(emailVal)}</div>
          <div><strong>TYPE:</strong> ${escapeHtml(typeVal)}</div>
          <div><strong>BRIEF:</strong> ${escapeHtml(detailsVal)}</div>
        </div>
      `;
    });

    commForm.addEventListener("reset", () => {
      inquiryOutput.innerHTML = "";
    });
  }
});
