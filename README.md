# Zain Bhatti — Portfolio

Personal portfolio site. Dark, bold, animated — one page, eight sections.

**Stack:** Vite · vanilla JS · GSAP (ScrollTrigger) · Lenis (smooth scroll) · Netlify Forms

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Things you will edit

| What | Where |
|---|---|
| GitHub + repo links, email, LinkedIn | `src/config.js` |
| Your CV | put the PDF at `public/cv.pdf` |
| Text of any section | `index.html` |
| Colours, fonts, spacing | top of `src/style.css` (`:root`) |
| Tools in "The Trade" | `index.html` (`.tool-groups`) |
| Rotating 360° avatar | frames in `public/avatar/` + `AVATAR_FRAMES.count` in `src/config.js` |

Until `public/cv.pdf` exists, the CV buttons show "CV is being updated".
Until a repo link is filled in, its "View Repo" button shows "Repo coming soon".

## Deploy on Netlify

1. Push this folder to a GitHub repo.
2. Netlify → **Add new site → Import an existing project** → pick the repo.
3. Build settings are read from `netlify.toml` (`npm run build`, publish `dist`). Click **Deploy**.
4. Contact form: Netlify → your site → **Forms** → enable form detection, then redeploy once. Messages show up there (you can turn on email notifications).

Optional: **Domain management** → add a custom domain (HTTPS is automatic).
