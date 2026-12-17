# Windows Server Guide

Searchable step-by-step fixes for Windows Server, storage and network problems.

The site is plain HTML, CSS and JavaScript. You do not need to build anything, and it works without internet access.

## Run with Node.js

You need a current version of Node.js. The Docker image uses Node 22.

```bash
node server.js
```

Open http://localhost:8080.

## Run with Docker

### Use the published image

```bash
docker compose pull
docker compose up -d
```

Open http://localhost:7070.

The image is published on GHCR.

### Build locally instead

```bash
docker compose up -d --build
```

Open http://localhost:7070.

## Configuration

These environment variables apply when you run `node server.js` directly.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8080` | Port to listen on |
| `HOST` | `localhost` | Address to listen on. Use `0.0.0.0` to let other computers connect |

PowerShell:

```powershell
$env:HOST = "0.0.0.0"; $env:PORT = "3000"; node server.js
```

Ubuntu:

```bash
HOST=0.0.0.0 PORT=3000 node server.js
```

With Docker Compose, the container listens on port `8080` and `compose.yml` publishes it on host port `7070`.

## Security

There is no sign-in. Only open the site on a network you trust.

The server serves only `index.html`, `css/`, `js/` and `assets/`.

## Light and dark mode

The site starts in light mode. The half-circle button in the header switches the theme. The choice is saved in that browser.

## Add a guide

All content is in `js/guides.js`. Add a guide object to a module's `guides` list. It then appears in the sidebar, module page and search.

```js
{
  id: "unique-id",
  title: "DNS not resolving",
  summary: "One sentence about the problem.",
  tags: ["dns", "network"],
  updated: "2026-12-17",
  sections: [
    { type: "text", title: "Symptoms", body: "..." },
    { type: "steps", title: "Fix it", items: ["Check the service.```Get-Service DNS```"] },
    { type: "callout", variant: "warning", body: "..." },
    { type: "image", src: "assets/img/dns.png", alt: "What it shows", caption: "..." }
  ]
}
```

- `title` is optional on any section. Guides with two or more titled sections get an "On this page" list.
- Callout variants are `note`, `tip`, `warning`, `danger` and `solution`.
- In `body` and `items`, put single backticks around inline code and triple backticks around a command block. HTML is shown as plain text.
- In JavaScript strings, write a backslash as `\\`.
- Images go in `assets/img/`. `src` is optional on `image` sections. A missing or failed image shows a placeholder.
- Previous and next links follow the order of guides within one module.

To add a module, add an object to `modules` with `id`, `title`, `summary`, `icon` and `guides`. Icons are `server`, `storage`, `network` and `troubleshooting`.

## Check it

After changing content, open http://localhost:8080/#/__test. It should report 0 failed. The self-check covers guide IDs, block types, escaping, routes and search.

Also check new guides at a width of 320px for sideways scrolling.

## Font

The site uses the Inter font, licensed under the SIL Open Font License.
