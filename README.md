# Aahana — Portfolio

A responsive, pink / pearl / champagne-gold portfolio built with plain HTML, CSS and JavaScript.

## Run locally
1. Open this folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

## Deploy to the existing Cloudflare Pages project
From this folder, run:

```bash
npx wrangler pages deploy . --project-name=demo --commit-dirty=true
```

## Personalize before publishing
Search `index.html` for these placeholders and replace them:
- `YOUR_EMAIL@example.com` — add your preferred public contact email.
- `https://www.linkedin.com/` — replace with your LinkedIn profile URL.
- `https://github.com/` — replace with your GitHub profile URL.
- Aerocadastra project description — replace the starter sentence with the actual project summary.
- Add a real resume PDF inside `assets/resume/` and add a resume link to the header or contact section if desired.

## Project notes
- All decorative project visuals are made with CSS, so no image downloads are required.
- Google Fonts are loaded online; fallback fonts are included.
- The layout includes responsive navigation, scroll progress, reveal-on-scroll effects, a desktop cursor glow and a back-to-top button.
- `prefers-reduced-motion` is respected.
