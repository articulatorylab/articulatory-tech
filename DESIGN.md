# Articulatory design ("M3 · Grid", chosen 2026-12-06; research-blog layout 2026-12-12)

The tokens live in `src/styles/tokens.css`; components in `src/styles/site.css`. Use these for every new page.

- **Palette**: white page, ink `#131822`, one accent — royal blue `#3a63d8` (links on white `#2d50b4`; on the dark band `#8fa8f0`). Pale blue panel `#eef2fb`, hairlines `#e3e7ee`. No second hue, no gradients.
- **Type**: IBM Plex Sans (Latin) and IBM Plex Sans KR (Korean), IBM Plex Mono for labels and numbers. Hero 44–104 px, weight 700, tracking −0.045em, line-height 0.94, ending in a blue full stop. Section titles 28–40 px. Body 17 px at 1.6. Sentence case; no all-caps.
- **Layout**: content width 1160 px. List pages: an ink hairline on top, the page title, then rows. Project pages (e.g. Speech Prosody) keep the sections with a hairline on top and a 180 px left rail with a blue number and a grey label in mono; the rail moves above the content on phones.
- **Shapes**: pills for buttons and navigation (min height 44 px); 24 px radius for panels; the product is shown in a browser frame (14 px radius, soft shadow) on the pale blue panel.
- **Contact**: a small "Contact" link in the footer (and "Get in touch" on About). No contact band. No e-mail address is printed anywhere: contact links carry `data-contact` and open a short form (name, e-mail, message) in a dialog, posted to the Google Apps Script web app that also receives the feedback of Viva la Vowel.
- **A research blog first** (2026-12-12): the home page is one line ("Anything speech.") and then the list of everything — blog posts and research together, newest first. No hero, no services on the home page; what I offer is on `/about/`.
- **Rows**: thumbnail (16:10, 200 px; 112 px on phones; grey box if none), linked title, a mono line (date · Post/Demo/Paper · venue), a one-line summary, tags. No other decoration.
- **Tags**: `#tag` links in mono blue under each row and on post pages; `/tags/` lists them with counts, `/tags/<tag>/` lists the entries.
- **Voice**: a researcher writing as "I", no personal name. Tagline: Anything speech.
- **Phone (≤ 720 px)**: navigation scrolls sideways under the wordmark, buttons go full width, the rail becomes one line.
- **Collections**: blog posts in `src/content/blog/`, research (papers, talks, demos, posters) in `src/content/research/`; both take `tags` and `image` (thumbnail, `/images/thumbs/<slug>.jpg`, about 480 px wide). Index pages `/blog/`, `/research/`, `/apps/`, `/tags/`.
- **Menu**: Blog · Research · Apps · About. `/admin` (list, write, edit, delete, images; `/write` redirects there) is not linked and not indexed.
- **Mark**: "A." — a heavy A with the blue full stop of the wordmark at its lower right (`public/favicon.svg`; white A and lighter dot in dark mode). Files: `favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`.
