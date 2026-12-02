# Keystone Inspections prototype: instructions for AI coding agents

This project is a **prototype property inspection website** for a pretend business,
"Keystone Inspections". A **non-technical person** explores designs and wording by asking
you for changes, directly or through Linear requests built in GitHub Actions. Keep things
simple and safe for them.

## What's here

```
index.html              Home: hero, stats, services, how it works, pricing, report teaser, testimonials, FAQ, call to action
services.html           All services, add-ons table
sample-report.html      Sample inspection report: summary, tabs of findings, ratings pop-up
book.html               Booking form (demo only, sends nothing) and sidebar
content/*.js            ALL the words on the site (one file per page, plus site.js for menu/footer/contact)
shared/site.js          Adds the shared menu + footer, fills in the words, runs menu/tabs/pop-up/form
shared/style-picker.js  🎨 Style picker (fonts, colours, borders). Every page loads it before </body>.
.claude/skills/copy-changes/  Skill + checker for changing words (read SKILL.md before any copy change)
```

## Rules

1. **Tailwind CSS only.** Every page loads Tailwind 4's browser build from the pinned CDN link
   already in each page. Don't add other CSS frameworks or component libraries.
2. **No build tools.** No npm, bundlers or installs. Pages must open directly in the browser
   by double-clicking them. (That's why the config files are `.js` and not `.json`: browsers
   can't load JSON files from a double-clicked page.)
3. **All copy comes from `content/`.** Never type words into the HTML. Put the text in
   the matching `content/*.js` file and point at it with `data-copy="page.section.key"`
   (see the top of `shared/site.js` for every marker). Follow
   `.claude/skills/copy-changes/SKILL.md` for any wording change, and run
   `node .claude/skills/copy-changes/check-copy.mjs` before you finish.
4. **Shared menu and footer** live in `shared/site.js`, so change them in one place. Each page
   has `<div data-site-header></div>` and `<div data-site-footer></div>` where they go.
5. **Keep the 🎨 style picker** line on every page: `<script src="shared/style-picker.js"></script>`.
   It re-tints Tailwind's palette, so use `sky-*` for the main/brand colour and `slate-*`
   for text, backgrounds and borders, which lets the picker keep working.
6. **"Copy my choices" messages** come from the 🎨 picker (a list like "Main colour: #b8901c,
   Heading font: Playfair Display, Corner roundness: 16px"). Build that look into the site
   with Tailwind's own theme settings (an `@theme` block in a `<style type="text/tailwindcss">`
   in each page's head) rather than piling on overrides.
7. **New pages**: copy an existing page, give it its own `content/<page>.js`, load it before
   `shared/site.js`, and add it to `site.nav.links` in `content/site.js` if it belongs in the menu.
8. **Alternative designs**: changes are normally made in place (every change goes through a
   pull request with a preview, so nothing is lost). If someone asks to see an alternative
   side by side, make a copy with a short descriptive name (e.g. `index-dark.html`) and say so.
9. **It's a pretend business.** Keep the prototype banner, keep contact details obviously
   fake, and don't use real company names, logos or people.
10. **Explain in plain language.** When you finish, tell the person which page(s) changed,
    how to see it, and what's different, without jargon.
