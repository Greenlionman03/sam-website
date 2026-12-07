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
          "Gus is a large, sturdy Jolteon with a warm golden-yellow coat and a powerful, athletic build. His fur is thick and slightly shaggy, giving him a rugged, almost wolf-like appearance rather than the sleek look of an ordinary Jolteon. His underside is a noticeably lighter cream color, stretching from his chest down across his belly. His most prominent feature is his enormous, spiky white neck ruff, which fans outward around his head and shoulders like a mane and his large stomach. The ruff is especially thick around his throat and chest, adding to his imposing silhouette. His long, pointed ears have dark tips and striking purple inner markings, matching the purple around his eyes. Gus has a long, heavily furred tail with jagged, lightning-like edges. His back and hindquarters are covered in layered, pointed fur that gives his body a windswept appearance. His legs are muscular and sturdy, ending in large paws with dark claws. His broad canine face has a black nose, pointed teeth, and expressive purple eyes. Overall, he looks like a large, powerful Jolteon with an almost wolfish build, combining his electric Pokémon traits with a more natural, beast-like appearance.",
          "Gus has a large, rounded belly covered in soft, light cream-colored fur. The lighter fur begins beneath his chest and extends across most of his underside, creating a strong contrast with the golden-yellow fur covering his back and sides. His stomach is noticeably fuller and softer-looking than the rest of his athletic body, giving his silhouette a distinctive rounded shape beneath his torso. The cream-colored belly is framed by his golden side fur and the long, shaggy fur around his chest and hindquarters. A tuft of black fur sweeps backward from the top of his head with a single white strand in the front, contrasting sharply with his golden coat.",
          "Gus also has a distinctive casual, sporty style that complements his large, rugged build. He wears mostly meme t-shirts or his favorite Rocky shirt from Project Hail Mary. Over it, he wears a blue varsity-style jacket with a sleeveless body and oversized cream-colored sleeves. The jacket has a deep royal-blue body, with blue-and-gold striped detailing around the cuffs, giving it a bold collegiate appearance. Its open front leaves much of his shirt and rounded stomach visible. He pairs this outfit with dark navy or nearly black athletic pants that fit loosely around his thick thighs and taper slightly toward his ankles, ending above his paws to accommodate his digitigrade legs.",
          "Around his neck, Gus wears a black cord necklace with a small, circular silver pendant bearing a stylized curved emblem. The pendant rests against his upper chest, partially nestled into the thick white fur of his neck ruff. He also has a playful habit of carrying and drinking from a dark-colored bottle, often holding it up with one paw as though casually enjoying a beverage. His clothing looks slightly snug around his broad shoulders, arms, and belly, emphasizing his substantial proportions without restricting his movement.",
          "Gus's overall demeanor is cheerful, confident, and somewhat carefree. He often wears a wide, toothy grin that exposes his prominent canine teeth, with his eyes narrowed in an expression of amusement or excitement. His posture is energetic and expressive, frequently balancing on one leg or lifting a paw while gesturing. Despite his imposing size and muscular frame, he has a friendly, approachable presence. His combination of shaggy wolf-like features, oversized proportions, casual clothing, and playful personality gives him a distinctive appearance that feels both rugged and comfortably laid-back."
        ],
        images: [
          { src: "images/gus-placeholder.jpg", alt: "Gus main file image", caption: "GUS_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Gus extra gallery slot", caption: "GUS_02.jpg — TO BE ADDED (swap with extra Gus art)" }
        ]
      },
      diesel: {
        path: "CHAR_002 // DIESEL.dir",
        name: "Diesel",
        lore: [
          "Background & Cold-Climate AU: Technically an AU where Disassembly Drones (DDs) are more 'monster'-like with digitigrade legs, fluffier hair, and thick bodies for colder climates, while Worker Drones (WDs) keep plantigrade legs, blunt claws/teeth (sharp, but less than DDs), and slightly adapted bodies. Male DDs are taller with pronounced digitigrade legs, thicker/more muscular builds, fluffier/thicker tails, sharper fangs, and less potent nanite acid; Female DDs are faster/more aerodynamic with slimmer digitigrade legs, slimmer fur-tufted tails, longer fangs/claws (equally sharp), and extremely corrosive nanite acid. Male WDs are slightly taller than female WDs with brighter, less colorful HUDs; Female WDs have duller, more colorful HUDs.",
          "Hybrid Traits & Appearance: Offspring of Uzi and N who inherited the Absolute Solver—a worker/zombie drone/solver/DD hybrid with digitigrade legs, taller height, muzzle, clawed fingers/toes, a thick mane from the base of his head down his back and along the base of his tail, fluffier hair, thicker build, fur-tufted tail, and sharper teeth. Looks more like N than Uzi, with N's long fuzzy striped back mane and silly fluff paired with Uzi's emo swoop hair. His wings (currently bat-like DD wings with a wider span than Uzi's, before Solver wings form later) sometimes snag on solver flesh and fur if he doesn't maintain his fur.",
          "Origin & Beast Drone Biology: As a young pill baby he rolled out of N's nest and hatched early, mutating/corrupting part of his code so animal instincts became prominent—making him bigger, stronger, with a muzzle and sharper claws/teeth. Visor damage healed, but internal camera lenses were damaged by new/Uzi code and stay torn on repairing (causing occasional temporary visor blindness), so he uses his other 5 eyes mostly while preferring visor eyes for ease and fewer headaches. Hatching early left him oversized with a DD tail and tiny bladed wings whose solver flesh quickly died off (returning later). He is the first Beast Drone—driven toward a more animalistic mind and body by the Solver—with the drawback of higher oil consumption and constantly being on the verge of overheating.",
          "Voice Claim, Sleeping & Cuddling: Voiced by YouTuber/Twitch streamer Grizzy. Sleeps upside down like N at the start of Episode 2 with wings curled like a bat (and also sleeps like the Toothless test animation), only using his nest when exhausted. Locks his fluffy tail around sturdy metal bars and grips with foot claws when hanging upside down with friends. Loves cuddling—especially friends—and when tired alone, his system can latch onto the nearest drone (often his dad N, or flopping onto Uzi when younger).",
          "Parents, Friends, Bullying, Height & Identity: Very close with both parents—a mama's boy with Uzi over engineering, and loves flying, animal rambling, drawing, or scavenging with N (wearing N's pilot hat everywhere or occasionally a beanie like Uzi's). Was diurnal for his first few months as a pill baby before becoming nocturnal to avoid sunburn/overheating. Friends with Bug (owned by Cas) and PK-7 (owned by Kookie) (with 'yesn't' relationship status with Bug). Faced some bullying and clapped back with Uzi's stubbornness and 'BITE ME' attitude; nerd at heart, angsty like Uzi, with lots of Uzi's code. Trans nonbinary; modified female WD plantigrade legs into male digitigrade legs (with a toggleable height option under modified 'boots', though he prefers being taller), standing around 5'11\" (taller than N at ~5'7\" and Uzi).",
          "Eldritch Form, Speech, Music & Binary: Turns into a Solver-style centipede creature (mixed with metal, wires, fur, and flesh) when uncomfortable, low on oil, or resting/acting as a bed for friends/family—needing help untangling open internals, which hurts and restricts movement if tangled. Favorite color is black. Speaks with reduced grammar and animalistic sound effects (snorts, clicks, low hums, growls) rooted in bat/dog reaction patterns during emotion. Listens to metal, nightcore, and punk (Motionless in White, Starset, MSI, Let Down, Sabaton). May understand Bug's Binary after hearing it once for his CPU to process a translation."
        ],
        images: [
          { src: "images/to-be-added.jpg", alt: "Diesel primary character file", caption: "DIESEL_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Diesel extra gallery slot", caption: "DIESEL_02.jpg — TO BE ADDED (swap with extra Diesel art)" }
        ]
      },
      tyler: {
        path: "CHAR_003 // TYLER.dir",
        name: "Tyler",
        lore: [
          "Tyler is an unusually large Umbreon/Jolteon hybrid, possessing a thick, heavy build that combines the sturdy body of a large canine with the distinctive features of both Pokémon. His fur is predominantly a deep charcoal-black and dark purple, with a soft, shaggy texture around his shoulders, tail, and head. His most noticeable feature is his enormous white, fluffy neck ruff. Like a Jolteon’s mane, the ruff spreads dramatically outward from his neck and covers much of his upper chest, with long, pointed tufts of fur framing his face. The white fur provides a stark contrast against his otherwise dark body. Tyler has a muscular, heavy build a softer silhouette. His belly has a white tuft that matches the enormous white ruff around his neck and the small patches of white fur visible elsewhere on his underside.",
          "Tyler's color variations—the only difference is the accent markings surrounding it. Tyler has a broad canine face with large, pointed ears. His ears are predominantly dark, with his coloration appearing across them depending on his form. He has a messy tuft of dark hair between his ears, while long bangs fall partially over his face. His eyes are expressive and somewhat narrow, giving him a naturally tired, unimpressed, or sly expression. His body carries characteristics reminiscent of both Pokémon. His large, fluffy tail is distinctly canine and heavily furred, while his long ears and facial structure retain the recognizable Umbreon influence. His paws are oversized and end in dark claws, with colored markings extending around his toes. Tyler's coat is broken up by contrasting markings that run along his ears, face, shoulders, sides, paws, and tail. Tyler's standard coloration uses deep purple as his primary accent color. Purple markings appear across his ears, hair, cheeks, shoulders, sides, paws, and tail, standing out against his nearly black charcoal fur. His eyes and several of his smaller markings share the same purple coloration, giving his appearance a cohesive electric/neon quality. The purple is particularly visible along the edges of his ears and in the markings running down his face. The combination of charcoal-black fur, white neck ruff, and vivid purple markings gives Tyler a dark appearance while still retaining the qualities of a Jolteon.",
          "Tyler's shiny form keeps the same physical appearance and markings but replaces his purple accents with a vivid teal-green. The teal appears across his ears, bangs, facial markings, shoulders, sides, paws, and tail. His eyes and smaller accent details also shift toward teal. In his default form, the markings around his body are purple, while in his shiny form, they become teal. Tyler is best described as a large, fluffy Umbreon × Jolteon hybrid with a powerful, rounded build, oversized ears, a massive white Jolteon-like ruff, and a thick tail. His default form is charcoal, white, and purple, while his shiny form is charcoal, white, and teal. Despite the differences in coloration, both forms retain the same physical characteristics and distinctive silhouette.",
          "Tyler has a distinctive alternative, punk-inspired fashion style that complements his dark coloration and somewhat rebellious appearance. His clothing typically consists of oversized, layered black garments with graphic designs and contrasting patterns. He wears a dark graphic T-shirt, often featuring bold, distressed-looking artwork or typography across the front. Underneath, he wears a long-sleeved black-and-white striped shirt, with the striped sleeves extending beyond the short sleeves of his T-shirt. This layered combination gives his outfit a recognizable alternative streetwear appearance. His shirts tend to fit loosely around his upper body, accommodating his broad shoulders, thick torso, and rounded stomach.",
          "He wears fitted black jeans with a slightly distressed appearance, featuring ripped and frayed sections around the knees and thighs. The pants have a dark, worn-in aesthetic and fit closely around his legs while allowing room for his thick, muscular build. His overall clothing palette stays predominantly black, charcoal, and muted colors, with occasional graphic designs providing contrast.",
          "Tyler accessorizes heavily with dark, alternative-style jewelry. He wears multiple black leather bracelets and studded wristbands, decorated with metallic silver spikes, studs, skulls, and star-shaped details. Some of his bracelets are layered together, creating a chunky, elaborate appearance around his wrists. He also wears dark metal rings, including a prominent black ring with a raised metallic emblem. Around his neck, he wears layered necklaces and chains, including black cords and dark metallic pendants. Some pendants are elongated or dagger-shaped, while others resemble engraved tags or stylized symbols. He also wears distinctive dangling earrings, featuring dark metallic circular attachments with long, pointed spike-like charms hanging beneath them.",
          "His hairstyle is messy and somewhat asymmetrical, with thick, dark bangs falling across part of his face. The hair between his large ears is tousled and swept into several pointed tufts, giving him an intentionally unkempt appearance. His long ears are often angled outward or slightly backward, adding to his relaxed, somewhat aloof expression. His facial expression tends to be reserved, sleepy-looking, or mildly unimpressed, although his expressive eyes can convey a more playful or mischievous personality.",
          "Tyler's overall aesthetic is strongly influenced by punk, alternative, and gothic streetwear. The combination of oversized layered shirts, striped sleeves, distressed black jeans, chunky studded accessories, dark jewelry, and messy hair gives him a distinctly rebellious appearance. His fashion contrasts with his enormous white neck ruff and fluffy canine features, creating an interesting balance between his soft, shaggy physical appearance and his darker, edgier personal style. Despite his intimidating alternative aesthetic, his clothing is casual and comfortable, reflecting a laid-back personality rather than a deliberately polished appearance."
        ],
        images: [
          { src: "images/tyler-placeholder.jpg", alt: "Tyler main file image", caption: "TYLER_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Tyler extra gallery slot", caption: "TYLER_02.jpg — TO BE ADDED (swap with extra Tyler art)" }
        ]
      },
      danny: {
        path: "CHAR_004 // DANNY_DANIEL.dir",
        name: "Danny Daniel",
        lore: [
          "Danny is an anthropomorphic Bengal tiger with a friendly, approachable appearance that fits a laid-back college student.",
          "Danny has the distinctive orange coat of a Bengal tiger, accented by bold black stripes and bright white fur on his muzzle, cheeks, chest, belly, inner ears, and the underside of his tail. His face is expressive, with large, vivid green eyes that give him an attentive and curious look. Thick dark eyebrows help emphasize his emotions, while his pink nose and slightly visible feline fangs add to his warm, playful smile.",
          "His hair is longer than a typical tiger's fur, styled into a shaggy, medium-length mane of dark brown and black that falls around his head and neck, giving him a relaxed, slightly messy 'rolled out of bed before class' look. A short tuft of darker fur beneath his chin resembles a small goatee. Danny has a solid, athletic build—broad shoulders, muscular arms, and sturdy legs—suggesting he stays active, though he's not overly bulky. His large tiger paws feature retractable ivory-colored claws, with soft pink paw pads visible on both his hands and feet. His long, thick tail is ringed with black stripes and ends in a dark tip, naturally curving behind him and helping balance his posture. His ears are rounded with white inner fur and dark outer edges, often angled forward when he's engaged in conversation.",
          "Danny dresses comfortably, favoring practical clothes suited to long days on campus. He wears a two-tone blue zip-up hoodie with a lighter teal hood, sleeves, and front pocket contrasted against a darker navy torso. The hoodie is slightly oversized, reinforcing his casual, easygoing style. He pairs it with loose-fitting brown cargo pants featuring large side pockets—ideal for carrying notebooks, calculators, USB drives, or other STEM essentials. His feet are bare, allowing his tiger paws and claws to remain visible.",
          "As a STEM college student, Danny gives off the impression of someone who is intelligent, approachable, and quietly confident. His relaxed posture, open smile, and casual clothing suggest he's the kind of student who enjoys discussing engineering problems or programming projects with classmates, while his expressive face and warm demeanor make him easy to talk to both in and out of class."
        ],
        images: [
          { src: "images/to-be-added.jpg", alt: "Danny Daniel primary character file", caption: "DANNY_DANIEL_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Danny Daniel extra gallery slot", caption: "DANNY_DANIEL_02.jpg — TO BE ADDED (swap with extra Danny art)" }
        ]
      },
      acai: {
        path: "CHAR_005 // ACAI.dir",
        name: "A.C.A.I. (A-Kai)",
        lore: [
          "A.C.A.I. (also known as A-Kai) is an animatronic-like hybrid created by Caine, featuring a glitchy scale tail and big paws.",
          "Mute by nature, A.C.A.I. communicates through emoticons and ASL.",
          "Family & Relationships: His wife is Patsy, and his daughter is Rosemary."
        ],
        images: [
          { src: "images/to-be-added.jpg", alt: "A.C.A.I. primary character file", caption: "ACAI_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "A.C.A.I. extra gallery slot", caption: "ACAI_02.jpg — TO BE ADDED (swap with extra A.C.A.I. art)" }
        ]
      },
      riku: {
        path: "CHAR_006 // RIKU_VARTEZ.dir",
        name: "Riku Vartez",
        lore: [
          "Riku Vartez is a Summit Fury and Night Fury hybrid with a strong affinity for flight.",
          "Features shoulder and wing scars along with a distinctive tail fin."
        ],
        images: [
          { src: "images/to-be-added.jpg", alt: "Riku Vartez primary character file", caption: "RIKU_VARTEZ_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Riku Vartez extra gallery slot", caption: "RIKU_VARTEZ_02.jpg — TO BE ADDED (swap with extra Riku Vartez art)" }
        ]
      },
      rosemary: {
        path: "CHAR_007 // ROSEMARY.dir",
        name: 'Rosemary ("Sweet Zoe Jane")',
        lore: [
          'Rosemary—nicknamed "Sweet Zoe Jane"—is featured across full-body and cape-themed sketches in the archive.',
          "Daughter of A.C.A.I. (A-Kai) and Patsy."
        ],
        images: [
          { src: "images/to-be-added.jpg", alt: "Rosemary primary character file", caption: "ROSEMARY_01.jpg — Primary character file" },
          { src: "images/to-be-added.jpg", alt: "Rosemary extra gallery slot", caption: "ROSEMARY_02.jpg — TO BE ADDED (swap with extra Rosemary art)" }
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
      if (loreEl) {
        const paragraphs = Array.isArray(charObj.lore) ? charObj.lore : [String(charObj.lore || "")];
        loreEl.innerHTML = "";
        paragraphs.forEach((text) => {
          const p = document.createElement("p");
          p.textContent = text;
          loreEl.appendChild(p);
        });
        loreEl.scrollTop = 0;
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
