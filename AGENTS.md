# Keystone Inspections prototype: instructions for AI coding agents

This project is a **prototype property inspection website** for a pretend business,
"Keystone Inspections". A **non-technical person** explores designs and wording by asking
you for changes, directly or through Linear requests built in GitHub Actions. Keep things
simple and safe for them.

## What's here

```
content/*.md            ALL the words on the site (one Markdown file per page, plus site.md for menu/footer/contact)
templates/*.html        The layout of each page, with data-copy markers saying which words go where
templates/partials/     The shared top menu (header.html) and footer (footer.html)
build.mjs               Puts the words into the templates and writes the finished pages below
index.html              BUILT: Home: hero, stats, services (with add-ons), how it works, testimonials, FAQ, call to action
book.html               BUILT: Short booking form (demo only, sends nothing)
shared/site.js          Runs the mobile menu, tabs, pop-up and demo form
shared/style-picker.js  🎨 Style picker (fonts, colours, borders). Every page loads it before </body>.
shared/analytics.js     Starts Amplitude analytics and tags events with the environment (local / testing / production)
shared/booking-stats.js 📊 Booking stats: bookings per 100 visits, counted in this browser only. Every page loads it.
.claude/skills/copy-changes/  Skill for changing words (read SKILL.md before any copy change)
```

## Rules

1. **Tailwind CSS only.** Every page loads Tailwind 4's browser build from the pinned CDN link
   already in each page. Don't add other CSS frameworks or component libraries.
2. **One build step, nothing to install.** `node build.mjs` is the only build: plain Node,
   no npm, bundlers or packages. It writes finished HTML pages (with the words already in
   them) to the project folder, and those built pages are committed, so they still open
   by double-clicking. **Never edit the built `*.html` files in the project folder**: edit
   `templates/` and `content/`, then run `node build.mjs` and commit the rebuilt pages too.
   `node build.mjs --check` fails if anything is broken or a built page is out of date.
3. **All copy comes from `content/`.** Never type words into the templates. Put the text in
   the matching `content/*.md` file and point at it with `data-copy="page.section.key"`
   (see the top of `build.mjs` for every marker and the Markdown format). Follow
   `.claude/skills/copy-changes/SKILL.md` for any wording change, and run
   `node build.mjs` before you finish.
4. **Shared menu and footer** live in `templates/partials/`, so change them in one place. Each
   template has `<div data-site-header></div>` and `<div data-site-footer></div>` where they go.
5. **Keep the 🎨 style picker** line on every page: `<script src="shared/style-picker.js"></script>`.
   It re-tints Tailwind's palette, so use `sky-*` for the main/brand colour and `slate-*`
   for text, backgrounds and borders, which lets the picker keep working.
6. **"Copy my choices" messages** come from the 🎨 picker (a list like "Main colour: #b8901c,
   Heading font: Playfair Display, Corner roundness: 16px"). Build that look into the site
   with Tailwind's own theme settings (an `@theme` block in a `<style type="text/tailwindcss">`
   in each template's head) rather than piling on overrides.
7. **New pages**: copy an existing template in `templates/`, give it its own `content/<page>.md`
   (its markers then start with `<page>.`), add it to `site.nav.links` in `content/site.md` if it
   belongs in the menu, and run `node build.mjs` to create the page.
8. **Alternative designs**: changes are normally made in place (every change goes through a
   pull request with a preview, so nothing is lost). If someone asks to see an alternative
   side by side, copy the template with a short descriptive name (e.g. `templates/index-dark.html`),
   build it, and say so.
9. **Amplitude analytics** lives in `shared/analytics.js`, loaded by two lines in each template's
   `<head>` (copy them into any new template). It tags every event with `environment`:
   `local`, `testing` (github.io) or `production`. `shared/site.js` sends a `Booking` event
   when the booking form is sent.
10. **It's a pretend business.** Keep the prototype banner, keep contact details obviously
   fake, and don't use real company names, logos or people.
11. **Explain in plain language.** When you finish, tell the person which page(s) changed,
    how to see it, and what's different, without jargon.
