# evie makes — Project Context

This document is for AI agents and future contributors. Read it before making changes.

---

## What this is

A personal portfolio and creative hub for Evangeline Sturges, a maker/creative. The domain is "evie makes."

The site is a **hub**, and big projects are **separate apps**:
1. **The hub (this repo)** — landing page, about, project index, blog posts, project write-ups / case studies, contact, and small toys (e.g. the `/wip` guessing game). Mostly static, content-driven.
2. **Standalone projects** — big interactive projects are their own repos and Vercel deployments, each on a subdomain of the hub's domain. The hub only links to them.

| Project | Repo | URL |
|---|---|---|
| Lace fish (3D fish tank) | `evieeangeline/lacefish` | https://lacefish.eviemakes.com |
| metroexit (Sydney Metro station exits) | `evieeangeline/metroexit` | https://metroexit.eviemakes.com |

**When to make a project standalone:** it has its own heavy dependencies (3D, physics, big libraries), its own backend or data (APIs, databases), or its own name and audience. Otherwise it stays in the hub. A write-up *about* a standalone project still belongs here, linking out to it.

---

## Current state

A home page at `src/pages/index.astro`: the brand name in the top left, with a short intro and LinkedIn and Instagram links underneath, with project image tiles (configured in `src/config.ts` as `homeBlocks`) that fall from above and land on the bottom of the screen. A long press drags a tile; a short click opens it. See `IMAGE-LAYOUT.md`. Each tile links either to a standalone project's URL or to `/wip`, a wordle-style "guess the page name" game shown for projects that aren't built yet. `/wip` reads the answer from `sessionStorage` (set by the tile's `answer`), which only works for same-origin links.

There's also a `404.astro` page. The rest of the site is still to be built.

---

## Tech stack

| Tool | Why |
|---|---|
| **Astro** | Static-first, fast deploys, excellent for content sites. Handles routing and page shell. |
| **React** (`@astrojs/react`) | Needed for interactive components and the React library ecosystem. Only hydrated where explicitly needed — not on every page. |
| **MDX** (`@astrojs/mdx`) | Markdown + embedded React components. Will be used for project write-ups and case studies where prose and live demos coexist. |
| **TypeScript** | Configured. Use it for React components. |
| **Yarn** | Package manager. Use `yarn add` not `npm install`. |

**Do not** switch to Next.js or Vite. The Astro + React + MDX combination was chosen deliberately for this use case. The decision was made because: Astro handles static content well; React is only loaded where needed (islands); MDX is a first-class feature for project case studies.

---

## Architecture patterns to follow

### Astro pages vs React components
- `.astro` files for pages and static layouts — no interactivity needed
- `.tsx` / `.jsx` files for any component that needs state, event handlers, or uses a React library
- In `.astro` files, add `client:load` (or `client:visible`) to a React component only if it genuinely needs to run in the browser

### Content structure (to be built)
Use **Astro Content Collections** for project entries. Each project should have frontmatter like:
```
title, description, date, tags, thumbnail, externalUrl?
```
`externalUrl` is set for standalone projects, so the project card links out to the subdomain instead of an internal page.

### MDX pages
Project case studies / write-ups live in `src/content/projects/` as `.mdx` files. They can import and embed React components inline.

### Standalone projects
Don't build heavy interactive pieces (WebGL, Three.js, physics, backends) inside this repo — create a new repo with the same stack, deploy it on Vercel under a subdomain, and link to it from here. Copy the design tokens below into the new project (there's no shared package; keep them in sync by hand). Small, lightweight toys can still live here as pages.

---

## Design system

**Fonts** (loaded via Google Fonts in the current landing page):
- `Unbounded` weight 700/900 — headings, brand name, buttons
- `Caveat` weight 700 — handwritten accent text

**Colours:**
```
--yellow:  #FFE141   background
--coral:   #FF3358   primary accent
--teal:    #00C9B1   secondary accent
--lav:     #C4B5FD   tertiary accent
--ink:     #1A1A1A   text, borders
--white:   #FFFFFF   card backgrounds
```

**Visual style:** Bright, bubbly but blocky. Think risograph/screen-print — bold solid colour blocks, chunky black borders with offset flat shadows (not drop shadows), rounded but geometric shapes. Avoid gradients. Avoid soft shadows. Avoid grey backgrounds.

**Component patterns:**
- Cards: white bg, `4px solid var(--ink)` border, `border-radius: 28px`, `8px 8px 0 var(--ink)` box-shadow
- Buttons: pill shape (`border-radius: 100px`), `3px solid var(--ink)` border, `4px 4px 0 var(--ink)` shadow, hover lifts with spring easing

---

## Running the project

```bash
yarn install        # first time
yarn dev            # dev server at localhost:4321
yarn build          # production build to dist/
yarn preview        # preview the build
```

---

## File structure

```
src/
  pages/
    index.astro         # home page with falling project tiles
    wip.astro           # "work in progress" guessing game
    404.astro
  config.ts             # social links and home page tiles (homeBlocks)
  components/           # shared React and Astro components (to be populated)
  content/              # Astro content collections (to be created)
    projects/           # .mdx project write-ups
agent/
  CONTEXT.md            # this file
  IMAGE-LAYOUT.md       # how the falling tiles and dragging work
public/
  favicon.svg           # branded: yellow bg, coral "e", teal star
  images/               # home page tiles, 404 image
```
