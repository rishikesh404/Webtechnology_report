# Project 1: Resume and Bio-data Website

Multi-page static website built with HTML5, CSS3, and jQuery 3.7.1 for the VTU Web Technology Lab (BCSL504) assignment.

## Files
- `index.html` — Home page
- `resume.html` — Resume page (education, skills, filterable projects, print/PDF support)
- `biodata.html` — Personal bio-data page
- `css/style.css` — Shared stylesheet with responsive and print rules
- `js/main.js` — Mobile menu toggle and dynamic footer year
- `js/resume.js` — Project category filter and print handler
- `images/avatar.svg`, `images/favicon.svg` — Placeholder portrait and favicon

## Run Locally
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000` in your browser. (Keep an internet connection active so jQuery loads from `code.jquery.com`.)

## Deploy (Vercel)
1. Push the `resume` folder to a GitHub repository.
2. In Vercel, click **Add New > Project** and import the repository.
3. Set **Framework Preset** to `Other`, leave Build Command empty, and click **Deploy**.
