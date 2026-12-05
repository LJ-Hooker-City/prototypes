#!/usr/bin/env node
// =====================================================================
// PropCare Inspections: build the pages. No dependencies, nothing to install.
//
//   node build.mjs           checks the words and writes index.html, services.html, ...
//   node build.mjs --check   only checks: fails if anything is broken or a page is out of date
//
// It reads:
//   content/*.md            ALL the words (one file per page, plus site.md for menu/footer/contact)
//   templates/*.html        the layout of each page, with markers saying which words go where
//   templates/partials/     the shared top menu (header.html) and footer (footer.html)
// and writes one finished, plain HTML page per template into the project folder, with the
// words already in it, so pages open by double-clicking them and no words load at runtime.
// It also writes sitemap.xml and robots.txt for search engines, from content/seo.md.
//
// MARKERS IN THE TEMPLATES (the path is "<content file name>.<heading>.<name>"):
//   data-copy="home.hero.title"           puts that text inside the element
//   data-copy-attr="placeholder:book.form.name.placeholder; href:site.nav.button.href"
//                                         sets attributes (several, split by ;)
//   <template data-copy-each="home.faq.items"> ... </template>
//                                         repeats its contents once per list item.
//                                         Inside it, a path starting with "." is read
//                                         from the current item (".title"), and "."
//                                         alone is the item itself.
//   data-copy-if=".popular"               keeps the element only if that value is set
//                                         (and isn't "no" or "false")
//   data-copy-rating=".rating"            colours a badge by Pass / Monitor / Repair
//   data-copy-rating-border=".rating"     colours a left border the same way
//   <div data-site-header></div>          the shared top menu goes here
//   <div data-site-footer></div>          the shared footer goes here
//   <div data-seo-head></div>             (inside <head>) the page title, description, social
//                                         sharing tags and Google structured data, from
//                                         content/seo.md (templates/partials/seo-head.html)
//   data-nav-link                         menu link highlighted when it points at this page
//
// THE MARKDOWN FORMAT (see the note at the top of each content file):
//   # Title                  (ignored, just for people)
//   name: some text          one piece of text
//   name:                    a list of short texts, one "- " line each
//   - first
//   - second
//   ## section               a group of words; ### inside it, and so on
//   ### - Anything           one item of a repeated list (the words after "- " are just a label)
//   <!-- ... -->             notes for people, ignored
//   Text lines in a group must come before that group's own sub-headings.
// =====================================================================

import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const CHECK_ONLY = process.argv.includes("--check");
const RATINGS = {
  Pass:    { badge: "bg-emerald-100 text-emerald-800", border: "border-emerald-500" },
  Monitor: { badge: "bg-amber-100 text-amber-800",     border: "border-amber-500" },
  Repair:  { badge: "bg-rose-100 text-rose-800",       border: "border-rose-500" }
};
const errors = [];
const warnings = [];

