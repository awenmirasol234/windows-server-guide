const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || "localhost";

// Only these are public; .git, docs and server.js itself stay private.
const PUBLIC = new Set(["index.html", "css", "js", "assets"]);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

function send(res, status, type, body) {
  res.writeHead(status, {
    "Content-Type": type,
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-cache",
    "Content-Security-Policy": "default-src 'self'",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(body);
}

http
  .createServer(async (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      send(res, 405, MIME[".txt"], "405 Method not allowed");
      return;
    }
    try {
      const urlPath = decodeURIComponent(req.url.split("?")[0]);
      // Resolve first, then check, so "../" and "..\" cannot escape.
      const file = path.resolve(ROOT, "." + urlPath);
      let relative = path.relative(ROOT, file);
      if (relative === "") {
        relative = "index.html";
      }
      if (!PUBLIC.has(relative.split(path.sep)[0])) {
        throw new Error("Not public");
      }
      const body = await fs.promises.readFile(path.join(ROOT, relative));
      const type = MIME[path.extname(relative).toLowerCase()] || "application/octet-stream";
      send(res, 200, type, body);
    } catch {
      send(res, 404, MIME[".txt"], "404 Not found");
    }
  })
  .listen(PORT, HOST, () => {
    console.log(`Windows Server Guide: http://${HOST}:${PORT}`);
  });
