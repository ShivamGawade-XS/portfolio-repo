# ⬡ Shivam Gawade — Portfolio

> **Architect of Worlds** · ECE Student · Founder of CodeHive · Cybersecurity & AI Enthusiast

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/ShivamGawade-XS/shivam-gawade-portfolio)
[![Security Policy](https://img.shields.io/badge/security-policy-00f5ff?style=flat-square)](/.well-known/security.txt)
[![License: MIT](https://img.shields.io/badge/license-MIT-39ff14?style=flat-square)](./LICENSE)

---

## 🌌 Overview

A cosmic, story-driven portfolio website built as an interactive experience — not just a resume.
You don't scroll through sections. You travel through chapters of a universe.

**Live:** [shivamgawade.vercel.app](https://shivamgawade.vercel.app)  
**GitHub:** [github.com/ShivamGawade-XS](https://github.com/ShivamGawade-XS)

---

## ⚡ Tech Stack

| Layer        | Technology                                      |
|--------------|-------------------------------------------------|
| 3D Engine    | Three.js r128 (star field, nebula shader, objects) |
| Animation    | GSAP 3.12.2 + ScrollTrigger                     |
| Smooth Scroll| Lenis 1.1.14                                    |
| Shaders      | Custom GLSL (nebula, plasma, warp)              |
| Canvas       | Vanilla Canvas 2D (constellation, radar, blackhole) |
| Fonts        | Orbitron · JetBrains Mono · Rajdhani            |
| Deployment   | Vercel (edge CDN, automatic HTTPS)              |
| Security     | CSP · SRI · HSTS · security.js module           |

---

## 📁 Repository Structure

```
shivam-gawade-portfolio/
│
├── index.html              ← Main HTML (accessibility-compliant)
├── style.css               ← Complete visual system & animations
├── script.js               ← Three.js, GSAP, all interactions
├── security.js             ← Client-side security module (load first)
├── vercel.json             ← HTTP security headers (CSP, HSTS, etc.)
├── generate-sri.sh         ← Script to compute SRI hashes for CDNs
│
├── .well-known/
│   └── security.txt        ← Responsible disclosure policy
│
├── assets/                 ← Static assets (see below)
│   ├── .gitkeep
│   ├── photo.jpg           ← [PLACEHOLDER] Your profile photo
│   ├── resume.pdf          ← [PLACEHOLDER] Your resume
│   └── og-image.jpg        ← [PLACEHOLDER] Social preview image
│
├── .gitignore
├── LICENSE
└── README.md               ← You are here
```

---

## 🔒 Security Architecture

This site is built with defense-in-depth. Here's what's implemented:

### HTTP Headers (`vercel.json`)

| Header | Value | Protects Against |
|--------|-------|-----------------|
| `Content-Security-Policy` | Strict allowlist | XSS, content injection |
| `Strict-Transport-Security` | `max-age=63072000; preload` | SSL stripping, downgrade attacks |
| `X-Frame-Options` | `DENY` | Clickjacking |
| `X-Content-Type-Options` | `nosniff` | MIME confusion attacks |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Referrer leakage |
| `Permissions-Policy` | Camera/mic/geo denied | Sensor API abuse |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | Cross-origin isolation |
| `Cross-Origin-Resource-Policy` | `same-origin` | Resource leakage |

### Client-Side (`security.js`)

| Module | What It Does |
|--------|-------------|
| **Contact Obfuscation** | Email & phone XOR-encoded, decoded only on user hover/click |
| **Frame Breaker** | Detects iframe embedding, breaks out or renders warning |
| **Link Auditor** | Enforces `noopener noreferrer` on all `target="_blank"` links |
| **URL Guard** | Strips dangerous query parameter values before DOM reads them |
| **DOM Sanitizer** | `Security.sanitize()` — strips tags/events from any dynamic string |
| **Timing Monitor** | Detects abnormally fast DOM query rates (bot fingerprint) |
| **Console Easter Egg** | Hacker-aware console branding + security summary |
| **CDN Monitor** | Verifies all CDN libraries loaded (SRI integrity check) |

### Subresource Integrity (SRI)

All CDN scripts require a SHA-384 integrity hash. To generate:

```bash
chmod +x generate-sri.sh
./generate-sri.sh
```

Replace the `integrity="sha384-REPLACE_WITH_REAL_HASH_run_generate-sri.sh"` placeholders
in `index.html` with the computed values.

### Responsible Disclosure

Security vulnerabilities can be reported via:
- **Email:** shivamgawdenoise@gmail.com (subject: `[SECURITY] description`)
- **Policy:** [`/.well-known/security.txt`](./.well-known/security.txt)

---

## 🚀 Deploy to Vercel

### Option A — One Click
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/ShivamGawade-XS/shivam-gawade-portfolio)

### Option B — CLI

```bash
# 1. Clone
git clone https://github.com/ShivamGawade-XS/shivam-gawade-portfolio.git
cd shivam-gawade-portfolio

# 2. Install Vercel CLI (once)
npm i -g vercel

# 3. Deploy (follow prompts)
vercel

# 4. Production deploy
vercel --prod
```

### Option C — Vercel Dashboard (Drag & Drop)
1. Go to [vercel.com/new](https://vercel.com/new)
2. Drag the project folder onto the page
3. Click **Deploy**

No build step needed. This is a static site — Vercel deploys it directly.

---

## 🛠️ Local Development

No build tools required. Open directly in browser:

```bash
# Python (simplest)
python3 -m http.server 3000

# Node (if installed)
npx serve .

# VS Code: use Live Server extension
```

Open `http://localhost:3000`

> **Note:** Some features require a server (not `file://` protocol) because
> browsers block certain APIs (e.g. font loading, CORS) on file:// origins.

---

## 🖼️ Asset Placeholders

Before going live, add these files to `/assets/`:

| File | Purpose | Specs |
|------|---------|-------|
| `photo.jpg` | Profile photo in About section | Min 400×400px, square crop |
| `resume.pdf` | Downloadable CV | Export from your preferred tool |
| `og-image.jpg` | Social media preview image | Exactly 1200×630px |
| `favicon/` | Browser tab icon set | Generate at [realfavicongenerator.net](https://realfavicongenerator.net) |

Each placeholder location is marked with a comment in `index.html`:
```html
<!-- ASSET PLACEHOLDER: description and instructions -->
```

---

## 📝 Customization Guide

### Update Contact Info (Security-Encoded)

If you change your email or phone, re-encode them:

1. Open any browser console
2. Run this:
```javascript
const KEY = 'architectofworlds';
const encode = str => btoa([...str].map((c,i) =>
  String.fromCharCode(c.charCodeAt(0) ^ KEY.charCodeAt(i % KEY.length))
).join(''));
console.log('email:', encode('your@email.com'));
console.log('phone:', encode('+91XXXXXXXXXX'));
```
3. Replace `_E` and `_P` values in `security.js`

### Add a Project

In `index.html`, copy any `<article class="proj-card tilt-card">` block
and update the content. Update the `href` in `.proj-link` to your real URL.

### Modify Skill Constellation

In `script.js`, find the `SKILLS` array in `initConstellation()`.
Each star has:
```js
{ name: 'Skill Name', cat: 'cyber|ai|dev|elec|lead', x: 0.0-1.0, y: 0.0-1.0, size: 4-8 }
```
Adjust `x`, `y` to reposition stars. Add entries for new skills.

### Change Color Theme

All colors are CSS variables in `style.css`:
```css
:root {
  --cyan:   #00f5ff;   /* Primary accent */
  --green:  #39ff14;   /* Secondary accent */
  --purple: #7b2fff;   /* Tertiary accent */
  --black:  #020409;   /* Background */
}
```

---

## ♿ Accessibility

- All interactive elements have `aria-label` attributes
- Skip navigation link (`Skip to main content`)
- ARIA roles: `navigation`, `main`, `contentinfo`, `log`, `progressbar`
- Semantic HTML5 elements (`<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`)
- `aria-live` regions for dynamic content (loader, scroll progress)
- Screen-reader-only `<h1>` for particle name canvas
- `prefers-reduced-motion` can be added to `style.css` if needed

---

## 🔧 Roadmap / Future Enhancements

- [ ] Add `prefers-reduced-motion` media query support
- [ ] PWA manifest + service worker for offline support
- [ ] Contact form with serverless function (Vercel Functions)
- [ ] CSP violation reporting via report-uri.com
- [ ] PGP key for security.txt encryption
- [ ] Add project demo GIFs/screenshots to cards
- [ ] Blog section (MDX or notion API)

---

## 📜 License

MIT — see [LICENSE](./LICENSE). Do whatever you want, just don't impersonate me.

---

<div align="center">

**Built with obsession from Goa, India 🌊**

[⬡ Portfolio](https://shivamgawade.vercel.app) · [GitHub](https://github.com/ShivamGawade-XS) · [LinkedIn](https://www.linkedin.com/in/shivam-gawade-96a94031b)

</div>
