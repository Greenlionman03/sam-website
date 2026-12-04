document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Light / Dark theme toggle
  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    const savedDark = localStorage.getItem("samsArchiveDarkTheme") === "true";

    function applyDarkTheme(isDark) {
      document.body.classList.toggle("dark-theme", isDark);
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.textContent = isDark ? "Switch to light theme" : "Switch to dark theme";
    }

    applyDarkTheme(savedDark);

    themeToggle.addEventListener("click", () => {
      const nextDark = !document.body.classList.contains("dark-theme");
      localStorage.setItem("samsArchiveDarkTheme", String(nextDark));
      applyDarkTheme(nextDark);
    });
  }

  // 2. Scroll-triggered typewriter animation for terminal cards
  function runTerminalTyping(terminalEl) {
    if (!terminalEl || terminalEl.dataset.typedStarted === "true") return;
    terminalEl.dataset.typedStarted = "true";

    const lines = Array.from(terminalEl.querySelectorAll('[data-type-line="true"]'));
    const cursor = terminalEl.querySelector('[data-terminal-cursor="true"]');
    const linkEl = terminalEl.querySelector(".terminal-link");
    const openBtn = terminalEl.querySelector(".char-open-btn");

    const entries = lines.map((el) => ({
      el,
      fullText: el.textContent.trim()
    }));

    if (prefersReducedMotion) {
      entries.forEach(({ el, fullText }) => {
        el.textContent = fullText;
        el.style.visibility = "visible";
      });
      if (linkEl) linkEl.style.visibility = "visible";
      if (openBtn) openBtn.style.visibility = "visible";
      if (cursor) cursor.style.visibility = "visible";
      return;
    }

    entries.forEach(({ el }) => {
      el.textContent = "";
      el.style.visibility = "visible";
    });
    if (linkEl) linkEl.style.visibility = "hidden";
    if (openBtn) openBtn.style.visibility = "hidden";
    if (cursor) cursor.style.visibility = "visible";

    let lineIdx = 0;

    function typeNextLine() {
      if (lineIdx >= entries.length) {
        if (linkEl) linkEl.style.visibility = "visible";
        if (openBtn) openBtn.style.visibility = "visible";
        return;
      }

      const { el, fullText } = entries[lineIdx];
      lineIdx += 1;

      if (cursor && cursor.parentNode) {
        el.insertAdjacentElement("afterend", cursor);
      }

      let charIdx = 0;
      const isHeading = el.hasAttribute("data-type-heading");
      const speed = isHeading ? 28 : 16;

      function stepChar() {
        if (charIdx < fullText.length) {
          el.textContent = fullText.slice(0, charIdx + 1);
          charIdx += 1;
          window.setTimeout(stepChar, speed);
        } else {
          window.setTimeout(typeNextLine, isHeading ? 160 : 110);
        }
      }

      stepChar();
    }

    typeNextLine();
  }

  const scrollTerminals = Array.from(document.querySelectorAll('[data-type-terminal="true"]'));
  const pendingTerminals = new Set(scrollTerminals);

  function revealVisibleTerminals() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    pendingTerminals.forEach((term) => {
      const rect = term.getBoundingClientRect();
      if (rect.top < vh * 0.92 && rect.bottom > 0) {
        pendingTerminals.delete(term);
        runTerminalTyping(term);
      }
    });
  }

  if (!prefersReducedMotion) {
    scrollTerminals.forEach((term) => {
      term.querySelectorAll('[data-type-line="true"]').forEach((line) => {
        line.style.visibility = "hidden";
      });
      const linkEl = term.querySelector(".terminal-link");
      const openBtn = term.querySelector(".char-open-btn");
      if (linkEl) linkEl.style.visibility = "hidden";
      if (openBtn) openBtn.style.visibility = "hidden";
    });
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            pendingTerminals.delete(target);
            observer.unobserve(target);
            runTerminalTyping(target);
          }
        });
      },
      { threshold: 0.12 }
    );
    scrollTerminals.forEach((term) => observer.observe(term));
  }

  window.addEventListener("scroll", revealVisibleTerminals, { passive: true });
  window.addEventListener("resize", revealVisibleTerminals, { passive: true });

  // 3. Boot / Loading screen overlay
  const loader = document.getElementById("boot-loader");
  const linesContainer = document.getElementById("boot-terminal-lines");

  function finishLoading() {
    document.body.classList.remove("is-loading");
    if (loader) {
      loader.classList.add("is-done");
      window.setTimeout(() => {
        loader.setAttribute("hidden", "");
      }, 600);
    }
    revealVisibleTerminals();
  }

  if (loader && linesContainer) {
    const isSameSiteNavigation =
      document.referrer &&
      new URL(document.referrer).origin === window.location.origin;

    if (isSameSiteNavigation || prefersReducedMotion) {
      finishLoading();
    } else {
      document.body.classList.add("is-loading");
      const lines = [
        "> Loading database...",
        "> Establishing connection...",
        "> Connection established.",
        "> Welcome, user.",
        "",
        "This website is a customizable archive for your characters, stories, artwork, lore, and other content."
      ];
      const cursor = document.createElement("span");
      cursor.className = "boot-cursor";
      cursor.setAttribute("aria-hidden", "true");
      cursor.textContent = "_";
      let lineIndex = 0;

      function showNextLine() {
        if (lineIndex >= lines.length) {
          window.setTimeout(finishLoading, 650);
          return;
        }
        const text = lines[lineIndex];
        lineIndex += 1;

        const p = document.createElement("p");
        if (text === "") {
          p.className = "boot-line";
          p.innerHTML = "&nbsp;";
          linesContainer.appendChild(p);
          window.setTimeout(showNextLine, 180);
          return;
        }
        const isSummaryLine = text.startsWith("This website is a customizable archive");
        p.className = isSummaryLine ? "boot-line boot-line-highlight" : "boot-line";
        if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
        linesContainer.appendChild(p);

        let charIndex = 0;
        const typeSpeed = isSummaryLine ? 18 : 26;

        function typeChar() {
          if (charIndex < text.length) {
            p.textContent = text.slice(0, charIndex + 1);
            charIndex += 1;
            window.setTimeout(typeChar, typeSpeed);
          } else {
            p.appendChild(cursor);
            window.setTimeout(showNextLine, isSummaryLine ? 450 : 260);
          }
        }
        typeChar();
      }
      showNextLine();
    }
  } else {
    revealVisibleTerminals();
  }

  // 4. Gallery carousel slider
  const carousel = document.querySelector("[data-gallery-carousel]");
  if (carousel) {
    const track = carousel.querySelector("[data-gallery-track]");
    const prevBtn = carousel.querySelector("[data-gallery-prev]");
    const nextBtn = carousel.querySelector("[data-gallery-next]");
    const statusEl = carousel.querySelector("[data-gallery-status]");
    const cards = track ? Array.from(track.querySelectorAll(".art-card")) : [];
    let currentIndex = 0;

    function getVisibleCount() {
      if (window.innerWidth <= 560) return 1;
      if (window.innerWidth <= 850) return 2;
      return 3;
    }

    function updateSlider() {
      if (!track || cards.length === 0) return;
      const visible = getVisibleCount();
      const maxIndex = Math.max(0, cards.length - visible);
      currentIndex = Math.min(Math.max(0, currentIndex), maxIndex);

      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = parseFloat(window.getComputedStyle(track).gap) || 16;
      const offset = currentIndex * (cardWidth + gap);
      track.style.transform = `translateX(-${offset}px)`;

      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex >= maxIndex;
      if (statusEl) {
        statusEl.textContent = `Showing ${currentIndex + 1}–${Math.min(cards.length, currentIndex + visible)} of ${cards.length}`;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        currentIndex -= 1;
        updateSlider();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        currentIndex += 1;
        updateSlider();
      });
    }
    window.addEventListener("resize", updateSlider, { passive: true });
    updateSlider();
  }

  // 5. Artwork preview modal (terminal pop-up)
  const modal = document.querySelector("[data-art-modal]");
  if (modal) {
    const modalImg = modal.querySelector("[data-art-modal-img]");
    const modalTitle = modal.querySelector("[data-art-modal-title]");
    const modalCaption = modal.querySelector("[data-art-modal-caption]");
    const closeBtns = Array.from(modal.querySelectorAll("[data-art-modal-close]"));
    let lastFocused = null;

    function openModal(trigger) {
      lastFocused = trigger;
      if (modalImg) {
        modalImg.src = trigger.dataset.previewSrc || "";
        modalImg.alt = trigger.dataset.previewTitle || "Artwork preview";
      }
      if (modalTitle) modalTitle.textContent = trigger.dataset.previewTitle || "Artwork Preview";
      if (modalCaption) modalCaption.textContent = trigger.dataset.previewCaption || "";
      modal.removeAttribute("hidden");
      const closeBtn = modal.querySelector(".art-modal-close");
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.setAttribute("hidden", "");
      if (modalImg) modalImg.src = "";
      if (lastFocused) lastFocused.focus();
    }

    document.querySelectorAll(".art-card-trigger").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn));
    });
    closeBtns.forEach((btn) => btn.addEventListener("click", closeModal));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hasAttribute("hidden")) closeModal();
    });
  }

  // 6. Character filing cabinet & mini-galleries (24 slots)
  const charViewer = document.querySelector("[data-char-viewer]");
  if (charViewer) {
    const characterData = {
      gus: {
        path: "CHAR_001 // GUS.dir",
        name: "Gus",
        lore: "A Jolteon character. Add Gus's personality, backstory, relationships, and lore notes here.",
        images: [
          { src: "images/gus-placeholder.jpg", alt: "Gus main file image", caption: "GUS_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Gus extra gallery slot", caption: "GUS_02.jpg — TO BE ADDED (swap with extra Gus art)" }
        ]
      },
      tyler: {
        path: "CHAR_002 // TYLER.dir",
        name: "Tyler",
        lore: "A black Umbreon × Jolteon hybrid. Add Tyler's lore, personality, and character information here.",
        images: [
          { src: "images/tyler-placeholder.jpg", alt: "Tyler main file image", caption: "TYLER_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Tyler extra gallery slot", caption: "TYLER_02.jpg — TO BE ADDED (swap with extra Tyler art)" }
        ]
      }
    };

    for (let i = 3; i <= 24; i += 1) {
      const num = String(i).padStart(3, "0");
      characterData[`char_${num}`] = {
        path: `CHAR_${num} // TO_BE_ADDED.dir`,
        name: "TO BE ADDED",
        lore: `Character slot ${num} — add character name, lore, and images here.`,
        images: [
          {
            src: "images/to-be-added.jpg",
            alt: `TO BE ADDED character slot ${num}`,
            caption: `CHAR_${num}_01.jpg — TO BE ADDED`
          }
        ]
      };
    }

    const folderCards = Array.from(document.querySelectorAll(".character-folder-card"));
    const selectBtns = Array.from(document.querySelectorAll("[data-select-char]"));
    const pathEl = charViewer.querySelector("[data-char-viewer-path]");
    const nameEl = charViewer.querySelector("[data-char-viewer-name]");
    const captionEl = charViewer.querySelector("[data-char-viewer-caption]");
    const loreEl = charViewer.querySelector("[data-char-viewer-lore]");
    const stageImg = charViewer.querySelector("[data-char-stage-img]");
    const counterEl = charViewer.querySelector("[data-char-counter]");
    const thumbsEl = charViewer.querySelector("[data-char-thumbs]");
    const prevCharBtn = charViewer.querySelector("[data-char-prev]");
    const nextCharBtn = charViewer.querySelector("[data-char-next]");

    let activeCharId = "gus";
    let activeImgIdx = 0;

    function renderMiniGallery() {
      const charObj = characterData[activeCharId] || characterData.gus;
      const imgs = charObj.images;
      activeImgIdx = Math.min(Math.max(0, activeImgIdx), imgs.length - 1);
      const current = imgs[activeImgIdx];

      if (pathEl) pathEl.textContent = charObj.path;
      if (nameEl) nameEl.textContent = charObj.name;
      if (loreEl) loreEl.textContent = charObj.lore;
      if (stageImg) {
        stageImg.src = current.src;
        stageImg.alt = current.alt;
      }
      if (captionEl) captionEl.textContent = current.caption;
      if (counterEl) counterEl.textContent = `${activeImgIdx + 1} / ${imgs.length}`;
      if (prevCharBtn) prevCharBtn.disabled = imgs.length <= 1;
      if (nextCharBtn) nextCharBtn.disabled = imgs.length <= 1;

      folderCards.forEach((card) => {
        const match = card.dataset.charId === activeCharId;
        card.classList.toggle("is-selected", match);
        const btn = card.querySelector("[data-select-char]");
        if (btn) btn.setAttribute("aria-pressed", String(match));
      });

      if (thumbsEl) {
        thumbsEl.innerHTML = "";
        imgs.forEach((item, idx) => {
          const thumbBtn = document.createElement("button");
          thumbBtn.type = "button";
          thumbBtn.className = "char-thumb-btn" + (idx === activeImgIdx ? " is-active" : "");
          thumbBtn.setAttribute("aria-label", `View image ${idx + 1} for ${charObj.name}`);
          const tImg = document.createElement("img");
          tImg.src = item.src;
          tImg.alt = item.alt;
          thumbBtn.appendChild(tImg);
          thumbBtn.addEventListener("click", () => {
            activeImgIdx = idx;
            renderMiniGallery();
          });
          thumbsEl.appendChild(thumbBtn);
        });
      }
    }

    folderCards.forEach((card) => {
      card.addEventListener("click", (event) => {
        if (event.target.closest("a")) return;
        const id = card.dataset.charId;
        if (characterData[id]) {
          activeCharId = id;
          activeImgIdx = 0;
          renderMiniGallery();
        }
      });
    });

    selectBtns.forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const id = btn.dataset.selectChar;
        if (characterData[id]) {
          activeCharId = id;
          activeImgIdx = 0;
          renderMiniGallery();
        }
      });
    });

    if (prevCharBtn) {
      prevCharBtn.addEventListener("click", () => {
        const imgs = (characterData[activeCharId] || characterData.gus).images;
        activeImgIdx = (activeImgIdx - 1 + imgs.length) % imgs.length;
        renderMiniGallery();
      });
    }
    if (nextCharBtn) {
      nextCharBtn.addEventListener("click", () => {
        const imgs = (characterData[activeCharId] || characterData.gus).images;
        activeImgIdx = (activeImgIdx + 1) % imgs.length;
        renderMiniGallery();
      });
    }

    renderMiniGallery();
  }

  // 7. Commission inquiry form local validation
  const form = document.getElementById("commission-form");
  if (form) {
    const statusEl = document.getElementById("form-status");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("customer-name");
      const emailInput = document.getElementById("customer-email");
      const typeSelect = document.getElementById("commission-type");
      const detailsInput = document.getElementById("request-details");
      const termsBox = document.getElementById("terms-confirm");

      const nameVal = nameInput ? nameInput.value.trim() : "";
      const emailVal = emailInput ? emailInput.value.trim() : "";
      const typeVal = typeSelect ? typeSelect.value.trim() : "";
      const detailsVal = detailsInput ? detailsInput.value.trim() : "";
      const termsChecked = termsBox ? termsBox.checked : false;

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      if (nameVal.length < 2) {
        statusEl.textContent = "Please enter your name (at least 2 characters).";
        statusEl.className = "form-status error";
        if (nameInput) nameInput.focus();
        return;
      }
      if (!emailValid) {
        statusEl.textContent = "Please enter a valid email address.";
        statusEl.className = "form-status error";
        if (emailInput) emailInput.focus();
        return;
      }
      if (!typeVal) {
        statusEl.textContent = "Please choose a commission type.";
        statusEl.className = "form-status error";
        if (typeSelect) typeSelect.focus();
        return;
      }
      if (detailsVal.length < 10) {
        statusEl.textContent = "Please include at least 10 characters in request details.";
        statusEl.className = "form-status error";
        if (detailsInput) detailsInput.focus();
        return;
      }
      if (!termsChecked) {
        statusEl.textContent = "Please confirm that you understand this is an inquiry.";
        statusEl.className = "form-status error";
        if (termsBox) termsBox.focus();
        return;
      }

      statusEl.textContent = `Inquiry validated for ${nameVal} (${typeVal}). Note: this prototype does not send email or store submissions.`;
      statusEl.className = "form-status success";
    });
  }
});
