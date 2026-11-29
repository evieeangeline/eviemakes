# evie makes — Project Context

This document is for AI agents and future contributors. Read it before making changes.

---

## What this is

A personal portfolio and creative hub for Evangeline Sturges, a maker/creative. The domain is "evie makes."

The site is a **hub**, and big projects are **separate apps**:
1. **The hub (this repo)** — landing page, about, project index, blog posts, project write-ups / case studies, contact, and small toys. Mostly static, content-driven.
2. **Standalone projects** — big interactive projects are their own repos and Vercel deployments, each on a subdomain of the hub's domain. The hub only links to them.

| Project | Repo | URL |
|---|---|---|
| Lace fish (3D fish tank) | `evieeangeline/lacefish` | https://lacefish.eviemakes.com |

**When to make a project standalone:** it has its own heavy dependencies (3D, physics, big libraries), its own backend or data (APIs, databases), or its own name and audience. Otherwise it stays in the hub. A write-up *about* a standalone project still belongs here, linking out to it.

---

## Current state

The home page at `src/pages/index.astro` has two columns (stacked on narrow screens). On the left is the overview: the brand name, a short intro, LinkedIn and Instagram buttons, and a **contents** list of project categories with spinning star bullets. On the right, straight on the page background, is the selected category's title and a sideways-scrolling row of project cards (white with a dark border and shadow, like the `/wip` card). Picking a category swaps what's shown and sets the URL hash (`/#engineering`), so categories can be linked to.

Categories and projects are configured in `src/config.ts` (`categories`, `projects`). A project card shows either a live, scaled-down preview of its site in an iframe (`preview`, which only works if that site allows being framed) or an image (`image`). Cards link either to a standalone project's URL, or to `/wip`, a generic "work in progress" page for projects that aren't written up yet.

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
    index.astro         # business card home page with project tiles
    wip.astro           # generic "work in progress" page
    404.astro
  config.ts             # social links, project categories and projects
  components/           # shared React and Astro components (to be populated)
  content/              # Astro content collections (to be created)
    projects/           # .mdx project write-ups
agent/
  CONTEXT.md            # this file
public/
  favicon.svg           # branded: yellow bg, coral "e", teal star
  images/               # home page tiles, 404 image
```
