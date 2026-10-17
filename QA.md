# Verification — 16 October 2026

## Passed

- Production Vite build.
- TypeScript `tsc --noEmit`.
- Ten Python unittest cases against temporary workbooks (public routes, WAT data, more-details preservation, PDF and template exports, password/CSRF checks, bad-upload preservation, successful replacement, schema/time validation, sorting/blank rows, safe text output, rate limiting, disabled uploads without a configured password).
- Chromium browser interactions: event details and Escape dismissal, bookmark persistence after reload, search and empty state, grid/list switching, ICS/PDF downloads, visitor dialog, mobile menu, invalid workbook extension and incorrect-password feedback.
- No uncaught browser JavaScript errors during the UI test.
- Reduced-motion preference: no animated WebGL canvas is mounted.
- Horizontal overflow checks at 360, 390, 768, 1024 and 1440 CSS pixels.
- axe automated WCAG 2 A/AA audit: zero detected violations on the settled public page, first-visit dialog and admin page.
- Original programme backup verified byte-for-byte against the repository's original `HEAD:data/program.xlsx`.
- npm dependency audit at installation: zero reported vulnerabilities.

## Visual review

Desktop and mobile full-page screenshots were inspected. Adjustments included supporting-text contrast, mobile heading scale, timeline alignment, visible save controls and responsive sizing. The admin screen was also captured and reviewed.

## Limits of verification

This is not a full manual accessibility audit, cross-browser compatibility certification or production penetration test. Native OS delivery of notifications was not end-to-end tested; it depends on browser support, permissions and whether the page remains open. Tests ran in Chromium, not Safari/Firefox. Valid uploads were tested against isolated temporary workbooks; the live preview's demonstration workbook was not replaced by tests. No deployment or GitHub push was performed.

Run the checks again using the commands in README.md. Browser test screenshots and `accessibility.json` are written into the ignored `test-results/` directory.


## Multipage update — 17 October 2026

- All six page routes respond to direct HTTP requests and reload correctly. Home, About, Community and Visit do not render the programme timeline.
- Browser navigation and back/forward preserve the mounted app. Active navigation, mobile menu closing, keyboard dialog dismissal, visit FAQ and local checklist persistence are tested.
- Browser automation exercises a controlled Notification API mock and an accelerated clock: a scheduled reminder is delivered after navigating from Home to About, not repeated when moving to Community, and not repeated on reload. Reminder and sound preferences persist. Web Audio unlock/test controls are exercised, but audible output on a user's physical device is not certified.
- All existing event, saved-state, search, calendar/PDF download and admin validation workflows remain covered.
- Automated axe WCAG 2 A/AA checks report zero violations on all six settled pages and the notification dialog. Responsive overflow checks pass at 360, 390, 768, 1024 and 1440 CSS pixels.
- Motion respects reduced-motion preferences; the shader is not mounted when reduced motion is requested.
- Desktop screenshots of the new Home, About and Community pages were visually inspected. No live church data was replaced for this update.
