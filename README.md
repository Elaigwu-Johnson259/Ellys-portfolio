# Ellys Portfolio

The personal portfolio of **Johnson Elaigwu Peter**, an aspiring AI engineer and Python developer based in Otukpo, Benue State, Nigeria.

The site is a single, hand-built page: deep navy, electric blue and violet accents, self-hosted type, and no framework, no build step and no third-party scripts. Every file in this repository is what gets served.

**Live site:** https://elaigwu-johnson259.github.io/Ellys-portfolio/

![Portfolio preview](assets/img/og.png)

## Overview

The portfolio presents four projects, an honest account of current skills, and the education record, with a single call to action: get in touch.

Content rules used throughout the site:

- Skills are labelled by how they are actually used: foundational, used in projects, exposure only, still learning.
- Test counts and feature claims match what the repositories actually contain.
- Collaborative work credits the people involved. CampusFlow links to the repository owned by Victoria Ada Abah.
- ELIXS is private. It is described by its public features only, with no repository link and no source.

## Features

- Hero with name, professional title, introduction, project and contact calls to action, a WhatsApp button and GitHub link.
- Hero portrait of Johnson in his office, framed in a rounded panel with a soft sheen.
- About section with the journey into Python and AI engineering, plus three working principles.
- Dark and light themes with a sun/moon switch in the navigation, remembered between visits.
- Four interactive project cards with technology chips, contribution notes and repository links where public.
- Three-image carousel in each featured project: automatic crossfade every six seconds, previous and next controls, clickable indicators, swipe on touch screens and arrow-key support. It pauses on hover, on focus and after a manual choice, and stops entirely for visitors who prefer reduced motion.
- One hand-drawn SVG illustration on the fourth card (Mystry-Island), which is a learning build rather than a featured project.
- Skills presented as honest tiers instead of decorative progress bars.
- Education card and a self-directed learning card.
- Contact section with email, WhatsApp, phone, GitHub and a copy-to-clipboard button, plus a WhatsApp link in the footer.
- Sticky navigation with scroll progress, active section tracking, and a full-screen mobile menu.
- Entrance animations, card tilt and hover states, all disabled automatically for visitors who prefer reduced motion.
- Styled 404 page, `robots.txt`, `sitemap.xml`, Open Graph and Twitter metadata, and JSON-LD `Person` structured data.

## Technology

| Layer | Choice |
| --- | --- |
| Markup | Hand-written HTML5 |
| Styling | CSS3, custom properties, grid, `clamp()` fluid type |
| Behaviour | Vanilla JavaScript, about 7 KB, no libraries |
| Type | Self-hosted variable fonts: Space Grotesk, Inter, Instrument Serif |
| Hosting | GitHub Pages, static, no build step |
| Tooling | Node.js 18+ for the local server and tests only |

Total page weight is roughly 160 KB before the social preview image. The site makes no requests to any third party at runtime.

## Project structure

```
Ellys-portfolio/
├── index.html                 # the whole site
├── 404.html                   # custom not-found page
├── robots.txt
├── sitemap.xml
├── package.json               # scripts and engine requirement, no dependencies
├── .nojekyll                  # serve files as-is on GitHub Pages
├── assets/
│   ├── css/styles.css         # design tokens, layout, components, responsive rules
│   ├── js/main.js             # navigation, reveals, tilt, copy button
│   ├── fonts/                 # three self-hosted woff2 files
│   └── img/                   # favicon, social card, four project artworks
├── scripts/
│   └── dev-server.mjs         # zero dependency local server
└── tests/
    └── site.test.mjs          # static checks run by `npm test`
```

## Getting started

### Requirements

- Node.js 18 or newer (only for the local server and the test suite). Any static file server works.
- Git, if you want to clone and push changes.

### Install

There is nothing to install. The site has no runtime or build dependencies.

```bash
git clone https://github.com/Elaigwu-Johnson259/Ellys-portfolio.git
cd Ellys-portfolio
```

### Run locally

```bash
npm run dev
```

Then open http://localhost:5173/. To use a different port:

```bash
PORT=8080 npm run dev
```

No Node? Serve the folder with Python instead:

```bash
python3 -m http.server 5173
```

### Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the local static server with Pages-style 404 handling |
| `npm test` | Runs the static checks: broken references, dead anchors, alt text, metadata, secrets |
| `npm start` | Alias for `npm run dev` |

## Editing content

All copy lives in `index.html`, in clearly separated `<section>` blocks: `#home`, `#about`, `#projects`, `#skills`, `#education`, `#contact`.

### Updating contact details

The WhatsApp buttons use `https://wa.me/2348141832100?text=...` with a URL-encoded opening message. They appear three times (hero, contact section, footer). If the number or the message changes, update all three links together: the test suite checks that they match.

### Changing the portrait photograph

The hero portrait is `assets/img/portrait.jpg`, displayed in a fixed 4:5 frame with `object-fit: cover`.

1. Export the new photograph at a 4:5 ratio (for example 720 × 900) and save it as `assets/img/portrait.jpg`.
2. Update the `width` and `height` attributes on `.portrait-img` in `index.html` to match the new file.
3. Update the `alt` text if the description of the photograph changes.

Nothing else needs to change: the frame, caption and layout adapt to whatever 4:5 image is in place.

