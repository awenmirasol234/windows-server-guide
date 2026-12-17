# Windows Server Guide

A searchable set of step-by-step fixes for Windows Server, storage and network problems. Plain HTML, CSS and JavaScript: nothing to install or build, and no internet access needed.

## Run it

You need a current version of Node.js.

```
node server.js
```

Open http://localhost:8080.

## Run with Docker

```
docker compose pull
docker compose up -d
```

Open http://localhost:7070.

The compose file pulls the published image from GHCR. To build it locally instead, run
`docker compose up -d --build`.

By default, only the computer running the server can open the site. These environment variables change that:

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

There is no sign-in, so only open it to a network you trust. Only `index.html`, `css/`, `js/` and `assets/` are served.

## Light and dark mode

The site starts in light mode. The half-circle button in the header switches it, and the choice is remembered in that browser.

## Add a guide

All content is in `js/guides.js`. Add an object to a module's `guides` list, and it appears in the sidebar, module page and search.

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
- Images go in `assets/img/`. A missing image shows a placeholder.
- Previous and next links follow the order of guides within one module.

To add a module, add an object to `modules` with `id`, `title`, `summary`, `icon` and `guides`. Icons are `server`, `storage`, `network` and `troubleshooting`.

## Check it

After changing content, open http://localhost:8080/#/__test. It should report 0 failed. Also check new guides at a width of 320px for sideways scrolling.

## Font

Inter is included under the SIL Open Font License. See `assets/fonts/Inter-LICENSE.txt`.
