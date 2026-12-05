# TODO

## Site (redesigned 2026-12-06, design "M3 · Grid": see DESIGN.md)
- [x] New home page, blog (Markdown in `src/content/blog/`), Speech Prosody page in the new design
- [x] Viva la Vowel at `/apps/viva-la-vowel/` (built in the app's own repository, copied into `public/apps/`)
- [x] No personal name or e-mail address printed on the home page; contact links open the mail app
- [ ] Check the pages on a real phone and with the IBM Plex fonts loaded
- [ ] Favicon in the new style (the current one is the old mark)
- [ ] Decide whether the Authors section stays on the Speech Prosody page
- [ ] Contact form instead of the mail app, if wanted
- [ ] Blog: comments, RSS feed

## Writing a post
Create `src/content/blog/<slug>.md` with front matter `title`, `date`, `lang` (en | ko), `summary`, optional `draft: true`; push to publish.

## Domain
- [x] CNAME, DNS records, HTTPS
- [ ] Verify `www.articulatory.tech` resolves
