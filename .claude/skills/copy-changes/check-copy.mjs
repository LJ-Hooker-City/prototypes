#!/usr/bin/env node
// Checks the site's words (copy) are wired up correctly. No dependencies.
//
//   node .claude/skills/copy-changes/check-copy.mjs
//
// It checks that:
//   - every file in content/ loads (no missing quotes, commas or brackets),
//   - every data-copy / data-copy-attr / data-copy-each path used by the pages
//     (and by the shared menu/footer in shared/site.js) exists in the config,
//   - each page loads the content files its words come from,
//   - ratings are one of Pass, Monitor, Repair.
// Copy in the config that no page shows is listed as a warning (not a failure).
// Exits with code 1 if anything is broken.

import { readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RATINGS = ["Pass", "Monitor", "Repair"];
const errors = [];
const warnings = [];

// ---------- 1. Load the content files ----------
const sandbox = {};
sandbox.window = sandbox; // like a browser: window.SITE and SITE are the same thing
vm.createContext(sandbox);
const namespaceFile = {}; // "home" -> "content/home.js"
for (const file of readdirSync(join(ROOT, "content")).filter((f) => f.endsWith(".js")).sort()) {
  const rel = `content/${file}`;
  const before = new Set(Object.keys(sandbox.window.SITE || {}));
  try {
    vm.runInContext(readFileSync(join(ROOT, rel), "utf8"), sandbox, { filename: rel });
  } catch (e) {
    const where = (e.stack || "").split("\n").find((l) => l.includes(rel)) || rel;
    errors.push(`${rel} could not be read: ${e.message}\n      near ${where.trim()}\n      (usually a missing quote, comma or bracket)`);
    continue;
  }
  for (const ns of Object.keys(sandbox.window.SITE || {})) if (!before.has(ns)) namespaceFile[ns] = rel;
}
if (errors.length) {
  console.log(`❌ A content file is broken, so nothing else was checked:\n` + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
const SITE = sandbox.window.SITE || {};

// ---------- 2. Collect every piece of copy, so unused ones can be reported ----------
const leaves = new Map(); // "home.hero.title" -> used?
(function walk(v, path) {
  if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], path ? `${path}.${k}` : k);
  else leaves.set(path, false);
})(SITE, "");
function markUsed(path, value) {
  if (value && typeof value === "object") {
    for (const k of Object.keys(value)) markUsed(`${path}.${k}`, value[k]);
  } else if (leaves.has(path)) leaves.set(path, true);
}

// ---------- 3. Read the pages ----------
function lookup(path, item) {
  let base = SITE, rest = path.trim(), prefix = "";
  if (rest.startsWith(".")) {
    if (!item) return { error: `"${path}" starts with "." but is not inside a <template data-copy-each>` };
    base = item.v; prefix = item.p; rest = rest.slice(1);
    if (!rest) return { v: base, p: prefix };
  }
  let v = base;
  for (const key of rest.split(".")) v = v == null ? undefined : v[key];
  return { v, p: prefix ? `${prefix}.${rest}` : rest };
}

function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w-]+)\s*=\s*"([^"]*)"/g)) out[m[1]] = m[2];
  for (const m of tag.matchAll(/\s(data-[\w-]+)(?=[\s>\/]|$)/g)) if (!(m[1] in out)) out[m[1]] = "";
  return out;
}

