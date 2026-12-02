document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Light / Dark theme toggle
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

  // Typewriter helper for terminal cards when scrolled into view
  function runTerminalTyping(terminalEl) {
    if (!terminalEl || terminalEl.dataset.typedStarted === "true") return;
    terminalEl.dataset.typedStarted = "true";

    const lines = Array.from(terminalEl.querySelectorAll('[data-type-line="true"]'));
    const cursor = terminalEl.querySelector('[data-terminal-cursor="true"]');
    const linkEl = terminalEl.querySelector(".terminal-link");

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
      if (cursor) cursor.style.visibility = "visible";
      return;
    }

    entries.forEach(({ el }) => {
      el.textContent = "";
      el.style.visibility = "visible";
    });
    if (linkEl) {
      linkEl.style.visibility = "hidden";
    }
    if (cursor) {
      cursor.style.visibility = "visible";
    }

    let lineIdx = 0;

    function typeNextLine() {
      if (lineIdx >= entries.length) {
        if (linkEl) {
          linkEl.style.visibility = "visible";
        }
        return;
      }

      const { el, fullText } = entries[lineIdx];
      lineIdx += 1;

      if (cursor && cursor.parentNode) {
        el.insertAdjacentElement("afterend", cursor);
      }

      let charIdx = 0;
      const isHeading = el.hasAttribute("data-type-heading");
      const speed = isHeading ? 30 : 18;

      function stepChar() {
        if (charIdx < fullText.length) {
          el.textContent = fullText.slice(0, charIdx + 1);
          charIdx += 1;
          window.setTimeout(stepChar, speed);
        } else {
          window.setTimeout(typeNextLine, isHeading ? 180 : 120);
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

  // Hide text initially on terminals waiting for scroll reveal
  if (!prefersReducedMotion) {
    scrollTerminals.forEach((term) => {
      term.querySelectorAll('[data-type-line="true"]').forEach((line) => {
        line.style.visibility = "hidden";
      });
      const linkEl = term.querySelector(".terminal-link");
      if (linkEl) linkEl.style.visibility = "hidden";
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
      { threshold: 0.15 }
    );

    scrollTerminals.forEach((term) => observer.observe(term));
  }

  window.addEventListener("scroll", revealVisibleTerminals, { passive: true });
  window.addEventListener("resize", revealVisibleTerminals, { passive: true });

  // Boot / Loading screen overlay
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

        if (cursor.parentNode) {
          cursor.parentNode.removeChild(cursor);
        }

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
});