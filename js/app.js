import { modules } from "./guides.js";
import { blockRenderers, calloutLabels, esc, icon, renderBlock, renderPlaceholder, renderText } from "./blocks.js";

const SITE_TITLE = "Windows Server Guide";
const SEARCH_DELAY_MS = 150;

const $ = (id) => document.getElementById(id);
const main = $("main");
const sidebar = $("sidebar");
const searchInput = $("search-input");
const menuButton = $("menu-button");

function mount(target, html) {
  target.innerHTML = html;
}

const guideHref = (guide) => `#/guide/${esc(guide.id)}`;
const moduleHref = (module) => `#/module/${esc(module.id)}`;

function plural(count, word) {
  if (count === 1) {
    return `1 ${word}`;
  }
  return `${count} ${word}s`;
}

function renderCard({ href, title, summary, iconName, meta }) {
  return `
    <li>
      <a class="card" href="${href}">
        <span class="card-icon" data-icon="${esc(iconName)}">${icon(iconName)}</span>
        <h2>${esc(title)}</h2>
        <p>${esc(summary)}</p>
        <span class="meta">${esc(meta)}</span>
      </a>
    </li>`;
}

function renderCards(cards) {
  return `<ul class="cards">${cards.map(renderCard).join("")}</ul>`;
}

function renderHeading(title, summary) {
  return `<h1 tabindex="-1">${esc(title)}</h1><p class="lead">${esc(summary)}</p>`;
}

function renderHome() {
  const cards = modules.map((module) => ({
    href: moduleHref(module),
    title: module.title,
    summary: module.summary,
    iconName: module.icon,
    meta: plural(module.guides.length, "guide")
  }));
  return {
    title: "Home",
    html: renderHeading(SITE_TITLE, "Step-by-step fixes for common server, storage and network problems.") + renderCards(cards)
  };
}

function renderModule(module) {
  let list = '<p class="empty">No guides in this module yet.</p>';
  if (module.guides.length > 0) {
    list = renderCards(
      module.guides.map((guide) => ({
        href: guideHref(guide),
        title: guide.title,
        summary: guide.summary,
        iconName: module.icon,
        meta: `Updated ${guide.updated}`
      }))
    );
  }
  return {
    title: module.title,
    html: `
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a></nav>
      ${renderHeading(module.title, module.summary)}${list}`
  };
}

function renderToc(guide) {
  const links = guide.sections
    .map((section, index) => ({ title: section.title, index }))
    .filter((section) => section.title)
    .map((section) => `<li><a href="#section-${section.index}">${esc(section.title)}</a></li>`);
  if (links.length < 2) {
    return "";
  }
  return `<aside class="toc"><nav aria-label="On this page"><p>On this page</p><ul>${links.join("")}</ul></nav></aside>`;
}

function renderPager(module, guide) {
  const index = module.guides.indexOf(guide);
  const previous = module.guides[index - 1];
  const next = module.guides[index + 1];
  let links = "";
  if (previous) {
    links += `<a class="pager-previous" href="${guideHref(previous)}"><span class="meta">Previous</span>${esc(previous.title)}</a>`;
  }
  if (next) {
    links += `<a class="pager-next" href="${guideHref(next)}"><span class="meta">Next</span>${esc(next.title)}</a>`;
  }
  if (links === "") {
    return "";
  }
  return `<nav class="pager" aria-label="More guides in ${esc(module.title)}">${links}</nav>`;
}

function renderGuide(guide, module) {
  return {
    title: guide.title,
    html: `
      <article class="guide">
        <header>
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a><span aria-hidden="true">/</span><a href="${moduleHref(module)}">${esc(module.title)}</a>
          </nav>
          ${renderHeading(guide.title, guide.summary)}
          <p class="meta">Updated <time datetime="${esc(guide.updated)}">${esc(guide.updated)}</time> · ${esc(guide.tags.join(", "))}</p>
        </header>
        ${renderToc(guide)}
        <div class="guide-body">
          ${guide.sections.map(renderBlock).join("")}
          ${renderPager(module, guide)}
        </div>
      </article>`
  };
}

function renderNotFound() {
  return {
    title: "Page not found",
    html: `${renderHeading("Page not found", "This page does not exist or has moved.")}<p><a href="#/">Go to the home page</a></p>`
  };
}

