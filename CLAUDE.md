# CLAUDE.md — articulatory.tech

Astro static site, deployed to GitHub Pages on push to `main` (`.github/workflows/deploy.yml`).

## How to work here (set by the owner, 2026-12-12)
- **Test-driven.** Write or change the test first, see it fail, then the code. Logic lives in `src/lib/` as plain functions so it can be tested.
- **Regression tests.** Every bug fixed and every feature added gets a test that would catch it coming back. `npm test` runs all of them: type check, unit tests (`tests/unit/`, project `unit`), and checks on the built site (`tests/regression/`) plus `/admin` in headless Chromium with GitHub faked (`tests/browser/`), project `site`, which builds into a temp folder first. Quick loop: `npx vitest run --project unit`.
- CI runs `npm test` before deploying; a failing test stops the deploy.
- Keep wording brief and clear, on the site and in replies.
- No personal name or e-mail address on the site. The site speaks as "I".

## Where things are
- Posts: `src/content/blog/*.md`, research: `src/content/research/*.md` (front matter in `src/content.config.ts`).
- Design rules: `DESIGN.md`. To-do list: `TODO.md`.
