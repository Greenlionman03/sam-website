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
