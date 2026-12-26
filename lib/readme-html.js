import createDOMPurify from "dompurify";
import { JSDOM } from "jsdom";
import { marked } from "marked";

const { window } = new JSDOM("");
const DOMPurify = createDOMPurify(window);

// Demote Markdown headings one level so each page has a single <h1>
// (DESIGN.md §11): h1 → h2, ..., h5 → h6, h6 clamped to h6.
marked.use({
  renderer: {
    heading({ tokens, depth }) {
      const level = Math.min(depth + 1, 6);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
  },
});

const isRelative = (url) => !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url);

// README ids share the page with the site's own, so they get a prefix.
const readmeId = (id) => (id.startsWith("readme-") ? id : `readme-${id}`);

// GitHub's heading anchor: lowercase, punctuation dropped, spaces to hyphens.
function headingSlug(text) {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "").replace(/ /g, "-");
}

function addHeadingIds(root) {
  const taken = new Set([...root.querySelectorAll("[id]")].map((el) => el.id));
  const seen = new Map();
  for (const heading of root.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
    const slug = headingSlug(heading.textContent);
    const count = seen.get(slug) || 0;
    seen.set(slug, count + 1);
    const id = readmeId(count ? `${slug}-${count}` : slug);
    if (slug && !heading.id && !taken.has(id)) heading.id = id;
  }
}

function rewriteUrls(root, owner, repo) {
  // HEAD is the default branch, whatever it is called.
  const blobBase = `https://github.com/${owner}/${repo}/blob/HEAD/`;
  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/`;
  // A leading slash means the repo root in a README, not the host's root.
  const resolve = (url, base) =>
    isRelative(url.trim()) ? new URL(url.trim().replace(/^\/+/, ""), base).href : url;

  for (const link of root.querySelectorAll("a[href]")) {
    const href = link.getAttribute("href");
    link.setAttribute("href", /^#./.test(href) ? `#${readmeId(href.slice(1))}` : resolve(href, blobBase));
  }
  for (const attr of ["src", "poster"]) {
    for (const media of root.querySelectorAll(`[${attr}]`)) {
      media.setAttribute(attr, resolve(media.getAttribute(attr), rawBase));
    }
  }
  for (const media of root.querySelectorAll("[srcset]")) {
    const candidates = media.getAttribute("srcset").split(/,\s+/);
    media.setAttribute("srcset", candidates.map((c) => c.trim().replace(/^\S+/, (url) => resolve(url, rawBase))).join(", "));
  }
}

// GitHub alerts ("> [!WARNING]") have no Markdown equivalent in marked.
function labelAlerts(root) {
  for (const paragraph of root.querySelectorAll("blockquote > p:first-child")) {
    const text = paragraph.firstChild;
    const marker = text?.nodeType === window.Node.TEXT_NODE && text.data.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
    if (!marker) continue;
    const label = window.document.createElement("strong");
    label.textContent = `${marker[1][0].toUpperCase()}${marker[1].slice(1).toLowerCase()}:`;
    text.data = ` ${text.data.slice(marker[0].length)}`;
    paragraph.prepend(label);
  }
}

/**
 * Sanitize README HTML and fit it into a project page. Contributor READMEs can
 * carry raw <script>/<iframe>/onerror=/javascript: payloads (stored XSS).
 * `style` goes too: the site CSP has no style-src 'unsafe-inline' (#487), so
 * browsers ignore inline styles anyway.
 *
 * Safe to run on its own output: offline builds feed it the HTML already in the
 * committed pages.
 */
export function prepareReadmeHtml(html, owner, repo) {
  const root = DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_ATTR: ["style"],
    RETURN_DOM: true,
  });
  for (const h1 of root.querySelectorAll("h1")) {
    const h2 = window.document.createElement("h2");
    for (const { name, value } of h1.attributes) h2.setAttribute(name, value);
    h2.append(...h1.childNodes);
    h1.replaceWith(h2);
  }
  for (const el of root.querySelectorAll("[id]")) el.id = readmeId(el.id);
  for (const anchor of root.querySelectorAll("a[name]")) anchor.name = readmeId(anchor.name);
  addHeadingIds(root);
  rewriteUrls(root, owner, repo);
  labelAlerts(root);
  // READMEs sit below the fold on project pages.
  for (const img of root.querySelectorAll("img")) {
    img.setAttribute("loading", "lazy");
    img.setAttribute("decoding", "async");
  }
  return root.innerHTML;
}

export function renderReadme(markdown, owner, repo) {
  return prepareReadmeHtml(marked.parse(markdown), owner, repo);
}
