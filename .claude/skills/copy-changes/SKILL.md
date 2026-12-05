---
name: copy-changes
description: How to change the words (copy) on the Keystone Inspections prototype site. Use for any request to reword, add, remove or reorder text, headings, buttons, prices, menu links, FAQs, testimonials, form labels or contact details, including Linear requests built in GitHub Actions. All copy lives in content/*.md, never in the HTML.
---

# Making copy changes

Every word on the site comes from the Markdown files in `content/`. `node build.mjs` puts
those words into the layouts in `templates/` and writes the finished pages (`index.html`,
`services.html`, ...) to the project folder. The templates contain only layout and Tailwind
classes, plus `data-copy` markers saying which piece of copy goes where.
**Change words in `content/`. Never edit the built `.html` pages in the project folder**
(the next build replaces them), and never type words into `templates/`.

## Where copy lives

| File | Shown on | Paths start with |
|---|---|---|
| `content/site.md` | every page: brand, prototype banner, top menu, footer, phone/email/hours | `site.` |
| `content/home.md` | `index.html` | `home.` |
| `content/services.md` | `services.html` | `services.` |
| `content/sample-report.md` | `sample-report.html` | `sample-report.` |
| `content/book.md` | `book.html` | `book.` |
| `content/seo.md` | not on the page: browser tab title, Google results, social sharing previews, `sitemap.xml`, `robots.txt` | `seo.` |

Page titles (the browser tab) and descriptions are in `content/seo.md` under `## pages`, one
section per page file (`### index`, `### services`, ...). The build warns when a title is over
60 characters or a description over 160, because Google cuts them short.

The file name is the first part of the path, and the headings and names give the rest.
In `home.md`, `title:` under `## hero` is `home.hero.title`. To find where some text lives,
grep `content/` for it. To see where it shows, grep `templates/` (including
`templates/partials/` for the menu and footer) for the path.

## The Markdown format

```markdown
# Home page (index.html)          <- a title for people, ignored

## hero                           <- a group: everything below it until the next ## heading
eyebrow: Same-day reports         <- one piece of text: home.hero.eyebrow
checklist:                        <- a list of short texts: home.hero.checklist
- Roof space, sub-floor and every room
- Termite and timber pest check

### items                         <- a group inside hero (### is one level deeper than ##)

#### - Pre-purchase inspection    <- one item of the list home.hero.items; the words after
title: Pre-purchase inspection       "- " are only a label for people
text: A full building and pest check...
```

- One piece of text per line. Everything after `name: ` is the text, exactly as written.
- A group's own `name:` lines must come **before** its sub-headings (a line after a
  sub-heading belongs to that sub-heading).
- `<!-- ... -->` is a note for people and is ignored.
- A yes/no setting such as `popular: yes` is on when it says anything but `no` or `false`
  (or is left out).

## Steps

1. **Find the text** in `content/` (search for a few words of it). If the request names
   a page section ("the FAQ", "the pricing cards", "the hero"), the headings are named after it.
2. **Edit only the text** after `name: ` or `- `. Keep the names, headings and their `#` levels.
3. **Lists**: for a list of short texts, add, remove or move `- ` lines. For a list of items
   (`### - Something` headings), copy a whole item (its heading and every line under it, down to
   the next heading at the same level), paste it and change its words. Delete a whole item to
   remove it, and move items to reorder. The page repeats its layout for each item
   automatically, so no template change is needed.
4. **Build** and fix anything it reports, then commit the rebuilt pages with your change:
   ```
   node build.mjs
   ```
   It fails (and writes nothing) on lines it can't read, paths a template uses that don't
   exist, and bad ratings. It warns about copy that no page shows. A warning after you add a
   new name means the template doesn't use it yet. `node build.mjs --check` also fails if a
   built page is out of date.

## Rules

- **Plain text only.** Text is inserted as-is, so HTML tags or Markdown formatting such as
  `**bold**` show literally. For a highlighted word, the content already splits it out
  (e.g. `title` + `titleHighlight`).
- **Ratings** in `sample-report.md` must be exactly `Pass`, `Monitor` or `Repair`
  (they pick the colour).
- **Never rename or delete a name or heading that a template uses** unless you also update the
  template's `data-copy` markers. The build will tell you if you got it wrong.
- **Prices, phone numbers and emails** are just copy. Change them in `content/`. `phoneHref`
  and `emailHref` must stay in step with `phone` and `email` (`tel:` digits only, `mailto:`).
- Write in Australian English, short and plain, matching the existing tone. It's a
  pretend business: keep contact details obviously fake (`.example` domain, `1300 000 000`).
- If the request needs **new text in a new place** (not just changed words), add it to the
  content file **and** a matching element to the template in `templates/`:
  - text: `<p data-copy="home.section.newName"></p>`
  - attribute: `data-copy-attr="placeholder:book.form.x.placeholder; href:site.nav.button.href"`
  - list: `<template data-copy-each="home.section.items"> ... <span data-copy=".title"></span> ... </template>`
    (inside a template, `.name` reads from the current item and `.` is the item itself)
  - show only if set: `data-copy-if=".popular"`
  The top of `build.mjs` lists every marker. A new page needs its own template in
  `templates/` and its own `content/<page>.md`.
- Don't change layout, colours or classes for a copy-only request.

## In GitHub Actions

When building a Linear request, also write the PR and summary files the workflow asks for.
In the summary, list the copy you changed as "before → after" in plain language so the
requester can check the wording without reading code.
