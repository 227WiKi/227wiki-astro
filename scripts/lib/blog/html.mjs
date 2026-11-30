import { Marked } from "marked";
import { parseFragment, serialize, defaultTreeAdapter as tree } from "parse5";
import sanitize from "sanitize-html";

const markdown = new Marked({
  breaks: true,
  tokenizer: {
    // Member diaries use indentation, decorative ~~~~~ / ------- dividers, and kaomoji backticks
    // rather than Markdown code blocks or setext headings.
    code() { return undefined; },
    fences() { return undefined; },
    codespan() { return undefined; },
    lheading() { return undefined; },
    // GFM url autolink swallows trailing Japanese prose and HTML entities (&nbsp;, &gt;).
    // Match only ASCII URL characters (allowing serialized &amp; in query strings).
    url(src) {
      const match = /^(https?:\/\/(?:[A-Za-z0-9\-._~:/?#[\]@!$'()*+,;=%]|&amp;)+)/.exec(src);
      if (!match) return undefined;
      let raw = match[1];
      while (/[.,;:!?'"\])]$/u.test(raw)) {
        if (raw.endsWith(")") && (raw.match(/\(/g)?.length ?? 0) >= (raw.match(/\)/g)?.length ?? 0)) break;
        raw = raw.slice(0, -1);
      }
      const href = raw.replaceAll("&amp;", "&");
      if (!webUrl(href)) return undefined;
      return { type: "link", raw, text: href, href, tokens: [{ type: "text", raw: href, text: href }] };
    },
  },
  renderer: {
    // These diaries use repeated blank lines deliberately.
    space: ({ raw }) => "<br>".repeat(Math.max(0, raw.split("\n").length - 2)),
  },
});
// The page title owns the only h1. Body h1 is rendered as h2.
const blockTags = ["p", "div", "blockquote", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "pre"];
const renamedTags = { font: "span", h1: "h2" };
const alignment = /^(left|right|center|justify|start|end)$/;
const allowedTags = [...blockTags, "a", "img", "br", "hr", "b", "i", "em", "strong", "u", "s", "del",
  "small", "sup", "sub", "code", "span", "ruby", "rt", "rp", "figure", "figcaption"];
const blocked = ["script", "style", "textarea", "option", "iframe", "object", "embed", "svg", "math",
  "noscript", "template", "audio", "video", "canvas", "button", "select", "title", "head"];

export function decodeHtmlEntities(value) {
  if (typeof value !== "string") return "";
  if (!value.includes("&")) return value.replace(/\u00a0/g, " ").trim();
  // HTML5 RCDATA parsing decodes named/numeric entities while keeping tags like <script> as literal text.
  const fragment = parseFragment("<textarea>" + value.replace(/<\/textarea/gi, "&lt;/textarea") + "</textarea>");
  const textarea = fragment.childNodes[0];
  const decoded = (textarea?.childNodes ?? []).map(node => node.value ?? "").join("");
  return decoded.replace(/\u00a0/g, " ").trim();
}

export function webUrl(value, allowPath = false) {
  if (typeof value !== "string") return;
  const raw = value.trim();
  if (!raw || /[\x00-\x1f\x7f\\]/.test(raw)) return;
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      if (!url.username && !url.password) return raw;
    } catch { /* malformed host */ }
  } else if (allowPath && !/^(?:[a-z][a-z\d+.-]*:|\/\/|[?#])/i.test(raw)) {
    return raw;
  }
}

function* descend(node) {
  for (const child of node.childNodes ?? []) {
    yield child;
    if (!blocked.includes(child.tagName)) yield* descend(child);
  }
}
function withClass(node, name) {
  return node.attrs?.find(a => a.name === "class")?.value.split(/\s+/).includes(name);
}
function content(html, report) {
  const clean = sanitize(html, {
    allowedTags,
    allowedAttributes: { a: ["href", "title"], img: ["src", "srcset", "alt", "title", "loading", "decoding"], "*": ["style"] },
    allowedSchemes: ["https", "http"], allowProtocolRelative: false,
    allowedStyles: { "*": {
      "text-align": [alignment], "font-weight": [/^(bold|[6-9]00)$/], "font-style": [/^italic$/],
      "text-decoration": [/^(underline|line-through)$/],
    } },
    nonTextTags: blocked,
    transformTags: { "*": (tagName, attribs) => {
      if (["iframe", "embed", "object", "video", "audio", "svg"].includes(tagName)) report("removed-embed", tagName);
      if (tagName === "img") {
        // Body HTML is injected as-is, so deferred loading has to be set here.
        attribs.loading = "lazy";
        attribs.decoding = "async";
        if (attribs.srcset) {
          // Accept the simple absolute URL + optional width/density form. sanitize-html also
          // parses and checks the retained list. Ambiguous lists fall back to src.
          const candidates = attribs.srcset.split(",").map(item => item.trim().split(/\s+/));
          const valid = candidates.every(([url, descriptor, ...extra]) => webUrl(url) && !extra.length &&
            (descriptor === undefined || /^(?:[1-9]\d*w|(?:\d+(?:\.\d+)?|\.\d+)x)$/.test(descriptor)));
          if (!valid) {
            report("removed-srcset");
            delete attribs.srcset;
          } else {
            for (const [url] of candidates) if (!url.startsWith("https://res.227wiki.eu.org/archive/blog/")) report("non-archive-image", url);
          }
        }
        if (!webUrl(attribs.src)) {
          if (attribs.src || !attribs.srcset) report("removed-image", attribs.src ?? "(missing)");
          delete attribs.src;
        } else if (!attribs.src.startsWith("https://res.227wiki.eu.org/archive/blog/")) {
          report("non-archive-image", attribs.src);
        }
      }
      if (tagName === "a" && attribs.href && !webUrl(attribs.href)) {
        report("removed-link", attribs.href);
        delete attribs.href;
      }
      if (alignment.test(attribs.align ?? "")) attribs.style = (attribs.style ?? "") + ";text-align:" + attribs.align;
      return { tagName: renamedTags[tagName] ?? tagName, attribs };
    } },
    exclusiveFilter: frame => frame.tag === "img" && !frame.attribs.src && !frame.attribs.srcset,
  }).trim();
  // Count decoded visible text or a retained image, never markup, comments or layout whitespace.
  for (const node of descend(parseFragment(clean))) {
    if (node.tagName === "img" || (node.nodeName === "#text" && /[^\s\u200b-\u200f\ufeff]/u.test(node.value))) return clean;
  }
}

function renderMarkdown(text) {
  return markdown.parse(text, { async: false });
}

function renderLanguage(node) {
  if (!node) return;
  const inner = serialize(node);
  const rawBlock = /{%\s*raw\s*%}/.test(inner);
  const html = inner.replace(/{%\s*(?:endraw|raw)\s*%}/g, "").trim();
  // Earlier Hexo posts put Markdown (including images) directly inside the language div.
  // Preserve producer HTML as HTML. Render direct prose/Markdown before pairing image slots.
  if (!rawBlock && node.nodeName !== "#document-fragment" && !/^<(?:div|p|blockquote|pre|h[1-6])\b/i.test(html)) {
    return parseFragment(renderMarkdown(html));
  }
  return parseFragment(html);
}

// Source HTML is already block-structured. Run ordinary Markdown through marked before applying the same allowlist.
export function parseBody(body, report) {
  const isProducerHtml = /^\s*<div\b[^>]*\bclass=["'][^"']*\b(?:article-content-container|article-original-jp|article-translated-cn|blog_detail__main)\b/i.test(body);
  const root = parseFragment(isProducerHtml ? body : renderMarkdown(body));
  const nodes = [...descend(root)];
  const originals = nodes.filter(n => withClass(n, "article-original-jp"));
  const translations = nodes.filter(n => withClass(n, "article-translated-cn"));
  const wrapped = nodes.some(n => withClass(n, "article-content-container"));
  // One historical translation pass wrapped an existing bilingual article again.
  // An original nested in every other original is unambiguous. Sibling originals are not.
  const deepest = originals.at(-1);
  const uniqueOriginal = originals.every(n => n === deepest || [...descend(n)].includes(deepest));
  // A missing closing div can put one language inside the other. Detach both before serialization.
  for (const node of [...originals, ...translations]) tree.detachNode(node);
  let original = deepest;
  if (!original) {
    original = wrapped || translations.length
      ? [...descend(root)].find(n => withClass(n, "blog_detail__main")) : root;
  }
  if (originals.length > 1 || translations.length > 1 || (wrapped && (!originals.length || !translations.length))) {
    report("language-structure");
  }
  if (!uniqueOriginal) original = undefined;
  original = renderLanguage(original);
  const translation = translations.length === 1 ? renderLanguage(translations[0]) : undefined;
  if (translation && original) {
    const images = [...descend(original)].filter(n => n.tagName === "img");
    const placeholders = [...descend(translation)].filter(n => withClass(n, "nananiji-img-placeholder"));
    const translatedImages = [...descend(translation)].filter(n => n.tagName === "img");
    if ((placeholders.length || !translatedImages.length) && placeholders.length !== images.length) report("image-placeholder-count", images.length + "/" + placeholders.length);
    // Same positional correspondence as the Hexo theme. Surplus slots never create an image.
    placeholders.forEach((slot, i) => {
      if (images[i]) tree.insertBefore(slot.parentNode, tree.createElement("img", images[i].namespaceURI, images[i].attrs), slot);
      tree.detachNode(slot);
    });
  }
  function cleanLanguage(node) {
    if (!node) return;
    return content(serialize(node), report);
  }
  const originalHtml = cleanLanguage(original);
  const translatedHtml = cleanLanguage(translation);
  if (translation && !translatedHtml) report("empty-translation");
  return { originalHtml, translatedHtml };
}
