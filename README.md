# Vijay Sojitra | Resume and Consulting Site

Personal site for an Agentic AI Architect.

- Resume: https://vjsojitra.ixo8.com/
- AI consulting: https://vjsojitra.ixo8.com/consulting/

## Stack

- Static HTML, hand-written CSS and small vanilla JS files. No framework, no build step.
- Light, dark and system themes via [`theme-toggle-element`](https://github.com/georapbox/theme-toggle-element) (v4.0.2, jsDelivr).
- Scroll animation in two layers, both progressive enhancement:
  - CSS scroll-driven animations (`animation-timeline`) for header progress, card reveals, stacking cards and a horizontal video section.
  - [GSAP](https://gsap.com/) 3.12.5 with ScrollTrigger (cdnjs) for the hero, section titles, word-by-word statements, wipe reveals and chapter labels.
- The consulting contact form posts to a Google Apps Script web app that logs leads to a Google Sheet and sends an email notification. If the endpoint is unavailable, the form falls back to opening an email.
- Hosted on GitHub Pages from `main`, with the custom domain set by `CNAME`.

## Structure

```
/
├── index.html               resume page
├── consulting/index.html    consulting page
├── css/
│   ├── styles.css           shared tokens, layout, dark mode, CSS scroll effects
│   ├── consulting.css       consulting layout, contact form, testimonial row
│   └── motion.css           styles used only while GSAP motion is active
├── js/
│   ├── scripts.js           nav, video click-to-load, click-to-copy email, metric count-up
│   ├── consulting.js        contact form validation and submission
│   ├── motion.js            GSAP scroll choreography for both pages
│   └── testimonials.js      auto-advancing testimonial row
├── assets/img/              portrait, link-preview image, favicon
├── CNAME                    custom domain for GitHub Pages
└── .nojekyll                serve files as-is, no Jekyll processing
```

`docs/` holds private working notes and is not committed.

## Accessibility and fallbacks

- With reduced motion turned on, animations are off and the testimonial row starts paused.
- Without JavaScript, or if a CDN script fails to load, every page is a normal static layout.
- The testimonial row pauses on hover, keyboard focus and touch, and has a pause button.
- Videos load only when clicked, from youtube-nocookie.com.

## Local preview

From the repository root:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 (resume) or http://localhost:8000/consulting/

## Deploy

Push to `main`. GitHub Pages redeploys automatically.

```bash
git push origin main
```

## Notice

This repository publishes the source for a personal site. Personal content, resume material, project descriptions, testimonials, branding and images are not for reuse.
