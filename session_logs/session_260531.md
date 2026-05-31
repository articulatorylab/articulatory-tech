# Session Log: 2026-05-31

## What was done

### Speech Prosody 2026 Show & Tell page
- Created new route `src/pages/2026-speech-prosody.astro` at `/2026-speech-prosody`
  - Reuses global `BaseLayout`, `Header`, and `Footer` for visual consistency
  - Demo intro section: eyebrow label "Speech Prosody 2026 · Show & Tell", H1 with
    full UMOS title, location line ("2026 · Philadelphia, PA, USA · University of
    Pennsylvania"), and a 3-sentence blurb describing the system
  - System preview section: white rounded card containing `demo.png` screenshot of
    the UMOS Viewer with a caption (ultrasound + video + 3D markers + waveform)
  - Authors section: two cards (1-col mobile, 2-col `sm:`)
    - Jaekoo Kang — JK initials avatar (brand-blue), "Founder, Articulatory.Tech",
      bio grounded in jaekookang.me, links to homepage and articulatory.tech
    - Boram Kim — BK initials avatar (brand-green), "Director, BLABS · CUNY Lehman
      College", bio grounded in boramblabs.com, link to lab
  - Footer link to speechprosody2026.org

### Assets
- Added `instruct/instruct_speech_prosody_260529.md` (page spec/instruction)
- Added `instruct/demo.png` (UMOS Viewer screenshot, source asset)
- Copied to `public/images/demo.png` so it ships with the static build

### QR code
- Generated `asset/qr_2026-speech-prosody.png` (820×820, navy `#1B2A4A` on white)
  and `asset/qr_2026-speech-prosody.svg` (vector) pointing to
  `https://articulatory.tech/2026-speech-prosody`
- Error correction level H (~30% damage tolerance, supports future logo overlay)
- 41×41 modules
- Kept in `asset/` (source/print assets) rather than `public/` since the QR is a
  printed artifact, not a web asset

### Content sourcing
- Conference info pulled from `speechprosody2026.org` (host: U. Penn, Philadelphia;
  specific dates TBD on site, used "2026" placeholder)
- Jaekoo's bio drafted from `jaekookang.me`
- Boram's affiliation and bio drafted from `boramblabs.com` (BLABS at CUNY Lehman)

### Verification
- `npm run build` succeeds; emits `dist/2026-speech-prosody/index.html` and
  `dist/images/demo.png`
- Pushed `6c8c3fd` to `origin/main` to trigger Pages deploy

## TODOs
- [ ] Fill in specific Speech Prosody 2026 dates once announced on conference site
- [ ] Test QR scan end-to-end after deploy job completes
- [ ] Optional: variant QR with center logo overlay
- [ ] Optional: real author photos (swap initials `<div>` for `<img>` in the
      author cards)
