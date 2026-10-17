# Alheri Baptist Church — Multipage website

A multipage church website: React + TypeScript + React Router + Motion on the frontend, with a Flask/Excel backend. Each navigation destination has its own URL and page content; the homepage no longer contains the full programme, community or visitor sections.

## Pages

| Destination | URL | Content |
|---|---|---|
| Home | `/` | Welcome, compact service summary and links to the other pages |
| Programme | `/programme` | Full service timeline, search, saved moments, downloads and reminders |
| About | `/about` | Church introduction and values |
| Community | `/community` | Expandable ways to connect, grow and serve |
| Plan your visit | `/visit` | Service time, visitor steps, FAQ and a local visit checklist |
| Staff / Admin | `/admin/upload` | Secure programme workbook upload |

Flask serves direct links and browser reloads for every listed page. React Router handles normal navigation without restarting the app or its reminder scheduler. Browser back/forward is supported, and the old `/#programme` and `/#community` links redirect to the new pages. The active navigation item animates between destinations.

## What changed

- Responsive shared navigation, animated page transitions, scroll-triggered reveals, hover effects, animated FAQs and community cards, gently moving hero imagery, and reduced-motion fallbacks.
- Timeline and grid views, title/description search, upcoming and saved filters, persistent bookmarks, multi-date selection and native accessible event dialogs.
- Real Excel-powered programme data; the page refreshes every 30 seconds.
- Event details and optional **More details** are preserved (the old column-normalisation bug is fixed).
- Timezone-aware dates in **Africa/Lagos / WAT**; live service state, local calendar (.ics) downloads and browser reminders.
- Redesigned PDF export with wrapping text and selected-date filtering.
- Rebuilt `/admin/upload` workspace with drag/drop, workbook template download, progress/errors, CSRF protection, rate limiting and atomic validation-before-replace uploads.
- Actual open-source component code from the resources requested: Tailark's AnimatedGroup discovered through 21st.dev, ThreeUI's Emerald Horizon shader/renderer adaptation, and Motion's React library. See **SOURCES.md** and **licenses/**.

## Run the included build

Requires Python 3.10+ (tested with 3.13). The built frontend is included in `static/ui/`, so Node is not needed just to run the app.

```bash
python -m venv .venv
# macOS/Linux:
source .venv/bin/activate
# Windows PowerShell instead: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
# Edit .env and set ADMIN_PASSWORD and a long random FLASK_SECRET.
python app.py
```

Open `http://localhost:5000`. The admin workspace is at `/admin/upload`.

**Security:** the original public repository contained a committed `.env`. This rebuild removes it from the Git index and ignores local secrets. That does not erase the old Git history or rotate the exposed values. Replace both the admin password and Flask secret before deploying, and revoke any other reused secrets. The downloadable archive excludes `.env` and `.git` entirely. Uploads are disabled when `ADMIN_PASSWORD` is not configured.

## Frontend development

Requires Node 20.19+.

```bash
npm ci
# Start Flask in one terminal with python app.py, then:
npm run dev
```

Vite binds to `0.0.0.0:5173` and proxies API, downloads and local assets to Flask on port 5000. Browser requests use relative paths, including in hosted previews.

```bash
npm run typecheck
npm run build
```

Vite writes the production assets into `static/ui/`; Flask serves them at all six page routes listed above. Source edits require another build when using Flask alone. Local asset URLs are served by Flask; Vite may report that absolute `/static/...` URLs will resolve at runtime.

## The workbook

The redesign ships with an **explicitly labelled sample programme** for 18 October 2026, not a verified church schedule. Its titles, times and descriptions are demonstration content.

Your untouched original workbook is backed up at `data/original-program.xlsx`. Restore it with:

```bash
cp data/original-program.xlsx data/program.xlsx
```

Or upload your real service from the admin workspace. A successful upload replaces only `data/program.xlsx` after validation. The sample indicator is determined by the demonstration workbook's metadata; a normal new workbook will not show it.

