document.addEventListener("DOMContentLoaded", () => {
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

  // Boot / Loading screen overlay
  const loader = document.getElementById("boot-loader");
  const linesContainer = document.getElementById("boot-terminal-lines");

  function finishLoading() {
    document.body.classList.remove("is-loading");
    if (!loader) return;
    loader.classList.add("is-done");
    window.setTimeout(() => {
      loader.setAttribute("hidden", "");
    }, 600);
  }

  if (loader && linesContainer) {
    const isSameSiteNavigation =
      document.referrer &&
      new URL(document.referrer).origin === window.location.origin;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  }
});
