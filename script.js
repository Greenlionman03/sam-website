'use strict';

// Keep the selected theme when visitors move between pages in this site.
const THEME_STORAGE_KEY = 'sams-art-archive-theme';
const themeButtons = document.querySelectorAll('.theme-toggle');

function applyTheme(theme) {
  const darkEnabled = theme === 'dark';
  document.body.classList.toggle('dark-theme', darkEnabled);

  themeButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(darkEnabled));
    button.textContent = darkEnabled ? 'Switch to light theme' : 'Switch to dark theme';
  });
}

function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch (error) {
    // If browser storage is unavailable, the page still works with the light theme.
    return 'light';
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    // Theme switching still works for the current page if storage is blocked.
  }
}

// Apply the saved preference as soon as this shared script runs on each page.
applyTheme(readSavedTheme());

themeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const nextTheme = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
    saveTheme(nextTheme);
    applyTheme(nextTheme);
  });
});

// Local client-side validation and confirmation for the prototype form.
const commissionForm = document.querySelector('#commission-form');
if (commissionForm) {
  const status = document.querySelector('#form-status');
  commissionForm.addEventListener('submit', (event) => {
    event.preventDefault();
    status.className = 'form-status';
    const fields = Array.from(commissionForm.elements).filter((field) => field.willValidate);
    const invalidField = fields.find((field) => !field.checkValidity());
    if (invalidField) {
      status.textContent = 'Please check the highlighted field and complete all required information.';
      status.classList.add('error');
      invalidField.focus();
      invalidField.reportValidity();
      return;
    }
    const name = commissionForm.elements.customerName.value.trim();
    status.textContent = `Thanks, ${name}. Your inquiry passed the prototype validation. No message was sent; connect a form service before accepting real submissions.`;
    status.classList.add('success');
    commissionForm.reset();
  });
}

// Gallery horizontal slider (Previous / Next buttons).
const galleryCarousel = document.querySelector('[data-gallery-carousel]');
if (galleryCarousel) {
  const track = galleryCarousel.querySelector('[data-gallery-track]');
  const prevBtn = galleryCarousel.querySelector('[data-gallery-prev]');
  const nextBtn = galleryCarousel.querySelector('[data-gallery-next]');
  const statusEl = galleryCarousel.querySelector('[data-gallery-status]');
  const cards = Array.from(track.querySelectorAll('.art-card'));

  let currentIndex = 0;

  function getVisibleCount() {
    const raw = getComputedStyle(track).getPropertyValue('--visible-cards').trim();
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 3;
  }

  function getMaxIndex() {
    return Math.max(0, cards.length - getVisibleCount());
  }

  function updateSlider() {
    const maxIndex = getMaxIndex();
    if (currentIndex > maxIndex) {
      currentIndex = maxIndex;
    }

    const firstCard = cards[0];
    const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : 0;
    const gap = Number.parseFloat(getComputedStyle(track).gap) || 0;
    const offset = currentIndex * (cardWidth + gap);

    track.style.transform = `translateX(-${offset}px)`;
    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= maxIndex;

    if (statusEl) {
      const totalPages = maxIndex + 1;
      statusEl.textContent = `Slide ${currentIndex + 1} of ${totalPages}`;
    }
  }

  prevBtn.addEventListener('click', () => {
    currentIndex = Math.max(0, currentIndex - 1);
    updateSlider();
  });

  nextBtn.addEventListener('click', () => {
    currentIndex = Math.min(getMaxIndex(), currentIndex + 1);
    updateSlider();
  });

  window.addEventListener('resize', updateSlider);
  updateSlider();
}

// In-page preview modal for gallery items (never opens a new tab/window).
const artModal = document.querySelector('[data-art-modal]');
if (artModal) {
  const modalTitle = artModal.querySelector('[data-art-modal-title]');
  const modalImg = artModal.querySelector('[data-art-modal-img]');
  const modalCaption = artModal.querySelector('[data-art-modal-caption]');
  const closeTriggers = artModal.querySelectorAll('[data-art-modal-close]');
  const previewButtons = document.querySelectorAll('[data-preview-src]');
  let lastFocusedElement = null;

  function openPreview(button) {
    lastFocusedElement = button;
    const src = button.getAttribute('data-preview-src') || 'test.jpg';
    const title = button.getAttribute('data-preview-title') || 'Artwork Preview';
    const caption = button.getAttribute('data-preview-caption') || '';

    modalTitle.textContent = title;
    modalImg.src = src;
    modalImg.alt = title;
    modalCaption.textContent = caption;

    artModal.hidden = false;
    const closeBtn = artModal.querySelector('.art-modal-close');
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  function closePreview() {
    artModal.hidden = true;
    modalImg.src = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  previewButtons.forEach((button) => {
    button.addEventListener('click', () => openPreview(button));
  });

  closeTriggers.forEach((el) => {
    el.addEventListener('click', closePreview);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !artModal.hidden) {
      closePreview();
    }
  });
}