// ---------- 1. Read the words from content/*.md ----------
function parseMarkdown(rel, ns, text) {
  // Blank out <!-- notes --> but keep their line breaks, so line numbers stay right.
  text = text.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ""));
  const root = { value: {} };
  let stack = [{ depth: 1, node: root, label: "the top of the file" }];
  let openList = null; // the "name:" list that "- " lines are added to
  const fail = (n, msg) => errors.push(`${rel}:${n}  ${msg}`);

  // A group decides on first use whether it holds named words {} or repeated items [].
  function asObject(entry, n) {
    if (entry.node.value === null) entry.node.value = {};
    if (Array.isArray(entry.node.value)) { fail(n, `"${entry.label}" holds "### - item" headings, so it can't also have its own text or named sections`); return null; }
    return entry.node.value;
  }

  text.split("\n").forEach((raw, i) => {
    const n = i + 1, line = raw.trim();
    if (!line) return;
    let m;
    if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      openList = null;
      const depth = m[1].length, title = m[2].trim();
      if (depth === 1) { stack = [stack[0]]; return; }
      while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop();
      const parent = stack[stack.length - 1];
      if (parent.depth !== depth - 1) { fail(n, `heading "${line}" skips a level (it needs a heading with ${"#".repeat(depth - 1)} above it)`); stack.push({ depth, node: { value: {} }, label: title }); return; }
      const node = { value: null, line: n, label: title };
      if (title.startsWith("-")) {
        if (parent.node.value === null) parent.node.value = [];
        if (!Array.isArray(parent.node.value)) fail(n, `"${line}" is a list item, but "${parent.label}" already has text or named sections`);
        else { node.value = {}; parent.node.value.push(node); }
      } else if (!/^[A-Za-z][\w-]*$/.test(title)) {
        fail(n, `heading "${line}" should be a single name like "## hero", or a list item like "### - Something"`);
      } else {
        const obj = asObject(parent, n);
        if (obj && title in obj) fail(n, `"${title}" appears twice in "${parent.label}"`);
        else if (obj) obj[title] = node;
      }
      stack.push({ depth, node, label: title });
    } else if ((m = line.match(/^([A-Za-z][\w-]*):(?:\s+(.*))?$/))) {
      const obj = asObject(stack[stack.length - 1], n);
      if (!obj) return;
      const [, key, value] = m;
      if (key in obj) { fail(n, `"${key}" appears twice in "${stack[stack.length - 1].label}"`); return; }
      if (value === undefined || value.trim() === "") { openList = []; obj[key] = { value: openList, line: n }; }
      else { openList = null; obj[key] = { value: value.trim(), line: n }; }
    } else if ((m = line.match(/^[-*]\s+(.*)$/))) {
      if (!openList) fail(n, `"${line}" is a list line, but it isn't under a "name:" line`);
      else openList.push({ value: m[1].trim(), line: n });
    } else {
      fail(n, `don't know what to do with "${line}". Text needs a name in front of it, like "title: ${line}"`);
    }
  });

  // Turn the parsed tree into plain values, and remember every piece of text.
  function plain(node, path) {
    const v = node.value;
    if (v === null) { errors.push(`${rel}:${node.line || 1}  "${node.label || ns}" has nothing under it`); return {}; }
    if (typeof v === "string") { leaves.set(path, { used: false, where: `${rel}:${node.line}` }); return v; }
    if (Array.isArray(v)) return v.map((x, i) => plain(x, `${path}.${i}`));
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x, `${path}.${k}`)]));
  }
  return plain(root, ns);
}

const leaves = new Map(); // "home.hero.title" -> { used, where }
const SITE = {};
for (const file of readdirSync(join(ROOT, "content")).filter((f) => f.endsWith(".md")).sort()) {
  const ns = basename(file, ".md");
  SITE[ns] = parseMarkdown(`content/${file}`, ns, readFileSync(join(ROOT, "content", file), "utf8"));
}

// ---------- 2. Read the templates (a small HTML reader, enough for these pages) ----------
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const RAW = new Set(["script", "style"]);

