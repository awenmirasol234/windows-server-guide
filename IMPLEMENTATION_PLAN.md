# Implementation Plan — Interactive Windows Server Guide

## 1. Existing codebase assessment

- No framework, build tool, dependencies, styles, pages, routing, or git history.
- Greenfield. Nothing to reuse, nothing to preserve.
- Host: local Ubuntu or Windows server over HTTP using a small Node.js static server; relative paths and ES modules are fine.

## 2. Stack

- Zero-build static site: HTML + CSS + vanilla ES modules. Pure JavaScript only: no TypeScript, no JSX, no transpile.
- Node.js runtime with a dependency-free `server.js` using built-in `http`, `fs`, and `path` modules; no framework, package manager, dependencies, bundler, or package.json.
- Hash routing (`#/guide/x`) — avoids server rewrite config.
- Must be served over HTTP (ES modules are blocked on `file://`): `node server.js`.
- The server only serves files; browser JavaScript handles rendering, hash routing, search, and interactions.
- Self-hosted assets only: fonts, icons, images, CSS and JS are all served from this project. No CDNs, hotlinks or other external asset requests; the site must work without internet access.

## 3. Files

```
index.html            shell: skip link, header (title, search, drawer btn), nav, main, persistent live region
css/styles.css        tokens, reset, layout, components, responsive, motion
js/guides.js          content data: modules → guides → sections
js/blocks.js          escaping, text formatting, icons, block renderers
js/theme.js           light/dark choice, applied before first paint
js/app.js             router, page renderers, search, drawer, self-check
server.js             dependency-free Node HTTP server for static files
assets/fonts/         InterVariable.woff2
assets/img/           screenshots (empty at first; placeholders auto-render)
README.md             how to add a guide, how to run the Node server locally
```

`server.js` serves the project root on `http://localhost:8080` by default. It must set common MIME types, reject path traversal outside the project root, return a clear 404 for missing assets, and support optional `PORT` and `HOST` environment variables. Only `index.html`, `css/`, `js/` and `assets/` are public, so `.git` and project docs are never served.

## 4. Routes

| Route | Page |
|---|---|
| `#/` | Home — module cards |
| `#/module/:id` | Module overview — guide list |
| `#/guide/:id` | Guide article — meta, TOC, blocks, prev/next |
| `#/search?q=` | Search results + count |
| unknown | Not found + link home (never blank) |

- Parse `location.hash` with `decodeURIComponent` wrapped in try/catch: malformed `%` falls back to raw string, never throws.
- In-page TOC anchors (`href="#section-id"`) intercepted by delegated click handler: `preventDefault()` + `scrollIntoView()` + focus target. Never routed through hash router.
- Search input uses `history.replaceState` to sync `#/search?q=` (no back-button spam). No history entry per keystroke.
- Prev/next stays within module; hidden at module ends. Documented in README.

## 5. Content model

```js
export const modules = [
  {
    id: "networking",
    title: "Networking",
    summary: "Connectivity, DNS, firewall issues.",
    icon: "network",
    guides: [
      {
        id: "dns-not-resolving",
        title: "DNS not resolving",
        summary: "Client can reach IP but not hostnames.",
        tags: ["dns", "network", "windows"],
        updated: "2026-12-01",
        sections: [
          { type: "text", body: "..." },
          { type: "steps", items: ["Check ...", "Run ..."] },
          { type: "callout", variant: "warning", body: "..." },
          { type: "callout", variant: "solution", body: "..." },
          { type: "image", src: "assets/img/dns.png", alt: "...", caption: "..." }
        ]
      }
    ]
  }
];
```

- Any section may have an optional `title`, rendered as an `<h2>` and listed in the on-page TOC.
- In text, single backticks mark inline code and triple backticks mark a command block.
- 4 block types only: `text`, `steps`, `callout`, `image`.
- Callout variants: `note | tip | warning | danger | solution`.
- `image.src` missing → clean placeholder (inline SVG + CSS, no broken-image icon).
- Adding a guide or module = append object. No code change, no route registration.
- Multi-module by default: home maps all modules, sidebar groups all modules, search flattens all.

## 6. Component architecture

Plain functions in `js/app.js`, one responsibility each:

