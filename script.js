document.addEventListener("DOMContentLoaded", () => {
  // 1. Light / Dark mode toggle
  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    const savedLight = localStorage.getItem("samsArchiveLightMode") === "true";

    function applyLightMode(isLight) {
      document.body.classList.toggle("light-theme", isLight);
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.textContent = isLight ? "[MODE: DARK]" : "[MODE: LIGHT]";
    }

    applyLightMode(savedLight);

    themeToggle.addEventListener("click", () => {
      const nextLight = !document.body.classList.contains("light-theme");
      localStorage.setItem("samsArchiveLightMode", String(nextLight));
      applyLightMode(nextLight);
    });
  }

  // 2. Character filing cabinet & mini-galleries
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
          { src: "images/gus-placeholder.jpg", alt: "Gus main file image", caption: "GUS_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Gus extra gallery slot", caption: "GUS_02.jpg — TO BE ADDED" }
        ]
      },
      diesel: {
        path: "CHAR_002 // DIESEL.dir",
        name: "Diesel",
        lore: [
          "Cold-Climate AU & Drone Differences: Disassembly Drones (DDs) are more 'monster'-like with digitigrade legs, fluffier hair, and thick bodies for cold weather; Worker Drones (WDs) keep plantigrade legs and blunter claws/teeth. Male DDs are taller with pronounced digitigrade legs, thicker builds, fluffier/thicker tails, sharper fangs, and less potent nanite acid; Female DDs are faster/aerodynamic with slimmer digitigrade legs, fur-tufted tails, long sharp fangs/claws, and highly corrosive nanite acid. Male WDs are slightly taller with brighter, less colorful HUDs; Female WDs have duller, more colorful HUDs.",
          "Appearance & Beast Drone Traits: Offspring of Uzi and N who inherited the Absolute Solver—a worker/zombie drone/solver/DD hybrid with digitigrade legs, taller height (~5'11\"), muzzle, clawed fingers/toes, thick mane along head/back/tail base, fluffier hair, thicker build, fur-tufted tail, and sharper teeth. Looks more like N than Uzi with Uzi's emo swoop hair; wings can snag on solver flesh/fur if unmaintained. First Beast Drone—more animalistic mind and body—with higher oil consumption and constant near-overheating. Visor lenses sometimes glitch temporarily, so he uses his other 5 eyes mostly while preferring visor eyes.",
          "Voice, Habits, Family & Friends: Voiced by Grizzy. Sleeps upside down like N at the start of Episode 2 (and like the Toothless test animation), locking his tail and foot claws onto metal bars when hanging upside down with friends. Loves cuddling (often dad N, or flopping onto Uzi when young). Mama's boy with Uzi over engineering; loves flying, animal rambling, drawing, and scavenging with N (wearing N's pilot hat or a beanie). Diurnal as a young pill baby before becoming nocturnal. Friends with Bug (Cas) and PK-7 (Kookie) ('yesn't' status with Bug). Trans nonbinary; modified legs to male digitigrade. Centipede eldritch form when uncomfortable, low on oil, or resting/cuddling. Likes metal, nightcore, and punk (Motionless in White, Starset, MSI, Let Down, Sabaton), and speaks with reduced grammar plus bat/dog sound effects when emotional."
        ],
        images: [
          { src: "images/to-be-added.jpg", alt: "Diesel primary character file", caption: "DIESEL_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Diesel extra gallery slot", caption: "DIESEL_02.jpg — TO BE ADDED" }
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
          { src: "images/tyler-placeholder.jpg", alt: "Tyler main file image", caption: "TYLER_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Tyler extra gallery slot", caption: "TYLER_02.jpg — TO BE ADDED" }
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
          { src: "images/to-be-added.jpg", alt: "Danny Daniel primary character file", caption: "DANNY_DANIEL_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Danny Daniel extra gallery slot", caption: "DANNY_DANIEL_02.jpg — TO BE ADDED" }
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
          { src: "images/to-be-added.jpg", alt: "A.C.A.I. primary character file", caption: "ACAI_01.jpg — Primary character file" }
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
          { src: "images/to-be-added.jpg", alt: "Riku Vartez primary character file", caption: "RIKU_VARTEZ_01.jpg — Primary character file" }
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
          { src: "images/to-be-added.jpg", alt: "Rosemary primary character file", caption: "ROSEMARY_01.jpg — Primary character file" }
        ]
      }
    };

    for (let i = 8; i <= 24; i += 1) {
      const num = String(i).padStart(3, "0");
      characterData[`char_${num}`] = {
        path: `CHAR_${num} // TO_BE_ADDED.dir`,
        name: "TO BE ADDED",
        lore: [`Character slot ${num} — TO BE ADDED.`],
        images: [{ src: "images/to-be-added.jpg", alt: `Slot ${num}`, caption: `CHAR_${num}_01.jpg — TO BE ADDED` }]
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
    let loreRenderToken = 0;

    function typeLoreLines(container, paragraphs, token) {
      if (!container) return;
      container.innerHTML = "";
      container.scrollTop = 0;

      if (!paragraphs.length) return;

      const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        paragraphs.forEach((text) => {
          const p = document.createElement("p");
          p.textContent = text;
          container.appendChild(p);
        });
        return;
      }

      let paraIdx = 0;

      function startParagraph() {
        if (token !== loreRenderToken || paraIdx >= paragraphs.length) return;

        const fullText = paragraphs[paraIdx];
        paraIdx += 1;

        const p = document.createElement("p");
        container.appendChild(p);

        let charIdx = 0;
        const speed = 12;

        function stepChar() {
          if (token !== loreRenderToken) return;

          if (charIdx < fullText.length) {
            p.textContent = fullText.slice(0, charIdx + 1);
            charIdx += 1;
            window.setTimeout(stepChar, speed);
          } else {
            window.setTimeout(startParagraph, 120);
          }
        }

        stepChar();
      }

      startParagraph();
    }

    function renderMiniGallery() {
      loreRenderToken += 1;
      const currentToken = loreRenderToken;

      const charObj = characterData[activeCharId] || characterData.gus;
      const imgs = charObj.images;
      activeImgIdx = Math.min(Math.max(0, activeImgIdx), imgs.length - 1);
      const current = imgs[activeImgIdx];

      if (pathEl) pathEl.textContent = charObj.path;
      if (nameEl) nameEl.textContent = charObj.name;
      if (loreEl) {
        const paragraphs = Array.isArray(charObj.lore)
          ? charObj.lore
          : [String(charObj.lore || "")];
        typeLoreLines(loreEl, paragraphs, currentToken);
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
});
