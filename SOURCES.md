# External resources and component provenance

All three requested sites were opened and reviewed during the rebuild on 16 October 2026. Only publicly available/open-source code was used; no paid component source or gated material was copied.

## 21st.dev / Tailark

Reviewed:
- https://21st.dev/
- https://21st.dev/@meschacirung/components/hero-section-5
- https://tailark.com/hero-section (the component's linked upstream)

Integrated source: **AnimatedGroup** from Tailark's Motion Primitives registry, used for the staggered hero introduction.

- Repository: https://github.com/tailark/blocks
- Revision reviewed: `8139698115c1341bfd2e3e286c04bb4d8146f472`
- Upstream path: `registry/core/ui/motion-primitives/animated-group.tsx`
- Local file: `frontend/src/components/AnimatedGroup.tsx`
- Changes: formatting; memoized Motion component factories to avoid replaying the intro on unrelated parent-state updates. The app selects a fade preset for reduced motion.
- MIT notice: `licenses/Tailark.txt` (Copyright 2025 Irung).

The surrounding hero, navigation, timeline, cards, dialogs and admin composition are custom application code, not represented as unchanged 21st.dev templates.

## ThreeUI

Reviewed:
- https://threeui.com/ (redirects to the current component browse catalogue)
- https://threeui.com/backgrounds/spark-badge/badge
- https://github.com/MengTo/threeui

Integrated source: **Emerald Horizon** renderer and its Lumina shader from the public MIT-licensed community repository. It provides the deliberately subtle animated light behind the Scripture card. Spark Badge was reviewed but not used because its credential-badge composition was not appropriate for this church interface.

- Revision reviewed: `68802d5428071ada5c20db8094b1649e6bb770ed`
- Upstream files: `src/shaders/emerald-horizon/EmeraldHorizonBackground.tsx`, `emeraldHorizonShaders.ts`
- Local files: `frontend/src/components/GraceField.tsx`, `emeraldHorizonShaders.ts`
- The original shader is retained. The React renderer is adapted to modern Three.js, a low-power context, reduced DPR, graceful WebGL failure, offscreen/hidden-tab pausing, visibility-change resumption, disposal, and a reduced-motion fallback.
- MIT notice: `licenses/ThreeUI.txt` (Copyright 2026 Meng To).
- Three.js dependency notice: `licenses/Three-js.txt`.

## Motion.dev

Reviewed:
- https://motion.dev/
- https://motion.dev/docs/react

Integrated the real `motion` npm package through `motion/react`: intro staggering, layout transitions between views, small entry transitions, search reveal, dialog entrance, toast feedback and reduced-motion preferences. No Motion+ premium components were used.

- Notice: `licenses/Motion.txt`.

## Typography, icons and image

- **DM Sans / DM Serif Display**, downloaded from Google Fonts and hosted locally in `static/fonts/`. Their SIL Open Font License notices are in `licenses/DM-Sans-OFL.txt` and `licenses/DM-Serif-Display-OFL.txt`.
- **Lucide React** icons: https://lucide.dev/ — `licenses/Lucide.txt`.
- **React**: https://react.dev/ — `licenses/React.txt`.
- **Unsplash illustrative worship image**, downloaded to `static/images/worship-2.jpg`:
  https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=2000&q=85
  Usage policy: https://unsplash.com/license
  The photo is edited by CSS desaturation/sepia and a green overlay. It is not claimed to depict Alheri's own congregation. Replace it with an approved church photo for production if desired. No image-search watermarked stock previews are used.

All runtime fonts, imagery, scripts and styles are served locally. The app does not require a third-party CDN, tracking script or external font connection to render.


## Multipage update — 17 October 2026

- Added **React Router** for independent page routes and client-side navigation. MIT licence retained in `licenses/React-Router.txt`. The notification scheduler is mounted above route content and does not reset on page changes.
- Added custom Motion page transitions, animated navigation highlights, scroll reveals and accordions. No additional paid components were used.
- Additional illustrative Unsplash worship photograph, hosted locally as `static/images/gathering.jpg`:
  https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1400&q=85
  It is used on About and Community and is not claimed to show Alheri's own congregation.
