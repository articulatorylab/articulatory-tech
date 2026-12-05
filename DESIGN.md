# Articulatory design ("M3 · Grid", chosen 2026-12-06)

The tokens live in `src/styles/tokens.css`; components in `src/styles/site.css`. Use these for every new page.

- **Palette**: white page, ink `#131822`, one accent — royal blue `#3a63d8` (links on white `#2d50b4`; on the dark band `#8fa8f0`). Pale blue panel `#eef2fb`, hairlines `#e3e7ee`. No second hue, no gradients.
- **Type**: IBM Plex Sans (Latin) and IBM Plex Sans KR (Korean), IBM Plex Mono for labels and numbers. Hero 44–104 px, weight 700, tracking −0.045em, line-height 0.94, ending in a blue full stop. Section titles 28–40 px. Body 17 px at 1.6. Sentence case; no all-caps.
- **Layout**: content width 1160 px; each section has a hairline on top and a 180 px left rail with a blue number and a grey label in mono; the rail moves above the content on phones.
- **Shapes**: pills for buttons and navigation (min height 44 px); 24 px radius for panels; the product is shown in a browser frame (14 px radius, soft shadow) on the pale blue panel.
- **Closing band**: ink background, a very large "Contact us →" with a blue arrow. No e-mail address is printed anywhere: contact links carry `data-contact` and open a short form (name, e-mail, message) in a dialog, posted to the Google Apps Script web app that also receives the feedback of Viva la Vowel.
- **Blog**: only the list at the bottom of the home page and the `/blog/` pages look like a blog: date in mono, title, language tag.
- **Voice**: "Articulatory" as a studio, no personal name. Tagline: Making speech visible.
- **Phone (≤ 720 px)**: navigation scrolls sideways under the wordmark, buttons go full width, the rail becomes one line.
- **Collections**: blog posts in `src/content/blog/`, research (papers, talks, demos, posters) in `src/content/research/`; both are lists of rows — date or year in mono, title, arrow — with index pages `/blog/` and `/research/`. The home page shows the latest three of each.
- **Contact on every page**: the layout puts the ink band with "Contact us →" above the footer of every page; a page can change the small line above it (`contactPrompt`).
- **Mark**: "A." — a heavy A with the blue full stop of the wordmark at its lower right (`public/favicon.svg`; white A and lighter dot in dark mode). Files: `favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`.