function parseHtml(rel, text) {
  const lineAt = (i) => text.slice(0, i).split("\n").length;
  const root = { type: "root", children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<![^>]*>|<(\/?)([a-zA-Z][\w-]*)((?:\s[^<>]*?)?)\s*(\/?)>/g;
  let last = 0, m;
  const addText = (t) => { if (t) stack[stack.length - 1].children.push({ type: "text", text: t }); };
  while ((m = re.exec(text))) {
    addText(text.slice(last, m.index));
    last = re.lastIndex;
    const top = stack[stack.length - 1];
    if (!m[2]) { top.children.push({ type: "raw", text: m[0] }); continue; } // comment or doctype
    const [, closing, tag, attrText] = m, name = tag.toLowerCase(), line = lineAt(m.index);
    if (closing) {
      if (top.name !== name) { errors.push(`${rel}:${line}  </${name}> doesn't match the open <${top.name || "nothing"}>`); continue; }
      stack.pop();
      continue;
    }
    const attrs = [...attrText.matchAll(/([^\s="'\/]+)(?:\s*=\s*"([^"]*)")?/g)].map((a) => [a[1], a[2] ?? null]);
    const el = { type: "el", name, attrs, children: [], file: rel, line };
    top.children.push(el);
    if (RAW.has(name)) {
      const end = text.toLowerCase().indexOf(`</${name}>`, last);
      el.children.push({ type: "text", text: text.slice(last, end), raw: true });
      last = end + name.length + 3;
      re.lastIndex = last;
    } else if (!VOID.has(name) && !m[4]) stack.push(el);
  }
  addText(text.slice(last));
  if (stack.length > 1) errors.push(`${rel}  <${stack[stack.length - 1].name}> (line ${stack[stack.length - 1].line}) is never closed`);
  return root.children;
}

// ---------- 3. Fill in the words ----------
const getAttr = (el, n) => { const a = el.attrs.find((x) => x[0] === n); return a ? (a[1] ?? "") : null; };
const hasAttr = (el, n) => el.attrs.some((x) => x[0] === n);
const setAttr = (el, n, v) => { const a = el.attrs.find((x) => x[0] === n); if (a) a[1] = v; else el.attrs.push([n, v]); };
const dropAttr = (el, n) => { el.attrs = el.attrs.filter((x) => x[0] !== n); };
const addClass = (el, c) => setAttr(el, "class", [getAttr(el, "class"), c].filter(Boolean).join(" "));
const clone = (node) => JSON.parse(JSON.stringify(node));

// item = { v, p } for the current list item (value and its path), or null at the top level.
function lookup(path, item) {
  let base = SITE, rest = path.trim(), prefix = "";
  if (rest.startsWith(".")) {
    if (!item) return { error: `"${path}" starts with "." but isn't inside a <template data-copy-each>` };
    base = item.v; prefix = item.p; rest = rest.slice(1);
    if (!rest) return { v: base, p: prefix };
  }
  let v = base;
  for (const key of rest.split(".")) v = v == null ? undefined : v[key];
  return { v, p: prefix ? `${prefix}.${rest}` : rest };
}
function markUsed(path, value) {
  if (value && typeof value === "object") for (const k of Object.keys(value)) markUsed(`${path}.${k}`, value[k]);
  else if (leaves.has(path)) leaves.get(path).used = true;
}
const truthy = (v) => v != null && !(typeof v === "string" && ["", "no", "false"].includes(v.trim().toLowerCase()));

function textAt(el, path, item, what) {
  const at = `${el.file}:${el.line}`, r = lookup(path, item);
  if (r.error) { errors.push(`${at}  ${r.error}`); return null; }
  if (r.v == null) { errors.push(`${at}  ${what} "${path}" has no text (looked for ${r.p}). Add it to content/${r.p.split(".")[0]}.md`); return null; }
  if (typeof r.v === "object") { errors.push(`${at}  ${what} "${path}" points at a group or list, not a piece of text (${r.p})`); return null; }
  markUsed(r.p, r.v);
  return r.v;
}

// Removes the line break and indent before a dropped element, so it leaves no blank line.
function trimTrailingSpace(out) {
  if (out.length && out[out.length - 1].type === "text") out[out.length - 1] = { type: "text", text: out[out.length - 1].text.replace(/\n[ \t]*$/, "") };
}

// Returns the nodes that replace `nodes`, with every marker filled in and removed.
function fill(nodes, item, ctx) {
  const out = [];
  for (const node of nodes) {
    if (node.type === "raw" && node.text.startsWith("<!-- Template:")) { trimTrailingSpace(out); continue; } // note for template editors only
    if (node.type !== "el") { out.push(node); continue; }
    const el = node, at = `${el.file}:${el.line}`;

    if (hasAttr(el, "data-site-header") || hasAttr(el, "data-site-footer")) {
      out.push(...fill(clone(hasAttr(el, "data-site-header") ? ctx.header : ctx.footer), item, ctx));
      continue;
    }
    if (hasAttr(el, "data-seo-head")) {
      ctx.seoUsed = true;
      if (ctx.seo) out.push(...fill(clone(seoHead), { v: ctx.seo.item, p: `seo.pages.${ctx.seo.key}` }, ctx));
      continue;
    }
    if (hasAttr(el, "data-seo-jsonld")) {
      dropAttr(el, "data-seo-jsonld");
      if (!ctx.seo) continue;
      el.children = [{ type: "text", text: ctx.seo.jsonld, raw: true }];
      out.push(el);
      continue;
    }
    if (hasAttr(el, "data-copy-if")) {
      const r = lookup(getAttr(el, "data-copy-if"), item);
      if (r.error) errors.push(`${at}  ${r.error}`);
      if (r.p && r.v != null) markUsed(r.p, r.v);
      if (!truthy(r.v)) { trimTrailingSpace(out); continue; }
      dropAttr(el, "data-copy-if");
    }
    if (el.name === "template" && hasAttr(el, "data-copy-each")) {
      const path = getAttr(el, "data-copy-each"), r = lookup(path, item);
      if (r.error) errors.push(`${at}  ${r.error}`);
      else if (!Array.isArray(r.v)) errors.push(`${at}  data-copy-each="${path}" should be a list (looked for ${r.p})`);
      else r.v.forEach((v, n) => out.push(...fill(clone(el.children), { v, p: `${r.p}.${n}` }, ctx)));
      continue;
    }
    if (hasAttr(el, "data-copy")) {
      const v = textAt(el, getAttr(el, "data-copy"), item, "data-copy");
      el.children = [{ type: "text", text: v == null ? `⚠ missing copy: ${getAttr(el, "data-copy")}` : v, escape: true }];
      dropAttr(el, "data-copy");
    }
    if (hasAttr(el, "data-copy-attr")) {
      for (const pair of getAttr(el, "data-copy-attr").split(";")) {
        const i = pair.indexOf(":"); if (i < 0) continue;
        const name = pair.slice(0, i).trim(), v = textAt(el, pair.slice(i + 1).trim(), item, `data-copy-attr "${name}:"`);
        if (v != null) setAttr(el, name, escAttr(v));
      }
      dropAttr(el, "data-copy-attr");
    }
    for (const [attr, kind] of [["data-copy-rating", "badge"], ["data-copy-rating-border", "border"]]) {
      if (!hasAttr(el, attr)) continue;
      const r = lookup(getAttr(el, attr), item);
      if (r.error) errors.push(`${at}  ${r.error}`);
      else if (!RATINGS[r.v]) errors.push(`${at}  ${r.p} is "${r.v}" but a rating must be one of ${Object.keys(RATINGS).join(", ")}`);
      else { markUsed(r.p, r.v); addClass(el, RATINGS[r.v][kind]); }
      dropAttr(el, attr);
    }
    if (hasAttr(el, "data-nav-link")) {
      if (getAttr(el, "href") === ctx.page) addClass(el, "text-sky-600");
      dropAttr(el, "data-nav-link");
    }
    el.children = fill(el.children, item, ctx);
    out.push(el);
  }
  return out;
}

// ---------- 4. Write the finished pages ----------
const escText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => escText(s).replace(/"/g, "&quot;");
function render(nodes) {
  return nodes.map((n) => {
    if (n.type === "raw") return n.text;
    if (n.type === "text") return n.escape ? escText(n.text) : n.text;
    const attrs = n.attrs.map(([k, v]) => (v === null ? ` ${k}` : ` ${k}="${v}"`)).join("");
    return `<${n.name}${attrs}>` + (VOID.has(n.name) ? "" : `${render(n.children)}</${n.name}>`);
  }).join("");
}

// ---------- 4b. Search engines and social sharing (content/seo.md) ----------
const SEO = SITE.seo && typeof SITE.seo === "object" ? SITE.seo : {};
const SEO_SITE = SEO.site || {};
const seoErr = (msg) => errors.push(`content/seo.md  ${msg}`);
if (!SITE.seo) seoErr(`is missing. It holds every page's title and description, so put it back`);
let siteUrl = "";
if (typeof SEO_SITE.url !== "string" || !/^https?:\/\/[^\s]+$/.test(SEO_SITE.url)) seoErr(`site.url should be the site's full web address, like https://www.example.com/`);
else siteUrl = SEO_SITE.url.endsWith("/") ? SEO_SITE.url : SEO_SITE.url + "/";
for (const key of ["name", "language", "locale", "robots"]) if (!truthy(SEO_SITE[key])) seoErr(`site.${key} is missing`);
for (const key of ["url", "language"]) markUsed(`seo.site.${key}`, SEO_SITE[key]); // used in the sitemap and structured data
const absUrl = (path) => (/^https?:\/\//.test(path) ? path : siteUrl + path.replace(/^\.?\//, ""));
const pageUrl = (file) => (file === "index.html" ? siteUrl : siteUrl + file);

// A setting from the page's own section, else from "## site". Returns its text (and marks it used).
function seoPick(page, pageKey, name) {
  for (const [v, path] of [[page[name], `seo.pages.${pageKey}.${name}`], [SEO_SITE[name], `seo.site.${name}`]]) {
    if (truthy(v) && typeof v === "string") { markUsed(path, v); return v; }
  }
  return null;
}

function seoFor(file) {
  const key = basename(file, ".html");
  const page = SEO.pages && SEO.pages[key];
  if (!page || typeof page !== "object" || Array.isArray(page)) {
    seoErr(`has no section for ${file}. Add "### ${key}" with a title: and description: under "## pages"`);
    return null;
  }
  for (const name of ["title", "description"]) if (typeof page[name] !== "string") seoErr(`pages.${key}.${name} is missing`);
  if (typeof page.title === "string" && page.title.length > 60) warnings.push(`content/seo.md  pages.${key}.title is ${page.title.length} characters, so Google may cut it short (aim for 60 or fewer)`);
  if (typeof page.description === "string" && page.description.length > 160) warnings.push(`content/seo.md  pages.${key}.description is ${page.description.length} characters, so Google may cut it short (aim for 160 or fewer)`);
  const image = seoPick(page, key, "image");
  const item = {
    ...page,
    url: pageUrl(file),
    robots: seoPick(page, key, "robots") || "index, follow",
    socialTitle: seoPick(page, key, "socialTitle") || page.title,
    socialDescription: seoPick(page, key, "socialDescription") || page.description,
    image: image ? absUrl(image) : null,
    imageAlt: image ? seoPick(page, key, "imageAlt") : null,
    twitterCard: image ? "summary_large_image" : "summary"
  };
  return { key, item, indexed: !/noindex/i.test(item.robots), jsonld: jsonLd(item) };
}

// Google's structured data (schema.org JSON-LD) for one page: the website, the business and the page.
function jsonLd(item) {
  const b = SEO.business && typeof SEO.business === "object" ? SEO.business : null;
  const text = (v) => (truthy(v) && typeof v === "string" ? v : undefined);
  const list = (v) => (Array.isArray(v) && v.length ? v : typeof v === "string" ? [v] : undefined);
  const contact = (SITE.site && SITE.site.contact) || {};
  if (b) markUsed("seo.business", b);
  const address = b && (b.street || b.suburb || b.state || b.postcode || b.country) ? {
    "@type": "PostalAddress", streetAddress: text(b.street), addressLocality: text(b.suburb),
    addressRegion: text(b.state), postalCode: text(b.postcode), addressCountry: text(b.country)
  } : undefined;
  const graph = [
    { "@type": "WebSite", "@id": `${siteUrl}#website`, url: siteUrl, name: text(SEO_SITE.name), inLanguage: text(SEO_SITE.language) },
    b && {
      "@type": text(b.type) || "LocalBusiness", "@id": `${siteUrl}#business`, name: text(b.name) || text(SEO_SITE.name),
      description: text(b.description), url: siteUrl, telephone: text(b.telephone) || text(contact.phone),
      email: text(b.email) || text(contact.email), image: item.image || undefined, logo: b.logo ? absUrl(b.logo) : undefined,
      priceRange: text(b.priceRange), address, areaServed: list(b.areaServed), openingHours: list(b.openingHours), sameAs: list(b.sameAs)
    },
    {
      "@type": "WebPage", "@id": `${item.url}#webpage`, url: item.url, name: item.title, description: item.description,
      inLanguage: text(SEO_SITE.language), isPartOf: { "@id": `${siteUrl}#website` }, about: b ? { "@id": `${siteUrl}#business` } : undefined,
      primaryImageOfPage: item.image ? { "@type": "ImageObject", url: item.image } : undefined
    }
  ].filter(Boolean);
  // "<" is written as < so no text can close the <script> early.
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(/</g, "\\u003c");
  return "\n" + json.replace(/^/gm, "  ") + "\n  ";
}

const escXml = (s) => escAttr(s).replace(/'/g, "&apos;");
function sitemap(seoPages) {
  const urls = seoPages.filter((p) => p.indexed).map((p) => `  <url><loc>${escXml(p.item.url)}</loc></url>\n`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Built by build.mjs from content/seo.md. Pages whose robots setting says "noindex" are left out. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`;
}
const robotsTxt = () => `# Built by build.mjs from content/seo.md. Which pages search engines list is set by\n# each page's robots setting there; this file only points them at the sitemap.\nUser-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`;

const header = parseHtml("templates/partials/header.html", readFileSync(join(ROOT, "templates/partials/header.html"), "utf8"));
const footer = parseHtml("templates/partials/footer.html", readFileSync(join(ROOT, "templates/partials/footer.html"), "utf8"));
const seoHead = parseHtml("templates/partials/seo-head.html", readFileSync(join(ROOT, "templates/partials/seo-head.html"), "utf8").trimEnd());
const pages = [], seoPages = [];
for (const page of readdirSync(join(ROOT, "templates")).filter((f) => f.endsWith(".html")).sort()) {
  const rel = `templates/${page}`;
  const nodes = parseHtml(rel, readFileSync(join(ROOT, rel), "utf8"));
  const seo = seoFor(page);
  if (seo) seoPages.push(seo);
  const ctx = { page, header, footer, seo };
  const filled = fill(nodes, null, ctx);
  if (!ctx.seoUsed) errors.push(`${rel}  needs <div data-seo-head></div> inside <head> (it adds the page title, description and search engine tags)`);
  const banner = `<!-- Built by build.mjs from ${rel} and the words in content/*.md. Don't edit this file: edit those, then run  node build.mjs -->`;
  const doctype = filled.findIndex((n) => n.type === "raw" && /^<!doctype/i.test(n.text));
  filled.splice(doctype + 1, 0, { type: "text", text: "\n" }, { type: "raw", text: banner });
  pages.push({ page, html: render(filled) });
}
pages.push({ page: "sitemap.xml", html: sitemap(seoPages) }, { page: "robots.txt", html: robotsTxt() });

// ---------- 5. Report ----------
for (const [path, { used, where }] of leaves) if (!used) warnings.push(`${where}  ${path} is never shown on a page`);
if (warnings.length) console.log(`Warnings (${warnings.length}):\n` + warnings.map((w) => `  - ${w}`).join("\n") + "\n");
if (errors.length) {
  console.log(`❌ ${errors.length} problem(s), so no pages were written:\n` + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
const stale = pages.filter(({ page, html }) => !existsSync(join(ROOT, page)) || readFileSync(join(ROOT, page), "utf8") !== html);
if (CHECK_ONLY) {
  if (stale.length) {
    console.log(`❌ ${stale.map((p) => p.page).join(", ")} ${stale.length === 1 ? "is" : "are"} out of date. Run  node build.mjs  and commit the result.`);
    process.exit(1);
  }
  console.log(`✅ Check passed: ${leaves.size} pieces of copy, ${pages.length - 2} pages, sitemap.xml and robots.txt up to date.`);
} else {
  for (const { page, html } of stale) writeFileSync(join(ROOT, page), html);
  console.log(`✅ Built ${pages.length - 2} pages, sitemap.xml and robots.txt from ${leaves.size} pieces of copy` + (stale.length ? ` (updated: ${stale.map((p) => p.page).join(", ")}).` : " (no changes)."));
}
