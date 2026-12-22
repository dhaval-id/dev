# Dhaval Prajapati — Creative Developer Portfolio

A static, animation-driven personal developer portfolio for **Dhaval Prajapati** (Web Developer, 7+ Years of Experience). Built strictly with **HTML5, CSS3, Bootstrap 5, Vanilla JavaScript, GSAP + ScrollTrigger, Lenis Smooth Scroll, and Three.js** — with zero backend dependencies, zero build tools, and full compatibility with **GitHub Pages** and local file viewing.

---

## Project Structure

```text
/
├── index.html
├── robots.txt
├── sitemap.xml
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── main.js
    ├── icons/
    │   └── favicon.svg
    └── images/
        ├── og-cover.svg
        ├── project-01.svg
        ├── project-02.svg
        ├── project-03.svg
        ├── project-04.svg
        ├── project-05.svg
        └── project-06.svg
```

---

## Implemented Features

- **Cinematic Preloader**: SVG stroke line drawing, `DHAVAL` lettermark reveal, 0–100% progress counter, and fail-safe exit transition.
- **Immersive Hero Section**: Character-by-character GSAP headline reveal, Three.js abstract polyhedron, torus & particle constellation, interactive code snippet switcher (`monitor.js`, `headless.jsx`, `desktop.php`, `hubdb.php`), animated aurora backdrop, magnetic CTAs, and scroll indicator.
- **About Section**: Scroll-triggered narrative, interactive engineering approach switcher (`Architecture`, `Integration`, `Verification`), orbital system visual, parallax card, and animated factual counters.
- **Interactive Skills Matrix**: Filterable across Frontend, Backend & APIs, CMS & Headless, Ecommerce, and Desktop & Automation (24 technologies including React, Headless WordPress, and PHP + Chromium Desktop) with cursor-tracking glow borders, 3D tilt, and animated SVG icons.
- **Featured Projects**: Vertical editorial showcase with alternating layouts, 3D perspective reveals, clip-path image masks, abstract architectural visuals, and an interactive **Inspect Architecture** modal across 6 project categories.
- **Experience Timeline**: Scroll-driven SVG spine progress line covering 7+ years across Custom Web Development, CMS Development, Frontend, Backend, API Integrations, Ecommerce, and Automation & Testing.
- **Contact Section**: Editable placeholder links for Email (with one-click Copy to Clipboard), LinkedIn, and GitHub.
- **Accessibility & Performance**: Semantic landmarks, keyboard escape handling, `prefers-reduced-motion` support, touch-device optimization, and graceful fallbacks if CDNs are unavailable.

---

## Before Publishing — Remaining Placeholders

1. **`index.html` (Contact Section)**:
   - Contact details are pre-configured for **Dhaval Prajapati** (`dhaval.gmail@gmail.com` and `9265359129`).
   - Replace `https://www.linkedin.com/in/your-linkedin-username` with your LinkedIn URL (if applicable).
   - Replace `https://github.com/your-github-username` with your GitHub URL.
2. **`robots.txt` & `sitemap.xml`**:
   - Replace `https://your-github-username.github.io/your-repo-name/` with your live GitHub Pages URL (or custom domain).

---

## Running Locally

You can open `index.html` directly in any modern browser, or run a lightweight local static server:

```bash
# Python 3
python -m http.server 8080
```

Then visit `http://localhost:8080`.

---

## Deploying to GitHub Pages

1. **Create a GitHub Repository**:
   - Create a new repository on GitHub (e.g., `portfolio` or `<username>.github.io`).
2. **Push Project Files**:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. **Enable GitHub Pages**:
   - Open your repository on GitHub and go to **Settings → Pages**.
   - Under **Build and deployment → Source**, select **Deploy from a branch**.
   - Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. **Access Your Live Site**:
   - GitHub Pages will build and publish the site at `https://<your-username>.github.io/<your-repo>/` (or `https://<your-username>.github.io/` if using the user site repository).