Expected columns (case-insensitive):

| Column | Format |
|---|---|
| Date | `YYYY-MM-DD` or an Excel date |
| Time | `HH:MM` or an Excel time; interpreted in WAT |
| Event | Required title |
| Details | Short description |
| More details | Optional longer text |

Only `.xlsx` is supported (the original `.xls` upload option was incompatible with its openpyxl reader). File size limit: 5 MB. Row limit: 5,000. Blank rows and untitled spacer rows are skipped; invalid dates/times and missing required columns reject the upload without changing the existing programme. Contents are rendered as text, never raw HTML.

## Behaviour and limitations

- Saved moments are local to the current browser, not an account or a server database.
- Notifications need browser permission and a secure context. Open the **bell icon** in the shared navigation, enable **Service notifications**, optionally enable **A gentle sound**, and use **Test notification ping**. Preferences are remembered on this browser. The scheduler runs across every page, checks every 10 seconds, and notifies once per event within five minutes of its start. Delivered event IDs are remembered for the current tab session to avoid duplicates after navigation/reload.
- The optional two-note sound uses Web Audio, activated by a user click. After a full reload, tap **Test notification ping** to reactivate audio; browsers may block autoplay or suspend audio in the background. Native system sound follows OS/browser settings. A successful test in code is not a guarantee that a device’s volume is audible.
- Keep the app open. These are browser reminders, not service-worker/background push or SMS. Background tab throttling can delay delivery. Denied or unsupported permissions show guidance instead of a false success message.
- Calendar end times are estimates when an explicit end time is unavailable. The workbook contains start times only.
- The hero photo is illustrative Unsplash photography, not a verified image of Alheri's congregation.
- Visitor and community content is editable introductory copy. No address, contact details, pastoral identity, donation processing or membership backend has been invented.
- The shader pauses offscreen/in hidden tabs, has a static fallback if WebGL is unavailable, and is disabled for reduced-motion preferences.
- Legacy image/icon assets and the old unreferenced CSS/JS/upload template remain in the repo for reference. The current UI uses `frontend/src/` and `templates/index.html`.

## Tests

```bash
python -m unittest discover -s tests -v
npm run typecheck
npm run build
# With Flask running locally and the bundled sample workbook in place:
npx playwright install --with-deps chromium
npm run test:ui
```

The browser test expects the eight bundled sample events. It covers event details, bookmarks and persistence, search/empty states, list/grid, PDF and ICS downloads, separate route navigation, direct URLs, browser history, visit FAQs and checklist persistence, mobile navigation, responsive overflow, admin validation/wrong-password feedback, reduced motion, and axe WCAG 2 A/AA checks of all six pages plus the notification dialog. A browser API mock also verifies reminder scheduling across page changes, deduplication after reload, preference persistence and the ping controls; it does not certify physical OS notification delivery. Screenshots and reports go to `test-results/` (ignored). This is an automated audit, not a full manual accessibility certification.

Backend tests use a temporary workbook and test credentials; they never replace your real programme. Coverage includes route/data responses, WAT timestamps, PDF/template export, CSRF, password rejection, invalid uploads, atomic replacement, sorting, text content safety and rate limiting.

## Deploying

Use HTTPS, a production WSGI server and fresh secrets. For example on Linux:

```bash
pip install gunicorn
# Set ADMIN_PASSWORD, FLASK_SECRET, COOKIE_SECURE=1 in your deployment environment.
gunicorn --bind 0.0.0.0:5000 --workers 1 --threads 4 app:app
```

Persist and back up `data/program.xlsx`. For multiple workers/instances, configure shared Redis rate-limit storage (`RATELIMIT_STORAGE_URI`) and shared persistent workbook storage; the default rate limiter is process-local memory. Add deployment-specific reverse-proxy limits and backups. No GitHub push or production deployment was performed as part of this rebuild.
