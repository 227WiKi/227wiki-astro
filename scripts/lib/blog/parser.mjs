import { hexoOrigin } from "../../../src/config/blog.ts";
import { parse } from "yaml";
import { decodeHtmlEntities, parseBody, webUrl } from "./html.mjs";

const text = value => typeof value === "string" ? value.trim() : "";
const names = value => (Array.isArray(value) ? value : [value]).flat().map(text).filter(Boolean);

function producerText(yaml, data, key, report, id) {
  const parsed = text(data[key]);
  const raw = yaml.match(new RegExp("^" + key + ":[ \\t]*(.*)$", "m"))?.[1].trim();
  // The scraper writes single-line visible text literally. Keep numeric/boolean spelling, hashtags and literal [].
  // The filename verifies the scraper's literal "mana-2026-07-17-null" title input.
  const literalNull = key === "title" && id === "d9859d1675b46ab3cc3e4e6d2d35d48d" && raw === "null";
  // A plain number or boolean spans the whole value, apart from a trailing " #..." that YAML reads as a comment.
  if (raw && (literalNull || typeof data[key] === "number" || typeof data[key] === "boolean" || raw === "[]" || /^#(?:\S|$)/.test(raw) ||
      (typeof data[key] === "string" && !/^['"|>]/.test(raw) && /\s#/.test(raw)))) {
    report("literal-" + key);
    return raw;
  }
  return parsed;
}

export function validDate(value) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const instant = new Date(value + "T00:00:00Z");
  return Number.isFinite(instant.valueOf()) && instant.toISOString().slice(0, 10) === value;
}

export function parsePost(id, source) {
  const issues = [];
  const report = (code, detail) => issues.push(detail === undefined ? { code } : { code, detail });
  const normalized = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const match = /^---[ \t]*\n([\s\S]*?)^---[ \t]*(?:\n|$)/m.exec(normalized);
  let data;
  try {
    if (!match || match.index !== 0) throw Error("missing frontmatter delimiter");
    data = parse(match[1]);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw Error("expected a YAML mapping");
  } catch (error) {
    report("frontmatter", error.message.split("\n")[0]);
    return { issues };
  }
  const title = decodeHtmlEntities(producerText(match[1], data, "title", report, id));
  const rawTitle = match[1].match(/^title:[ \t]*(.*)$/m)?.[1].trim() ?? "";
  const hasBlankTitle = Object.hasOwn(data, "title") && !title && (typeof data.title === "string" || (data.title === null && !rawTitle));
  const hasTitle = Boolean(title) || hasBlankTitle;
  const date = text(data.date);
  const explicitAuthor = decodeHtmlEntities(text(data.author));
  const tags = names(data.tags);
  const categoryAuthor = names(data.categories).filter(n => n !== "成员博客").at(-1);
  const author = explicitAuthor || (categoryAuthor ?? (tags.length === 1 ? tags[0] : undefined));
  const conflictingTags = author && !tags.includes(author) ? tags : [];
  const otherAuthorNames = explicitAuthor
    ? [...new Set([categoryAuthor, ...conflictingTags].filter(name => name !== undefined && name !== explicitAuthor))]
    : conflictingTags;
  if (otherAuthorNames.length) report("author-fields-disagree", [author, ...otherAuthorNames].join(" / "));
  const description = decodeHtmlEntities(producerText(match[1], data, "description", report));
  const coverValue = webUrl(data.cover, true);
  const cover = coverValue && !/^https?:\/\//i.test(coverValue) ? new URL(coverValue, hexoOrigin).href : coverValue;
  if (text(data.cover) && !cover) report("removed-cover", text(data.cover));
  if (cover && !cover.startsWith("https://res.227wiki.eu.org/archive/blog/")) report("non-archive-cover", cover);
  const body = normalized.slice(match[0].length);
  const { originalHtml, translatedHtml } = parseBody(body, report);
  const markedTranslated = data.translated === true || data.translated === "true";
  if (markedTranslated !== !!translatedHtml) report("translation-flag-mismatch");
  if (!originalHtml) report(body.trim() ? "no-valid-original" : "missing-body");
  if (!hasTitle) report("missing-title");
  else if (hasBlankTitle) report("empty-title");
  if (!validDate(date)) report("invalid-date", date);
  if (!author) report("missing-author");
  const validId = /^[0-9a-f]{32}$/.test(id);
  if (!validId) report("invalid-id", id);
  const post = validId && hasTitle && validDate(date) && author && originalHtml ? {
    id, title, date, author, otherAuthorNames, description: description || undefined,
    cover, originalHtml, translatedHtml,
  } : undefined;
  return { post, issues, author, markedTranslated, validTranslation: !!translatedHtml, hasCover: !!cover };
}
