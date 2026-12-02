document.addEventListener("DOMContentLoaded", () => {
  // Theme toggle (defaults to dark archive aesthetic; toggles to light archive theme)
  const themeButtons = document.querySelectorAll("[data-theme-toggle]");
  const savedTheme = localStorage.getItem("samsArchiveTheme");

  function applyTheme(isLight) {
    document.body.classList.toggle("light-theme", isLight);
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isLight));
      btn.textContent = isLight ? "Switch to dark theme" : "Switch to light theme";
    });
  }

  applyTheme(savedTheme === "light");

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextLight = !document.body.classList.contains("light-theme");
      localStorage.setItem("samsArchiveTheme", nextLight ? "light" : "dark");
      applyTheme(nextLight);
    });
  });

  // Horizontal gallery slider
  const carousel = document.querySelector("[data-gallery-carousel]");
  if (carousel) {
    const track = carousel.querySelector("[data-gallery-track]");
    const prevBtn = carousel.querySelector("[data-gallery-prev]");
    const nextBtn = carousel.querySelector("[data-gallery-next]");
    const statusEl = carousel.querySelector("[data-gallery-status]");
    const cards = track ? Array.from(track.children) : [];
    let currentIndex = 0;

    function getVisibleCount() {
      if (!track) return 1;
      const raw = getComputedStyle(track).getPropertyValue("--visible-cards").trim();
      const parsed = parseInt(raw, 10);
      return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
    }

    function getMaxIndex() {
      return Math.max(0, cards.length - getVisibleCount());
    }

    function updateSlider() {
      if (!track || cards.length === 0) return;
      const maxIndex = getMaxIndex();
      currentIndex = Math.min(Math.max(0, currentIndex), maxIndex);

      const firstCard = cards[0];
      const gap = parseFloat(getComputedStyle(track).gap) || 0;
      const stepSize = firstCard.getBoundingClientRect().width + gap;
      track.style.transform = `translateX(-${currentIndex * stepSize}px)`;

      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex >= maxIndex;
      if (statusEl) {
        statusEl.textContent = `Slide ${currentIndex + 1} of ${maxIndex + 1}`;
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

    window.addEventListener("resize", updateSlider);
    updateSlider();
  }

  // In-page image preview modal
  const modal = document.querySelector("[data-art-modal]");
  if (modal) {
    const modalTitle = modal.querySelector("[data-art-modal-title]");
    const modalImg = modal.querySelector("[data-art-modal-img]");
    const modalCaption = modal.querySelector("[data-art-modal-caption]");
    const closeEls = modal.querySelectorAll("[data-art-modal-close]");
    const triggers = document.querySelectorAll("[data-preview-src]");
    let lastFocused = null;

    function openModal(trigger) {
      lastFocused = trigger;
      const src = trigger.getAttribute("data-preview-src") || "";
      const title = trigger.getAttribute("data-preview-title") || "Artwork Preview";
      const caption = trigger.getAttribute("data-preview-caption") || "";
      const cardImg = trigger.querySelector("img");

      if (modalTitle) modalTitle.textContent = title;
      if (modalImg) {
        modalImg.src = src;
        modalImg.alt = cardImg ? cardImg.alt : title;
      }
      if (modalCaption) modalCaption.textContent = caption;

      modal.hidden = false;
      const closeBtn = modal.querySelector(".art-modal-close");
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.hidden = true;
      if (modalImg) modalImg.src = "";
      if (lastFocused) lastFocused.focus();
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => openModal(trigger));
    });

    closeEls.forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  // Commission form validation
  const form = document.getElementById("commission-form");
  if (form) {
    const status = document.getElementById("form-status");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameVal = form.customerName.value.trim();
      const emailVal = form.customerEmail.value.trim();
      const typeVal = form.commissionType.value.trim();
      const detailsVal = form.requestDetails.value.trim();
      const termsChecked = form.termsConfirm.checked;

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      if (nameVal.length < 2) {
        status.textContent = "Please enter your name (at least 2 characters).";
        status.className = "form-status error";
        return;
      }
      if (!emailValid) {
        status.textContent = "Please enter a valid email address.";
        status.className = "form-status error";
        return;
      }
      if (!typeVal) {
        status.textContent = "Please select a commission type.";
        status.className = "form-status error";
        return;
      }
      if (detailsVal.length < 10) {
        status.textContent = "Please enter at least 10 characters in request details.";
        status.className = "form-status error";
        return;
      }
      if (!termsChecked) {
        status.textContent = "Please confirm that you understand this is an inquiry.";
        status.className = "form-status error";
        return;
      }

      status.textContent = "Inquiry details look valid! Copy your details and send them via your preferred contact method.";
      status.className = "form-status success";
    });
  }
});