function checkSource(rel, text, isScript) {
  if (isScript) text = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  text = text.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " "));
  const lineOf = (i) => text.slice(0, i).split("\n").length;
  const namespaces = new Set();
  let stack = [[null]]; // each level: the list items in scope ({v, p}), null = top level

  function each(path, fn) {
    for (const item of stack[stack.length - 1]) fn(lookup(path, item), item);
  }

  for (const m of text.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^<>]*)>/g)) {
    const [, closing, name, rest] = m;
    const at = `${rel}:${lineOf(m.index)}`;
    if (closing) { if (name === "template" && stack.length > 1) stack.pop(); continue; }
    const a = attrs(rest);
    const note = (p) => { if (!p.trim().startsWith(".")) namespaces.add(p.trim().split(".")[0]); };

    if ("data-copy-if" in a) {
      note(a["data-copy-if"]);
      each(a["data-copy-if"], (r) => { if (r.p) markUsed(r.p, r.v); });
    }
    if ("data-copy" in a) {
      const path = a["data-copy"]; note(path);
      each(path, (r) => {
        if (r.error) errors.push(`${at}  ${r.error}`);
        else if (r.v == null) errors.push(`${at}  data-copy="${path}" has no text (looked for ${r.p})`);
        else if (typeof r.v === "object") errors.push(`${at}  data-copy="${path}" points at a group or list, not a piece of text (${r.p})`);
        else markUsed(r.p, r.v);
      });
    }
    if ("data-copy-attr" in a) {
      for (const pair of a["data-copy-attr"].split(";")) {
        const i = pair.indexOf(":"); if (i < 0) continue;
        const attr = pair.slice(0, i).trim(), path = pair.slice(i + 1).trim(); note(path);
        each(path, (r) => {
          if (r.error) errors.push(`${at}  ${r.error}`);
          else if (r.v == null || typeof r.v === "object") errors.push(`${at}  data-copy-attr "${attr}:${path}" has no text (looked for ${r.p})`);
          else markUsed(r.p, r.v);
        });
      }
    }
    for (const ratingAttr of ["data-copy-rating", "data-copy-rating-border"]) {
      if (!(ratingAttr in a)) continue;
      each(a[ratingAttr], (r) => {
        if (r.error) errors.push(`${at}  ${r.error}`);
        else if (!RATINGS.includes(r.v)) errors.push(`${at}  ${r.p} is "${r.v}" but a rating must be one of ${RATINGS.join(", ")}`);
        else markUsed(r.p, r.v);
      });
    }
    if (name === "template" && "data-copy-each" in a) {
      const path = a["data-copy-each"]; note(path);
      const items = [];
      each(path, (r) => {
        if (r.error) errors.push(`${at}  ${r.error}`);
        else if (!Array.isArray(r.v)) errors.push(`${at}  data-copy-each="${path}" should be a list [ ... ] (looked for ${r.p})`);
        else r.v.forEach((v, n) => items.push({ v, p: `${r.p}.${n}` }));
      });
      stack.push(items);
    }
  }
  return namespaces;
}

const sharedNamespaces = checkSource("shared/site.js", readFileSync(join(ROOT, "shared/site.js"), "utf8"), true);
for (const file of readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort()) {
  const html = readFileSync(join(ROOT, file), "utf8");
  const used = checkSource(file, html, false);
  if (html.includes("data-site-header") || html.includes("data-site-footer")) sharedNamespaces.forEach((n) => used.add(n));
  const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
  for (const ns of used) {
    const needed = namespaceFile[ns];
    if (!needed) errors.push(`${file}  uses "${ns}.…" but no file in content/ defines SITE.${ns}`);
    else if (!scripts.includes(needed)) errors.push(`${file}  uses "${ns}.…" but doesn't load <script src="${needed}">`);
  }
  const siteJs = scripts.indexOf("shared/site.js");
  if (siteJs < 0) errors.push(`${file}  doesn't load <script src="shared/site.js">, so no words will show`);
  else scripts.forEach((s, i) => { if (s.startsWith("content/") && i > siteJs) errors.push(`${file}  loads ${s} after shared/site.js; content files must come first`); });
}

// ---------- 4. Report ----------
for (const [path, used] of leaves) if (!used) warnings.push(`${path} is in the config but no page shows it`);
if (warnings.length) console.log(`Warnings (${warnings.length}):\n` + warnings.map((w) => `  - ${w}`).join("\n") + "\n");
if (errors.length) {
  console.log(`❌ ${errors.length} problem(s) with the copy:\n` + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✅ Copy check passed: ${leaves.size} pieces of copy across ${Object.keys(namespaceFile).length} content files.`);
