# Arkaprava Sain — Academic Portfolio Website

A lightweight, minimalist academic homepage built with **HTML5**, **CSS3**, and **vanilla JavaScript**. Designed for fast loading, accessibility, and direct deployment on **GitHub Pages** with zero build steps or external dependencies.

## Project Structure

```text
academic-website/
├── index.html          # Main academic homepage (About, Research & Experience, Publications, Teaching, Service, Latest News)
├── projects.html       # Detailed projects page with GitHub links and clickable photo/video previews
├── posters.html        # Posters & Presentations page with clickable poster and video previews
├── diary.html          # Arka's Diary (conference trips, travel/poster photos, and vlogs)
├── css/
│   └── style.css       # Responsive layout, right-side news rail, media lightbox, and light/dark theme variables
├── js/
│   └── script.js       # Search (site-wide + inline publications), theme toggle, mobile menu, and media modal
├── assets/
│   ├── profile.jpg     # Profile photograph
│   └── cv.pdf          # Downloadable Curriculum Vitae (PDF)
└── README.md           # Maintenance and deployment instructions
```

## Previewing Locally

You can open `index.html` directly in any modern browser, or serve the folder locally with a static HTTP server:

```bash
# Using Python 3
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Updating Content

### 1. Replacing the Profile Photograph
Replace `assets/profile.jpg` with your new photograph (keeping the same filename `profile.jpg`, or update the `src` attribute on `<img class="profile-photo">` in `index.html`). Square or near-square portraits work best; the CSS uses `object-fit: cover` to keep proportions clean.

### 2. Updating Social and Academic Links
Open `index.html` and locate the comment block:
```html
<!-- SOCIAL & ACADEMIC PROFILE LINKS -->
```
Replace the `PLACEHOLDER` URLs for **Google Scholar**, **LinkedIn**, and **GitHub** with your actual profile URLs.

### 3. Replacing the CV PDF
Replace `assets/cv.pdf` with your updated CV file. Keep the filename `cv.pdf` so the **Download CV (PDF)** button in the sidebar continues to work without changing HTML.

### 4. Adding New Publications
In `index.html`, find `<section id="publications">` and add a new `<li class="pub-item" id="pub-...">` entry inside the appropriate `<ol class="pub-list">` (Peer-Reviewed or Manuscripts in Preparation):

```html
<li class="pub-item" id="pub-example-2027">
  <div class="pub-title">Paper Title</div>
  <div class="pub-authors"><strong>Arkaprava Sain</strong>, Co-Author.</div>
  <div class="pub-venue">Conference or Journal Name, 2027.</div>
  <div class="pub-links">
    <a href="https://example.com/paper.pdf" target="_blank" rel="noopener noreferrer">PDF</a>
    <a href="https://doi.org/..." target="_blank" rel="noopener noreferrer">DOI</a>
  </div>
</li>
```
The client-side search automatically indexes new `.pub-item` entries.

### 5. Adding New Projects
In `index.html`, find `<section id="projects">` and add a new `<article class="entry" id="proj-...">` block inside `<div class="entry-list">`:

```html
<article class="entry" id="proj-new">
  <h3 class="entry-title">Project Title</h3>
  <ul class="entry-bullets">
    <li>Key technical detail or outcome.</li>
  </ul>
</article>
```

## Deploying to GitHub Pages

No build step or CI workflow is required:

1. Push the contents of `academic-website/` (so `index.html` is at the root of your repository or `docs/` folder) to GitHub.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **Deploy from a branch**.
4. Choose your branch (e.g., `main`) and folder (`/ (root)` or `/docs`), then click **Save**.
5. Your site will be published at `https://<your-username>.github.io/` (for `<your-username>.github.io` repos) or `https://<your-username>.github.io/<repo-name>/`.
