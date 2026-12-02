---
name: copy-changes
description: How to change the words (copy) on the Keystone Inspections prototype site. Use for any request to reword, add, remove or reorder text, headings, buttons, prices, menu links, FAQs, testimonials, form labels or contact details, including Linear requests built in GitHub Actions. All copy lives in content/*.js, never in the HTML.
---

# Making copy changes

Every word on the site comes from the config files in `content/`. The HTML pages contain
only layout and Tailwind classes, plus `data-copy` markers saying which piece of copy goes where.
**Change words in `content/`, not in the `.html` files.**

## Where copy lives

| File | Shown on | Namespace |
|---|---|---|
| `content/site.js` | every page: brand, prototype banner, top menu, footer, phone/email/hours | `site.` |
| `content/home.js` | `index.html` | `home.` |
| `content/services.js` | `services.html` | `services.` |
| `content/sample-report.js` | `sample-report.html` | `report.` |
| `content/book.js` | `book.html` | `book.` |

Each file sets one object, e.g. `SITE.home = { hero: { title: "..." } }`, so the path
`home.hero.title` is the hero heading. To find where some text lives, grep `content/` for
it. To see where it shows, grep the `.html` files (and `shared/site.js` for the menu and footer)
for the path.

## Steps

1. **Find the text** in `content/` (search for a few words of it). If the request names
   a page section ("the FAQ", "the pricing cards", "the hero"), the keys are named after it.
2. **Edit only the string values.** Keep the keys, quotes, commas and brackets valid
   JavaScript. Use straight double quotes `"..."` for values; an apostrophe inside is fine
   (`"you're"`), but a double quote inside must be written `\"`.
3. **Lists** (`[ ... ]`): to add an item, copy a whole `{ ... }` block from the same
   list, paste it after a comma and change its words. Delete a whole block to remove an
   item, and move blocks to reorder. The page repeats its layout for each item automatically, so
   no HTML change is needed.
4. **Run the checker** and fix anything it reports:
   ```
   node .claude/skills/copy-changes/check-copy.mjs
   ```
   It fails on broken syntax, paths a page uses that no longer exist, and bad ratings.
   It warns about copy that no page shows. A warning after you add a new key means the HTML
   doesn't use it yet.

## Rules

- **Plain text only.** Values are inserted as text, so HTML tags would show literally.
  For a highlighted word, the config already splits it out (e.g. `title` + `titleHighlight`).
- **Ratings** in `sample-report.js` must be exactly `Pass`, `Monitor` or `Repair`
  (they pick the colour).
- **Never rename or delete a key that a page uses** unless you also update the page's
  `data-copy` markers. The checker will tell you if you got it wrong.
- **Prices, phone numbers and emails** are just copy. Change them in the config. `phoneHref`
  and `emailHref` must stay in step with `phone` and `email` (`tel:` digits only, `mailto:`).
- Write in Australian English, short and plain, matching the existing tone. It's a
  pretend business: keep contact details obviously fake (`.example` domain, `1300 000 000`).
- If the request needs **new text in a new place** (not just changed words), add the key
  to the content file **and** a matching element to the page:
  - text: `<p data-copy="home.section.newKey"></p>`
  - attribute: `data-copy-attr="placeholder:book.form.x.placeholder; href:site.nav.button.href"`
  - list: `<template data-copy-each="home.section.items"> ... <span data-copy=".title"></span> ... </template>`
    (inside a template, `.key` reads from the current item and `.` is the item itself)
  - show only if true: `data-copy-if=".popular"`
  A new page needs its own `content/<page>.js`, loaded before `shared/site.js` (copy an existing page's
  `<script>` lines at the bottom).
- Don't change layout, colours or classes for a copy-only request.

## In GitHub Actions

When building a Linear request, also write the PR and summary files the workflow asks for.
In the summary, list the copy you changed as "before → after" in plain language so the
requester can check the wording without reading code.