| Function | Responsibility |
|---|---|
| `esc(s)` | Escape all content strings before `innerHTML` |
| `mount(html)` | Only place that writes to DOM |
| `renderCard(item)` | Card markup — home, module list, search results |
| `renderHome()` | Module cards grid |
| `renderModule(m)` | Module header + guide list / empty state |
| `renderGuide(g)` | Article: meta, TOC, blocks, prev/next |
| `renderBlock(b)` | Dispatch via `blockRenderers` map |
| `renderCallout(b)` | One callout, CSS modifier per variant |
| `renderImage(b)` | Image or placeholder |
| `renderSearch(q)` | Filter + results + count + empty state |
| `renderSidebar()` | Module/guide nav, active state |
| `setActive(hash)` | `aria-current`, sidebar open state |
| `router()` | Parse `location.hash`, dispatch, scroll reset |
| `buildSearchIndex()` | Flatten title/summary/tags/steps once at load |
| `selfCheck()` | Plain-JS asserts, gated to `#/__test` (or `?selftest`), no UI surface |

- Renderer contract: `(block) => string`. Data in, string out, no side effects.
- New block type = add one entry to `blockRenderers`, nothing else changes.
- One `hashchange` listener; one delegated click handler; one debounced search `input` handler.
- One file until >400 lines. SRP is per function, not per file.
- JSDoc comments only for non-obvious shapes. No TS, no flow, no type annotations.
- Control flow uses explicit `if`/`else` statements only; do not use ternary operators.

## 7. Visual system

**“Midnight Infrastructure”** theme inspired by an IT operations dashboard: near-black page background, deep navy surfaces, blue primary actions, and restrained status/category colors. A light mode uses the same roles. The site follows the computer's setting until the header button is used, and that choice is remembered in the browser. Each token holds both values through `light-dark(light, dark)`.

```css
:root {
  color-scheme: light dark;
  --bg: light-dark(#f8fafc, #05080f);
  --surface: light-dark(#ffffff, #0f1726);
  --surface-2: light-dark(#e2e8f0, #1e2a3f);
  --surface-3: light-dark(#f1f5f9, #0b1220);
  --border: light-dark(#cbd5e1, #334155);
  --text: light-dark(#0f172a, #f8fafc);
  --text-muted: light-dark(#475569, #9fb1cc);
  --accent: #2563eb;
  --accent-hover: light-dark(#1d4ed8, #3b82f6);
  --focus: light-dark(#2563eb, #60a5fa);
  --success: light-dark(#166534, #00c76a);
  --info: light-dark(#1d4ed8, #60a5fa);
  --storage: light-dark(#0f766e, #2dd4bf);
  --networking: light-dark(#7c3aed, #a78bfa);
  --troubleshooting: light-dark(#a16207, #facc15);
  --radius: 8px;
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.3);
}
```

Callouts use distinct surfaces, borders, icons, and text labels; color is never the only indicator:

| Variant | dark bg | dark text | border | light bg | light text |
|---|---|---|---|---|---|
| note | `#0b1f3a` | `#bfdbfe` | `#2563eb` | `#eff6ff` | `#1e3a8a` |
| tip | `#052e24` | `#6ee7b7` | `#059669` | `#ecfdf5` | `#065f46` |
| warning | `#3b2605` | `#fde68a` | `#d97706` | `#fffbeb` | `#78350f` |
| danger | `#3b1016` | `#fecaca` | `#dc2626` | `#fef2f2` | `#7f1d1d` |
| solution | `#052e16` | `#86efac` | `#16a34a` | `#f0fdf4` | `#14532d` |

Code (light / dark): block bg `#f1f5f9` / `#080d18`, command text `--success`; inline bg `#e2e8f0` / `#1e293b`, inline text `#1e293b` / `#e2e8f0`.

Typography: **Inter** for headings and body text, self-hosted as a variable font (`assets/fonts/InterVariable.woff2`, SIL OFL) so it works without internet access. No CDN. Code uses the system monospace stack.

```css
@font-face {
  font-family: "Inter";
  src: url("../assets/fonts/InterVariable.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}

:root {
  --font-sans: "Inter", system-ui, "Segoe UI", sans-serif;
  --font-mono: ui-monospace, "Cascadia Code", Consolas, monospace;
}
```

Rules:
- Blue accent is reserved for links, primary buttons, active navigation, and focus rings. Avoid large saturated fills.
- Green is reserved for online/status and solution states.
- Category icon accents: Windows Server blue, NAS & Storage cyan, Networking violet, Troubleshooting amber.
- Every callout has an icon + text label. Never color alone.
- Avoid low-contrast bright blue for small text; verify all text combinations against WCAG AA.
- Guide modules stay minimalist: one clear heading, short summary, compact metadata, and restrained controls without duplicate or decorative UI.
- Use a consistent, breathable spacing rhythm: generous separation between sections, compact related metadata, and whitespace as the primary layout tool.
- No gradients, glassmorphism, decorative color.

## 8. Layout & responsiveness

