const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => entities[char]);
}

function formatText(value) {
  return esc(value)
    .split("```")
    .map((part, index) => {
      if (part.trim() === "") {
        return "";
      }
      if (index % 2 === 1) {
        return `<div class="command-block"><pre><code>${part.trim()}</code></pre><button class="copy-button" type="button" aria-label="Copy command" title="Copy command">${icon("copy")}</button></div>`;
      }
      return `<p>${part.trim().replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`;
    })
    .join("");
}

const icons = {
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  storage: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  network: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  troubleshooting: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
  guide: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-9 9"/>',
  note: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  tip: '<path d="M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0v0H8.5z"/>',
  warning: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
  danger: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM9 9l6 6M15 9l-6 6"/>',
  solution: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>'
};

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.guide}</svg>`;
}

export const calloutLabels = {
  note: "Note",
  tip: "Tip",
  warning: "Warning",
  danger: "Danger",
  solution: "Solution"
};

export function renderText(block) {
  return formatText(block.body);
}

function renderSteps(block) {
  return `<ol class="steps">${block.items.map((item) => `<li>${formatText(item)}</li>`).join("")}</ol>`;
}

function renderCallout(block) {
  return `
    <div class="callout callout--${esc(block.variant)}">
      <p class="callout-label">${icon(block.variant)}${esc(calloutLabels[block.variant])}</p>
      ${formatText(block.body)}
    </div>`;
}

export function renderPlaceholder(alt) {
  return `
    <div class="placeholder" role="img" aria-label="${esc(alt)}">
      ${icon("image")}<span>Screenshot not available yet</span>
    </div>`;
}

function renderImage(block) {
  let picture = renderPlaceholder(block.alt);
  if (block.src) {
    picture = `<img src="${esc(block.src)}" alt="${esc(block.alt)}">`;
  }
  let caption = "";
  if (block.caption) {
    caption = `<figcaption>${esc(block.caption)}</figcaption>`;
  }
  return `<figure>${picture}${caption}</figure>`;
}

export const blockRenderers = {
  text: renderText,
  steps: renderSteps,
  callout: renderCallout,
  image: renderImage
};

export function renderBlock(block, index) {
  let heading = "";
  if (block.title) {
    heading = `<h2 id="section-${index}" tabindex="-1">${esc(block.title)}</h2>`;
  }
  return heading + blockRenderers[block.type](block);
}