const allGuides = modules.flatMap((module) => module.guides.map((guide) => ({ guide, module })));

function buildSearchIndex() {
  return allGuides.map(({ guide, module }) => {
    const sectionText = guide.sections.flatMap((section) => [section.body, section.caption, ...(section.items || [])]);
    const text = [guide.title, guide.summary, ...guide.tags, ...sectionText].filter(Boolean).join(" ").toLowerCase();
    return { guide, module, text };
  });
}

const searchIndex = buildSearchIndex();

function renderSearch(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return { title: "Search", html: renderHeading("Search", "Type a problem, command or port number in the search box.") };
  }
  const matches = searchIndex.filter((entry) => terms.every((term) => entry.text.includes(term)));
  const status = `${plural(matches.length, "result")} for “${query.trim()}”`;
  let results = '<p class="empty">Try fewer or different words.</p>';
  if (matches.length > 0) {
    results = renderCards(
      matches.map(({ guide, module }) => ({
        href: guideHref(guide),
        title: guide.title,
        summary: guide.summary,
        iconName: module.icon,
        meta: module.title
      }))
    );
  }
  return { title: "Search", html: renderHeading("Search", status) + results, status };
}

function renderSidebar() {
  return modules
    .map(
      (module) => `
      <details>
        <summary><span data-icon="${esc(module.icon)}">${icon(module.icon)}</span>${esc(module.title)}</summary>
        <ul>
          <li><a href="${moduleHref(module)}">Overview</a></li>
          ${module.guides.map((guide) => `<li><a href="${guideHref(guide)}">${esc(guide.title)}</a></li>`).join("")}
        </ul>
      </details>`
    )
    .join("");
}

function closeOtherSidebarModules(openDetails) {
  for (const details of sidebar.querySelectorAll("details[open]")) {
    if (details !== openDetails) {
      details.open = false;
    }
  }
}

