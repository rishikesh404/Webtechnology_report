# Project 2: Online Registration Form

Online student course registration form built with HTML5, CSS3, jQuery 3.7.1 (AJAX), and PHP for the VTU Web Technology Lab (BCSL504) assignment.

## Files
- `index.html` — Registration form and formatted confirmation card
- `css/style.css` — Form, error state, summary card, and print styles
- `js/app.js` — Client-side validation, AJAX submission, and safe DOM rendering
- `api/submit.php` — Server-side validation and JSON response endpoint
- `vercel.json` — Vercel PHP runtime configuration (`vercel-php@0.9.0`)
- `package.json` — Project metadata

## Run Locally
```bash
php -S localhost:8001
```
Open `http://localhost:8001` in your browser. Opening `index.html` directly or using Python's HTTP server will **not** execute `api/submit.php`.

## Deploy (Vercel)
1. Push the `form` folder to a GitHub repository.
2. In Vercel, click **Add New > Project** and import the repository.
3. Set **Framework Preset** to `Other`, leave Build Command empty, and click **Deploy**.
