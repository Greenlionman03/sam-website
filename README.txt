DELIVERABLE 2 — INTERACTIVE WEBSITE PROTOTYPE

PROJECT STYLE
The original visual style has been retained: the same system font stack, lavender/purple palette, warning-symbol branding, terminal-inspired labels, panels, and overall page layout.

FILES
- index.html: Home/about page
- gallery.html: Art gallery and character entries
- commissions.html: Commission information table and inquiry form
- style.css: External CSS shared by all three pages
- script.js: Persistent site-wide theme toggle and client-side form validation

FUNCTIONALITY
- The navigation links connect all three pages.
- The shared theme button switches between the light lavender theme and dark theme.
- The selected theme is saved in browser local storage. When a visitor opens another page in this same site, that page reads the saved setting and uses the same theme. Clicking the button again switches the entire site back to the light theme.
- The commission form checks required fields, email format, minimum text lengths, and the confirmation checkbox. It displays a live validation/confirmation message.
- The form is a front-end prototype only. It does not send email or store submissions on a server.

HOW TO TEST LOCALLY
Recommended: run the folder through a local web server so all pages share the same browser origin and local storage.
1. Extract this folder.
2. Open a terminal in the extracted deliverable2_prototype folder.
3. Run: python3 -m http.server 8000
4. In your browser, visit: http://localhost:8000/
5. Click “Switch to dark theme” on Home, then navigate to Art Gallery and Commissions. The dark theme should remain active.
6. Click “Switch to light theme” on any page. Navigate to the other pages and confirm the light theme remains active.
7. On commissions.html, test empty fields, an invalid email, too-short details, and a valid sample inquiry.
8. Stop the local server with Ctrl+C in the terminal.

BEFORE PUBLISHING
- Replace artwork placeholders with your own image files and accurate descriptive alt text.
- Replace the general commission rows with your actual commission types, prices, terms, and availability. These were not provided in the earlier project sources, so no prices have been invented.
- Add your actual social/profile links.
- Publish all five website files together so relative links and the shared theme preference work correctly.
- Run WAVE, Lighthouse Accessibility, or axe DevTools on the Form page (commissions.html) and Table page (the table is also on commissions.html). Save screenshots of the actual results; no audit has been run or fabricated here.
- Complete the required 1–2 page PDF accessibility audit report using the real tool results, screenshots, findings, and remediation notes.

ACCESSIBILITY FEATURES INCLUDED
- Semantic header, navigation, main, section, article, figure, and footer landmarks/elements
- Skip link to main content
- Heading hierarchy and current-page navigation indication
- Semantic data table with caption and scoped row/column headers
- Explicit form labels, required fields, and browser validation
- Live status message for form feedback
- Visible keyboard focus styles
- Responsive layout and reduced-motion preference support
- Theme button exposes its state through aria-pressed

ACCESSIBILITY TESTING STILL REQUIRED
Automated scans and manual keyboard testing are still required. Do not claim WCAG conformance until the pages have been tested and any reported issues have been reviewed and corrected.