function setActive(hash) {
  for (const link of sidebar.querySelectorAll("a")) {
    if (link.getAttribute("href") === hash) {
      link.setAttribute("aria-current", "page");
      const details = link.closest("details");
      details.open = true;
      closeOtherSidebarModules(details);
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function setDrawer(open) {
  if (document.body.classList.contains("drawer-open") === open) {
    return;
  }
  document.body.classList.toggle("drawer-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  $("backdrop").hidden = !open;
  for (const element of document.querySelectorAll(".skip-link, .site-header, main")) {
    element.inert = open;
  }
  if (open) {
    $("close-button").focus();
  } else {
    menuButton.focus();
  }
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function resolve(hash) {
  const [path, ...query] = hash.replace(/^#/, "").split("?");
  const [root, page, id] = path.split("/").map(safeDecode);
  if (root !== "") {
    return renderNotFound();
  }
  if (!page) {
    return renderHome();
  }
  if (page === "search") {
    const q = new URLSearchParams(query.join("?")).get("q") || "";
    return { ...renderSearch(q), query: q };
  }
  if (page === "module") {
    const module = modules.find((candidate) => candidate.id === id);
    if (module) {
      return renderModule(module);
    }
  }
  if (page === "guide") {
    const entry = allGuides.find((candidate) => candidate.guide.id === id);
    if (entry) {
      return renderGuide(entry.guide, entry.module);
    }
  }
  if (page === "__test") {
    return selfCheck();
  }
  return renderNotFound();
}

function showPage() {
  const page = resolve(location.hash);
  mount(main, page.html);
  document.title = `${page.title} · ${SITE_TITLE}`;
  $("status").textContent = page.status || "";
  setActive(location.hash);
  return page;
}

function router() {
  clearTimeout(searchTimer);
  setDrawer(false);
  main.classList.add("enter");
  searchInput.value = showPage().query || "";
  window.scrollTo(0, 0);
}

function focusHeading() {
  main.querySelector("h1").focus({ preventScroll: true });
}

let searchTimer;

function runSearch() {
  clearTimeout(searchTimer);
  const hash = `#/search?q=${encodeURIComponent(searchInput.value)}`;
  if (location.hash.startsWith("#/search")) {
    history.replaceState(null, "", hash);
  } else {
    history.pushState(null, "", hash);
  }
  main.classList.remove("enter");
  showPage();
}

async function copyCommand(button) {
  const code = button.closest(".command-block").querySelector("code").textContent;
  let copied = false;
  try {
    await navigator.clipboard.writeText(code);
    copied = true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = code;
      document.body.append(textarea);
      textarea.select();
      copied = document.execCommand("copy");
      textarea.remove();
    } catch {}
  }
  button.innerHTML = icon(copied ? "solution" : "copy");
  button.setAttribute("aria-label", copied ? "Copied" : "Copy failed");
  button.title = copied ? "Copied" : "Copy failed";
  setTimeout(() => {
    button.innerHTML = icon("copy");
    button.setAttribute("aria-label", "Copy command");
    button.title = "Copy command";
  }, 1500);
}

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(runSearch, SEARCH_DELAY_MS);
});

$("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  runSearch();
  focusHeading();
});

document.addEventListener("click", (event) => {
  const copyButton = event.target.closest(".copy-button");
  if (copyButton) {
    copyCommand(copyButton);
    return;
  }
  if (event.target.closest("#menu-button")) {
    setDrawer(true);
    return;
  }
  if (event.target.closest("#close-button, #backdrop, #sidebar a")) {
    setDrawer(false);
    return;
  }
  const anchor = event.target.closest('a[href^="#"]:not([href^="#/"])');
  if (anchor) {
    event.preventDefault();
    const target = $(anchor.getAttribute("href").slice(1));
    if (!target) {
      return;
    }
    target.scrollIntoView();
    target.focus({ preventScroll: true });
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setDrawer(false);
  }
});

main.addEventListener(
  "error",
  (event) => {
    if (event.target.matches("figure img")) {
      event.target.outerHTML = renderPlaceholder(event.target.alt);
    }
  },
  true
);

matchMedia("(min-width: 1024px)").addEventListener("change", () => setDrawer(false));

window.addEventListener("hashchange", () => {
  router();
  focusHeading();
});

function selfCheck() {
  const sidebarHtml = renderSidebar();
  const blocks = allGuides.flatMap(({ guide }) => guide.sections);
  const moduleIds = modules.map((module) => module.id);
  const guideIds = allGuides.map(({ guide }) => guide.id);
  const attack = "<img src=x onerror=alert(1)>";

  const checks = {
    "module ids are unique": new Set(moduleIds).size === moduleIds.length,
    "guide ids are unique": new Set(guideIds).size === guideIds.length,
    "every guide is in the sidebar": allGuides.every(({ guide }) => sidebarHtml.includes(`href="${guideHref(guide)}"`)),
    "every guide route resolves": allGuides.every(({ guide }) => resolve(guideHref(guide)).title === guide.title),
    "every section has a known type": blocks.every((block) => Object.hasOwn(blockRenderers, block.type)),
    "every block type is used": Object.keys(blockRenderers).every((type) => blocks.some((block) => block.type === type)),
    "every callout has a known variant": blocks.every((block) => block.type !== "callout" || Object.hasOwn(calloutLabels, block.variant)),
    "every image has alt text": blocks.every((block) => block.type !== "image" || Boolean(block.alt)),
    "command blocks have copy buttons": renderText({ body: "```Get-Service```" }).includes('class="copy-button"'),
    "content is escaped": !renderText({ body: attack }).includes("<img") && !renderSearch(attack).html.includes("<img"),
    "unknown routes show not found": ["#/nope", "#/guide/nope", "#/module/nope", "#nope"].every((hash) => resolve(hash).title === "Page not found"),
    "malformed % does not throw": resolve("#/search?q=100%").query === "100%" && resolve("#/guide/%").title === "Page not found",
    "search finds a guide": renderSearch("DNS resolving").html.includes("#/guide/dns-not-resolving")
  };

  const failed = Object.keys(checks).filter((name) => !checks[name]);
  for (const name of failed) {
    console.error(`Self-check failed: ${name}`);
  }
  const summary = `${Object.keys(checks).length - failed.length} passed, ${failed.length} failed`;
  return {
    title: "Self-check",
    html: renderHeading("Self-check", summary) + `<ul>${failed.map((name) => `<li>${esc(name)}</li>`).join("")}</ul>`
  };
}

mount($("sidebar-content"), renderSidebar());
for (const details of sidebar.querySelectorAll("details")) {
  details.addEventListener("toggle", () => {
    if (details.open) {
      closeOtherSidebarModules(details);
    }
  });
}
router();
