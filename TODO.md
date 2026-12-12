# TODO

## Research-blog layout (2026-12-12)
- [x] Home: one line, then posts and research as one list with thumbnails and tags. Services moved to /about. Contact band removed (footer link stays)
- [x] Tags: `/tags/`, `/tags/<tag>/`
- [x] Writing page `/write`: GitHub token, Save draft (no deploy) / Publish, Write / Preview tabs, unsaved text kept in the browser
- [x] `/admin` replaces `/write`: posts and research in one list (draft / published), edit, delete, image upload (shrunk to 1600 px JPEG; thumbnails 480 px), research fields
- [ ] Move hosting to Cloudflare Pages and make the repository private (GitHub Pages cannot serve a private repo on the free plan)
- [ ] Deleting an entry leaves its images in `public/images/`
- [x] Tests: `npm test` (types, units, built site, writing page in Chromium); CI runs it before deploying
- [x] GitHub token for `/admin` (expires 2027-12-13, in the calendar)
- [ ] Drafts are committed to this public repo, so they can be read on GitHub before they are published. If that matters: keep drafts in a private repo
- [ ] Decide whether the Authors section (with names) stays on the Speech Prosody page

## Site (redesigned 2026-12-06, design "M3 · Grid": see DESIGN.md)
- [x] New home page, blog (Markdown in `src/content/blog/`), Speech Prosody page in the new design
- [x] Viva la Vowel at `/apps/viva-la-vowel/` (built in the app's own repository, copied into `public/apps/`)
- [x] No personal name or e-mail address printed on the home page; contact links open the mail app
- [ ] Check the pages on a real phone and with the IBM Plex fonts loaded
- [x] Favicon in the new style
- [x] Contact form instead of the mail app
- [ ] Blog: comments, RSS feed

## Adding research (a paper, talk, demo or poster)
Create `src/content/research/<slug>.md` with front matter `title`, `date`, `kind` (paper | talk | demo | poster | project), `venue`, `summary`, `tags`, `image` (thumbnail), and optionally `paper` and `pdf` (links) and `url`. With `url` the row links there (a page of its own, like `/2026-speech-prosody`); without it the Markdown body becomes the page at `/research/<slug>/`. The lists (home, `/research/`, tag pages) update by themselves.

## Writing a post
At `articulatory.tech/admin` (Save draft, then Publish), or by hand: `src/content/blog/<slug>.md` with front matter `title`, `date`, `lang` (en | ko), `tags`, `summary`, `image`, optional `draft: true`; push to publish.

## Domain
- [x] CNAME, DNS records, HTTPS
- [ ] Verify `www.articulatory.tech` resolves
