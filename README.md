# Vijay Sojitra | Resume Site

Personal resume site for an Agentic AI Architect. Live: https://vjsojitra.ixo8.com/

## Stack

- Static HTML, hand-written CSS (no framework), and a small vanilla JS file for the mobile nav and click-to-load YouTube walkthroughs.
- No build step. Hosted on GitHub Pages from `main`, with the custom domain set by `CNAME`.

## Structure

```
/
├── index.html          page markup and content
├── css/styles.css      stylesheet (design tokens, layout, motion)
├── js/scripts.js       mobile nav and video click-to-load
├── assets/img/         portrait, link-preview image, favicon
├── CNAME               custom domain for GitHub Pages
└── .nojekyll           serve files as-is, no Jekyll processing
```

## Local preview

From the repository root:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

## Deploy

Merge changes into `main` and push. GitHub Pages redeploys automatically.

```bash
git merge --no-ff your-feature-branch
git push origin main
```

## Notice

This repository publishes the source for a personal resume site. Personal content, resume material, project descriptions, branding, and images are not for reuse.