### Project imagery

Each featured card shows one image at a time and rotates through three every three seconds. Two of the three images per project are original interface mockups drawn in HTML and CSS for this site; the third is a licensed stock photograph of a person using a system like it.

**Interface mockups** are not screenshots of the applications. Every name, score, ticket and card number in them is invented, and no ELIXS code, data or repository is shown. They carry a small "Interface concept" label.

**Photographs** come from Pexels under the [Pexels License](https://www.pexels.com/license/): free to use and modify, no attribution required, no selling unaltered copies. Each one carries a "Stock photograph" label, and the people in them are models, not users of these projects.

| Project | Photograph | Source |
| --- | --- | --- |
| CampusAccessCard | A student holding up a campus ID badge in a school hallway | [Pexels 26224976](https://www.pexels.com/photo/26224976/) |
| ELIXS | A teacher and a student reviewing work together on a computer | [Pexels 8199610](https://www.pexels.com/photo/8199610/) |
| CampusFlow | A support agent working through requests at a computer | [Pexels 3966786](https://www.pexels.com/photo/3966786/) |

All nine images are stored at 1600 x 1000 in `assets/img/projects/` as WebP with a JPEG fallback, cropped to a 16:10 frame and saved without EXIF metadata. The mockup sources live in `design/mockups/`: one HTML file per image plus a shared stylesheet. See `design/mockups/README.md` to rebuild them.

### Project cards

Each card is an `<article class="project">` element. The first and last cards use `project-wide` for a two-column layout on desktop. Descriptions, technology chips, contribution lines and links sit inside `.project-body`.

### Metadata

Update `index.html` `<head>` and `sitemap.xml` together if the site ever moves. The canonical URL, Open Graph tags, Twitter tags and JSON-LD `url` field all point at the live address.

## Themes

The site ships two palettes and switches between them without a page load.

**How it works.** Every colour is a custom property declared once in `:root` (dark) and overridden in `[data-theme="light"]`. No rule outside those two blocks knows what colour it is drawing, so adding a section means using tokens, not hex values.

**Which theme a visitor sees.**

1. An explicit choice is read from `localStorage` under the key `theme` (`light` or `dark`) and wins.
2. With no stored choice, the device preference decides: `prefers-color-scheme: light` gives the light theme, anything else gives dark. Dark is the default and the fallback.
3. Clicking the sun/moon button in the navigation saves the choice and updates the `theme-color` meta tag for the browser chrome.

The inline script in `<head>` runs before the stylesheet, so the correct palette paints on the first frame instead of flashing dark then light. The switch cross-fades colours for 450ms and skips that animation under `prefers-reduced-motion`.

**To make dark the default even on light devices,** delete the `else if` branch of the inline script in `index.html` and the `schemeLight` listener in `assets/js/main.js`.

**To change a colour,** edit the token in both blocks. `npm test` fails if the light block defines a token that `:root` does not, or if either block is missing one of the core tokens.

## Testing

```bash
npm test
```

The suite checks that every local reference resolves to a real file, every `href="#..."` has a matching `id`, every image has alt text, the SEO metadata and structured data are valid, the sitemap matches the live URL, no credentials are committed, and the copy stays within the honest-presentation rules.

The published site has also been checked in a real browser at 320, 390, 820, 1180 and 1440 pixel widths: no console errors, no failed requests, no horizontal overflow, no accessibility violations reported by axe-core, working mobile menu, working copy button, and all external links returning 200.

## Deployment

The site is deployed with GitHub Pages straight from this repository, with no build step:

1. Repository **Settings** → **Pages**.
2. **Source**: Deploy from a branch.
3. **Branch**: `main`, folder `/ (root)`.
4. Save. The site appears at https://elaigwu-johnson259.github.io/Ellys-portfolio/ within a minute or two.

The `.nojekyll` file stops Pages from running Jekyll over the assets. Any push to `main` redeploys automatically.

Because this is a project site rather than a `username.github.io` site, it is served from a subpath. Every link in `index.html` is relative so the site works at any path, while `404.html` uses the `/Ellys-portfolio/` prefix because Pages serves it from the project root.

No custom domain is used and no paid service is required.

## Accessibility and performance

Both palettes were measured against WCAG AA: every text element clears 4.5:1 (3:1 for large text), including the badges, chips, footer meta and the ghost buttons. `color-scheme` is declared per theme so form controls and scrollbars follow it.

- Semantic landmarks, a skip link, visible focus states and labelled controls.
- Text contrast meets WCAG AA, verified with axe-core at desktop and mobile widths.
- Motion is reduced or removed for visitors who set `prefers-reduced-motion`.
- Fonts are self-hosted and preloaded. Project images ship as WebP with a JPEG fallback, 1600 px wide, and only load as their card approaches the viewport.
- Animations use `transform` and `opacity` only, and images below the fold load lazily.

## Content and ownership

Code and written content belong to Johnson Elaigwu Peter. The projects described remain the property of their respective repositories, and the private ELIXS repository is not linked from this site.

## Contact

- Email: johnpet259@gmail.com
- GitHub: [@Elaigwu-Johnson259](https://github.com/Elaigwu-Johnson259)
- Location: Otukpo, Benue State, Nigeria
