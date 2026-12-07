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
        lore: [
          "Gus is a large, sturdy Jolteon with a warm golden-yellow coat and a powerful, athletic build. His fur is thick and slightly shaggy, giving him a rugged, almost wolf-like appearance rather than the sleek look of an ordinary Jolteon. His underside is a noticeably lighter cream color, stretching from his chest down across his belly. His most prominent feature is his enormous, spiky white neck ruff, which fans outward around his head and shoulders like a mane and his large stomach. The ruff is especially thick around his throat and chest, adding to his imposing silhouette. His long, pointed ears have dark tips and striking purple inner markings, matching the purple around his eyes. Gus has a long, heavily furred tail with jagged, lightning-like edges. His back and hindquarters are covered in layered, pointed fur that gives his body a windswept appearance. His legs are muscular and sturdy, ending in large paws with dark claws. His broad canine face has a black nose, pointed teeth, and expressive purple eyes.",
          "Gus has a large, rounded belly covered in soft, light cream-colored fur. The lighter fur begins beneath his chest and extends across most of his underside, creating a strong contrast with the golden-yellow fur covering his back and sides. A tuft of black fur sweeps backward from the top of his head with a single white strand in the front, contrasting sharply with his golden coat.",
          "He wears mostly meme t-shirts or his favorite Rocky shirt from Project Hail Mary under a blue varsity-style jacket with a sleeveless body and oversized cream-colored sleeves with blue-and-gold striped cuffs, paired with dark navy or nearly black athletic pants and a black cord necklace with a small circular silver emblem pendant. He also playfully carries and drinks from a dark-colored bottle.",
          "His demeanor is cheerful, confident, carefree, and approachable, often wearing a wide toothy grin, narrowed eyes when amused or excited, and energetic, expressive poses."
        ],
        images: [
          { src: "images/gus-01.jpg", alt: "Gus portrait/bust", caption: "GUS_01.jpg — Gus portrait/bust" },
          { src: "images/gus-02.jpg", alt: "Gus outfit/reference sheet", caption: "GUS_02.jpg — Gus outfit/reference sheet" },
          { src: "images/gus-03.jpg", alt: "Gus full-body side view", caption: "GUS_03.jpg — Gus full-body side view" }
        ]
      },
      diesel: {
        path: "CHAR_002 // DIESEL.dir",
        name: "Diesel",
        lore: [
          "Cold-Climate AU & Drone Differences: Disassembly Drones (DDs) are more 'monster'-like with digitigrade legs, fluffier hair, and thick bodies for cold weather; Worker Drones (WDs) keep plantigrade legs and blunter claws/teeth. Male DDs are taller with pronounced digitigrade legs, thicker builds, fluffier/thicker tails, sharper fangs, and less potent nanite acid; Female DDs are faster/aerodynamic with slimmer digitigrade legs, fur-tufted tails, long sharp fangs/claws, and highly corrosive nanite acid. Male WDs are slightly taller with brighter, less colorful HUDs; Female WDs have duller, more colorful HUDs.",
          "Appearance & Beast Drone Traits: Offspring of Uzi and N who inherited the Absolute Solver—a worker/zombie drone/solver/DD hybrid with digitigrade legs, taller height (~5'11 in.), muzzle, clawed fingers/toes, thick mane along head/back/tail base, fluffier hair, thicker build, fur-tufted tail, and sharper teeth. Looks more like N than Uzi with Uzi's emo swoop hair; wings can snag on solver flesh/fur if unmaintained. First Beast Drone—more animalistic mind and body—with higher oil consumption and constant near-overheating. Visor lenses sometimes glitch temporarily, so he uses his other 5 eyes mostly while preferring visor eyes.",
          "Voice, Habits, Family & Friends: Voiced by Grizzy. Sleeps upside down like N at the start of Episode 2 (and like the Toothless test animation), locking his tail and foot claws onto metal bars when hanging upside down with friends. Loves cuddling (often dad N, or flopping onto Uzi when young). Mama's boy with Uzi over engineering; loves flying, animal rambling, drawing, and scavenging with N (wearing N's pilot hat or a beanie). Diurnal as a young pill baby before becoming nocturnal. Friends with Bug (Cas) and PK-7 (Kookie) ('yesn't' status with Bug). Trans nonbinary; modified legs to male digitigrade. Centipede eldritch form when uncomfortable, low on oil, or resting/cuddling. Likes metal, nightcore, and punk (Motionless in White, Starset, MSI, Let Down, Sabaton), and speaks with reduced grammar plus bat/dog sound effects when emotional."
        ],
        images: [
          { src: "images/diesel-01.jpg", alt: "Diesel gallery image 1", caption: "DIESEL_01.jpg — Character file 01" },
          { src: "images/diesel-02.jpg", alt: "Diesel gallery image 2", caption: "DIESEL_02.jpg — Character file 02" },
          { src: "images/diesel-03.jpg", alt: "Diesel gallery image 3", caption: "DIESEL_03.jpg — Character file 03" },
          { src: "images/diesel-04.jpg", alt: "Diesel gallery image 4", caption: "DIESEL_04.jpg — Character file 04" },
          { src: "images/diesel-05.jpg", alt: "Diesel gallery image 5", caption: "DIESEL_05.jpg — Character file 05" },
          { src: "images/diesel-06.jpg", alt: "Diesel gallery image 6", caption: "DIESEL_06.jpg — Character file 06" }
        ]
      },
      tyler: {
        path: "CHAR_003 // TYLER.dir",
        name: "Tyler",
        lore: [
          "Tyler is an unusually large, thick, heavy Umbreon/Jolteon hybrid with deep charcoal-black and dark purple shaggy fur, a massive white Jolteon-like neck ruff, a matching white belly tuft and underside patches, long pointed ears, messy dark bangs, and a heavily furred canine tail.",
          "Default coloration uses purple accents and eyes against charcoal fur; his shiny form swaps those accents and eyes to vivid teal-green while keeping the same body and markings.",
          "Punk/alt/gothic streetwear style: oversized dark graphic tee layered over a black-and-white striped long-sleeve, distressed/ripped fitted black jeans, layered necklaces/chains, spiked/studded bracelets and rings, and dangling spike earrings."
        ],
        images: [
          { src: "images/tyler-01.jpg", alt: "Tyler bust/portrait", caption: "TYLER_01.jpg — Tyler bust/portrait" },
          { src: "images/tyler-02.jpg", alt: "Tyler outfit & accessory reference sheet", caption: "TYLER_02.jpg — Tyler outfit & accessory reference sheet" },
          { src: "images/tyler-03.jpg", alt: "Tyler full-body side view", caption: "TYLER_03.jpg — Tyler full-body side view" },
          { src: "images/tyler-04.jpg", alt: "Tyler full-body side view, Shiny version", caption: "TYLER_04.jpg — Tyler full-body side view, Shiny version" }
        ]
      },
      danny: {
        path: "CHAR_004 // DANNY_DANIEL.dir",
        name: "Danny Daniel",
        lore: [
          "Anthropomorphic Bengal tiger and laid-back STEM college student with an orange coat, bold black stripes, bright white muzzle/cheeks/chest/belly/inner ears/tail underside, vivid green eyes, thick dark eyebrows, pink nose, visible feline fangs, and a shaggy dark brown/black mane with a chin goatee tuft.",
          "Solid athletic build with pink paw pads, retractable ivory claws, and a striped tail with a dark tip. Wears a two-tone blue zip-up hoodie (teal hood/sleeves/pocket, navy torso), loose brown cargo pants with big pockets for STEM essentials, and bare feet."
        ],
        images: [
          { src: "images/danny-daniel-01.jpg", alt: "Danny Daniel gallery image 1", caption: "DANNY_DANIEL_01.jpg — Character file 01" },
          { src: "images/danny-daniel-02.jpg", alt: "Danny Daniel gallery image 2", caption: "DANNY_DANIEL_02.jpg — Character file 02" },
          { src: "images/danny-daniel-03.jpg", alt: "Danny Daniel gallery image 3", caption: "DANNY_DANIEL_03.jpg — Character file 03" },
          { src: "images/danny-daniel-04.jpg", alt: "Danny Daniel gallery image 4", caption: "DANNY_DANIEL_04.jpg — Character file 04" },
          { src: "images/danny-daniel-05.jpg", alt: "Danny Daniel gallery image 5", caption: "DANNY_DANIEL_05.jpg — Character file 05" },
          { src: "images/danny-daniel-06.jpg", alt: "Danny Daniel gallery image 6", caption: "DANNY_DANIEL_06.jpg — Character file 06" },
          { src: "images/danny-daniel-07.jpg", alt: "Danny Daniel gallery image 7", caption: "DANNY_DANIEL_07.jpg — Character file 07" },
          { src: "images/danny-daniel-08.jpg", alt: "Danny Daniel gallery image 8", caption: "DANNY_DANIEL_08.jpg — Character file 08" }
        ]
      },
      acai: {
        path: "CHAR_005 // ACAI.dir",
        name: "A.C.A.I. (A-Kai)",
        lore: [
          "Animatronic-like hybrid created by Caine with a glitchy scale tail and big paws.",
          "Mute character who communicates through emoticons and ASL.",
          "Family: Wife is Patsy, and daughter is Rosemary."
        ],
        images: [
          { src: "images/acai-01.jpg", alt: "A.C.A.I. gallery image 1", caption: "ACAI_01.jpg — Character file 01" },
          { src: "images/acai-02.jpg", alt: "A.C.A.I. gallery image 2", caption: "ACAI_02.jpg — Character file 02" },
          { src: "images/acai-03.jpg", alt: "A.C.A.I. gallery image 3", caption: "ACAI_03.jpg — Character file 03" },
          { src: "images/acai-04.jpg", alt: "A.C.A.I. gallery image 4", caption: "ACAI_04.jpg — Character file 04" },
          { src: "images/acai-05.jpg", alt: "A.C.A.I. gallery image 5", caption: "ACAI_05.jpg — Character file 05" },
          { src: "images/acai-06.jpg", alt: "A.C.A.I. gallery image 6", caption: "ACAI_06.jpg — Character file 06" },
          { src: "images/acai-07.jpg", alt: "A.C.A.I. gallery image 7", caption: "ACAI_07.jpg — Character file 07" },
          { src: "images/acai-08.jpg", alt: "A.C.A.I. gallery image 8", caption: "ACAI_08.jpg — Character file 08" }
        ]
      },
      riku: {
        path: "CHAR_006 // RIKU_VARTEZ.dir",
        name: "Riku Vartez",
        lore: [
          "Summit Fury and Night Fury hybrid who loves flight.",
          "Features shoulder and wing scars and a distinctive tail fin."
        ],
        images: [
          { src: "images/riku-vartez-01.jpg", alt: "Riku Vartez gallery image 1", caption: "RIKU_VARTEZ_01.jpg — Character file 01" },
          { src: "images/riku-vartez-02.jpg", alt: "Riku Vartez gallery image 2", caption: "RIKU_VARTEZ_02.jpg — Character file 02" },
          { src: "images/riku-vartez-03.jpg", alt: "Riku Vartez gallery image 3", caption: "RIKU_VARTEZ_03.jpg — Character file 03" },
          { src: "images/riku-vartez-04.jpg", alt: "Riku Vartez gallery image 4", caption: "RIKU_VARTEZ_04.jpg — Character file 04" },
          { src: "images/riku-vartez-05.jpg", alt: "Riku Vartez gallery image 5", caption: "RIKU_VARTEZ_05.jpg — Character file 05" },
          { src: "images/riku-vartez-06.jpg", alt: "Riku Vartez gallery image 6", caption: "RIKU_VARTEZ_06.jpg — Character file 06" },
          { src: "images/riku-vartez-07.jpg", alt: "Riku Vartez gallery image 7", caption: "RIKU_VARTEZ_07.jpg — Character file 07" },
          { src: "images/riku-vartez-08.jpg", alt: "Riku Vartez gallery image 8", caption: "RIKU_VARTEZ_08.jpg — Character file 08" }
        ]
      },
      rosemary: {
        path: "CHAR_007 // ROSEMARY.dir",
        name: 'Rosemary ("Sweet Zoe Jane")',
        lore: [
          'Nicknamed "Sweet Zoe Jane," featured in full-body and cape-themed sketches.',
          "Daughter of A.C.A.I. (A-Kai) and Patsy."
        ],
        images: [
          { src: "images/rosemary-01.jpg", alt: "Rosemary gallery image 1", caption: "ROSEMARY_01.jpg — Character file 01" },
          { src: "images/rosemary-02.jpg", alt: "Rosemary gallery image 2", caption: "ROSEMARY_02.jpg — Character file 02" }
        ]
      }
    };

    for (let i = 8; i <= 24; i += 1) {
      const num = String(i).padStart(3, "0");
      characterData[`char_${num}`] = {
        path: `CHAR_${num} // TO_BE_ADDED.dir`,
        name: "TO BE ADDED",
        lore: [`Character slot ${num} — add character name, lore, and images here.`],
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
    const miniGallerySection = document.getElementById("character-mini-gallery");
    const pathEl = charViewer.querySelector("[data-char-viewer-path]");
    const nameEl = charViewer.querySelector("[data-char-viewer-name]");
    const captionEl = charViewer.querySelector("[data-char-viewer-caption]");
    const loreEl = charViewer.querySelector("[data-char-viewer-lore]");
    const skipLoreBtn = charViewer.querySelector("[data-skip-lore]");
    const stageImg = charViewer.querySelector("[data-char-stage-img]");
    const counterEl = charViewer.querySelector("[data-char-counter]");
    const thumbsEl = charViewer.querySelector("[data-char-thumbs]");
    const prevCharBtn = charViewer.querySelector("[data-char-prev]");
    const nextCharBtn = charViewer.querySelector("[data-char-next]");

    let activeCharId = "gus";
    let activeImgIdx = 0;
    let loreRenderToken = 0;
    let activeParagraphs = [];
    let loreTimerId = null;

    const inlineCursor = document.createElement("span");
    inlineCursor.className = "terminal-cursor";
    inlineCursor.setAttribute("aria-hidden", "true");
    inlineCursor.textContent = "_";

    function clearLoreTimer() {
      if (loreTimerId !== null) {
        window.clearTimeout(loreTimerId);
        loreTimerId = null;
      }
    }

    function placeCursorInParagraph(p) {
      if (!p) return;
      p.appendChild(inlineCursor);
    }

    function finishLoreImmediately(container, paragraphs) {
      clearLoreTimer();
      if (!container) return;
      container.innerHTML = "";

      paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        container.appendChild(p);
      });

      const lastP = container.lastElementChild;
      if (lastP) {
        placeCursorInParagraph(lastP);
      }
      if (skipLoreBtn) skipLoreBtn.disabled = true;
    }

    function typeLoreLines(container, paragraphs, token) {
      clearLoreTimer();
      if (!container) return;
      container.innerHTML = "";
      container.scrollTop = 0;

      if (!paragraphs.length) {
        if (skipLoreBtn) skipLoreBtn.disabled = true;
        return;
      }

      if (prefersReducedMotion) {
        finishLoreImmediately(container, paragraphs);
        return;
      }

      if (skipLoreBtn) skipLoreBtn.disabled = false;

      let paraIdx = 0;

      function startParagraph() {
        if (token !== loreRenderToken) return;
        if (paraIdx >= paragraphs.length) {
          const lastP = container.lastElementChild;
          if (lastP) placeCursorInParagraph(lastP);
          if (skipLoreBtn) skipLoreBtn.disabled = true;
          return;
        }

        const fullText = paragraphs[paraIdx];
        paraIdx += 1;

        const p = document.createElement("p");
        const textNode = document.createTextNode("");
        p.appendChild(textNode);
        p.appendChild(inlineCursor);
        container.appendChild(p);

        let charIdx = 0;
        const speed = 12;

        function stepChar() {
          if (token !== loreRenderToken) return;

          if (charIdx < fullText.length) {
            textNode.data = fullText.slice(0, charIdx + 1);
            placeCursorInParagraph(p);
            charIdx += 1;
            loreTimerId = window.setTimeout(stepChar, speed);
          } else {
            loreTimerId = window.setTimeout(startParagraph, 120);
          }
        }

        stepChar();
      }

      startParagraph();
    }

    function scrollToMiniGallery() {
      if (!miniGallerySection) return;
      const headerEl = document.querySelector(".site-header");
      const headerHeight =
        headerEl && window.getComputedStyle(headerEl).position === "sticky"
          ? headerEl.getBoundingClientRect().height
          : 0;
      const targetTop =
        window.scrollY + miniGallerySection.getBoundingClientRect().top - headerHeight - 16;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    }

    function renderMiniGallery() {
      loreRenderToken += 1;
      const currentToken = loreRenderToken;

      const charObj = characterData[activeCharId] || characterData.gus;
      const imgs = charObj.images;
      activeImgIdx = Math.min(Math.max(0, activeImgIdx), imgs.length - 1);
      const current = imgs[activeImgIdx];

      activeParagraphs = Array.isArray(charObj.lore)
        ? charObj.lore
        : [String(charObj.lore || "")];

      if (pathEl) pathEl.textContent = charObj.path;
      if (nameEl) nameEl.textContent = charObj.name;
      if (loreEl) {
        typeLoreLines(loreEl, activeParagraphs, currentToken);
      }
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

    if (skipLoreBtn) {
      skipLoreBtn.addEventListener("click", () => {
        loreRenderToken += 1;
        finishLoreImmediately(loreEl, activeParagraphs);
      });
    }

    folderCards.forEach((card) => {
      card.addEventListener("click", (event) => {
        if (event.target.closest("a")) return;
        const id = card.dataset.charId;
        if (characterData[id]) {
          activeCharId = id;
          activeImgIdx = 0;
          renderMiniGallery();
          scrollToMiniGallery();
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
          scrollToMiniGallery();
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