- Desktop ≥1024px: fixed sidebar (collapsible modules) + content `max-width: 72ch` + on-page TOC.
- Mobile: sidebar becomes off-canvas drawer; menu button; `Esc` closes; focus moves in and returns.
- Drawer focus trap: `inert` on rest of page while open (native, no trap code), Tab cycles inside drawer.
- Cards: `grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))`.
- Mobile-first, breakpoints ~640px and ~1024px.
- `max-width: 100%` on images, `overflow-wrap: break-word`, no fixed widths → no horizontal overflow. Verify at 320px.
- Empty states: no search results, module with no guides, guide with no image.

## 9. Accessibility

- Skip-to-content link first in DOM.
- Landmarks: `<header>`, `<nav aria-label="Guides">`, `<main>`, `<aside>`, `<article>`, `<figure>/<figcaption>`.
- Visible `:focus-visible` 2px ring, never `outline: none` without replacement.
- `aria-current="page"` on active nav; `aria-expanded` + `aria-controls` on drawer and module toggles.
- One `<h1>` per route, heading order preserved.
- Route change moves focus to `<main tabindex="-1">` or route `<h1 tabindex="-1">` so screen readers announce new page.
- Labelled search input.
- `role="status"` live region for result count is a persistent node in `index.html`; only its text content updates, node never re-created.
- Contrast ≥ 4.5:1 for body text and ≥ 3:1 for large text and UI boundaries, in both themes.
- Theme button is labelled "Dark mode" and exposes its state with `aria-pressed`.
- `@media (prefers-reduced-motion: reduce)` disables all transitions/animations.

## 10. Motion

CSS only, no library:
- Route change: 150ms fade/slide-up on main.
- Card hover/focus: color + `translateY(-2px)`, 150ms.
- Drawer: `transform` slide, 200ms.
- Scroll to top on route change (`smooth`, `auto` under reduced motion).
- No entrance animations, no parallax, no autoplay.

## 11. Principles

- **DRY**: one escape helper, one card renderer, one callout renderer, one router, CSS tokens only.
- **YAGNI**: no framework, build step, router lib, state store, Markdown parser, i18n, PWA, analytics, auth.
- **KISS**: hash routing, template strings, event delegation, plain functions, no classes.
- **SOLID**: data-only content file; renderers `(block) => string`; block registry open for extension; narrow block shapes; data passed in, DOM isolated in `mount`.
- Guardrail: no abstraction used fewer than 2 times today; no dedupe of coincidental 3-liners that will diverge.

## 12. Implementation sequence

1. **Server + shell + tokens** — dependency-free Node static server, landmarks, CSS vars, base layout, persistent live region in HTML.
2. **Data** — `js/guides.js` with 3 modules and 3 real guides covering all 4 block types.
3. **Renderers** — card, home, module, guide, block map, callout, image/placeholder.
4. **Router + sidebar** — hash parse (safe decode), active state, breadcrumb, scroll reset, route focus, TOC anchor interception, prev/next within module.
5. **Search** — index build, 150ms debounce, results page, empty state, live count, `replaceState` hash sync.
6. **Drawer** — mobile nav, focus management, `inert` trap.
7. **A11y + motion pass** — keyboard walkthrough, contrast, reduced-motion.
8. **Self-check** — plain-JS `selfCheck()` asserts, loadable via `#/__test`:
   - every guide reachable from sidebar;
   - every block type renders;
   - `<` in content is escaped;
   - unknown route shows not found;
   - malformed `%` query does not throw;
   - duplicate guide/module ids fail assert.
   - 320px overflow check stays a manual checklist item (needs real layout engine).

Steps 1–4 = usable. 5–7 = complete. 8 = regression guard.

## 13. Risks & technical considerations

- **Single data file grows large** → fine to ~50–100 guides; split per module only when it actually hurts.
- **Hash routing = no SEO / server-side deep links** → acceptable for internal tool.
- **`innerHTML` with content strings** → mandatory `esc()` at one boundary; raw HTML/Markdown is a separate future decision.
- **ES modules need HTTP** → document `node server.js` and the optional `PORT` environment variable in README.
- **Node availability** → require a current Node.js runtime; no server dependencies or installation step are needed.
- **Search index at load** → O(n) flatten once; irrelevant below thousands of guides.
- **Duplicate ids** → ambiguous routes; assert uniqueness in self-check.
- **TOC anchor vs hash router collision** → intercepted, see §4.
- **Out of scope** → analytics, offline/PWA, versioned content, multi-language.

## 14. Deliberately skipped

Framework, build step, TypeScript, Markdown pipeline, history routing, image optimization pipeline, component library. Add only when content volume, public SEO, or branding demands it.
