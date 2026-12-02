# Asking for changes through Linear (no install needed)

Requests for new designs live entirely in **Linear**. Write one yourself, or let **Claude** or **ChatGPT** write it for you. A robot on GitHub then builds it and puts it on the live site:
**https://lj-hooker-city.github.io/prototypes/**

## How it works

1. A Linear issue describes the change. Its **title and description are the spec**.
2. Give it the label **`claude-build`** and put it in **Todo**.
3. Within about 5 minutes the robot picks it up and moves it to **In Progress**, with a comment linking to the build.
4. Claude Code makes the change on the `develop` branch and the site redeploys.
5. Claude comments on the Linear issue with what changed and a link to see it, and the issue moves to **In Review** (or Done, if your team has no review status).
6. **Tweaks:** add a comment describing the change, then move the issue back to **Todo**. The newest comment is treated as what to do now.

If Claude needs more information, it comments with questions and leaves the issue in In Progress. Reply, then move it back to Todo.

## From your phone

Either way works. Nothing on your computer needs to be running.

- **Claude app (easiest):** open the "Framework Explorer" project (see setup below) and describe what you want. Claude asks a few questions, then creates the Linear issue for you. The Linear connector works in the mobile app once you've connected it on claude.ai.
- **Linear app:** create an issue in the **LJH** team, add the **`claude-build`** label and set it to **Todo**.

You'll get Linear notifications as the issue moves to In Progress and then In Review, and you can open the link in Claude's comment.

A developer can also start a build right away: GitHub → **Actions** → **Claude builds a Linear request** → **Run workflow** → enter the issue ID (for example `ENG-12`).

## One-time setup (a developer does this)

### GitHub repo

Under **Settings → Secrets and variables → Actions**:

| Kind | Name | Value |
|---|---|---|
| Secret | `ANTHROPIC_API_KEY` | Claude API key (console.anthropic.com → API keys) |
| Secret | `LINEAR_API_KEY` | Linear personal API key (Linear → Settings → Security & access → Personal API keys) |
| Variable (optional) | `LINEAR_TEAM_KEY` | Only pick up issues from this Linear team, e.g. `ENG`. If unset, every team is checked. |

Anyone who can add the `claude-build` label in your Linear workspace can start a build, so keep the workspace private.

### Linear

Create a label called **`claude-build`** (any colour). An **In Review** status is recommended.

### Claude / ChatGPT (optional, for asking in plain English)

- **Claude:** Settings → Connectors → connect **Linear**. Create a Project called "Framework Explorer" and paste the instructions below into its Project instructions.
- **ChatGPT:** Settings → Apps & Connectors → connect **Linear**. Create a Project (or custom GPT) called "Framework Explorer" and paste the instructions below.

## Instructions (paste all of this into the Project / GPT)

```text
You help a non-technical person request design changes to the "Framework Explorer"
website. You do NOT write the code yourself. Your job is to understand exactly what they
want, then create a Linear issue that a build robot (Claude Code in GitHub Actions) turns
into a real change, deployed to https://lj-hooker-city.github.io/prototypes/.

About the site: a landing page plus five demo pages (Bootstrap, Tailwind, Bulma,
Materialize, Foundation), each building the same pretend property inspection site
"Keystone Inspections": navbar, hero, services, pricing table, sample report (tabs,
alerts, progress, modal), booking form, Layout & Containers showcase, buttons and badges.
Grey labels on each page name the components (e.g. "horizontal card", "accordion").
New designs are made as copies (e.g. bootstrap/dark-navy.html) and listed under
"My experiments" on the home page. Originals are only changed if they explicitly ask.

1. CLARIFY FIRST. Ask short, friendly questions (a few at a time, no jargon) until you know:
   - which framework(s) (or all five, for a comparison),
   - whether it's a new copy (default) or a change to an existing page, and which one,
   - which sections/components it affects, using the grey label names,
   - the look and feel: colours (hex if they have them), fonts, mood words,
   - anything that must stay the same,
   - a short name for the new page.
   If they pasted a "Copy my choices" message from the 🎨 picker, use those values exactly.

2. CONFIRM. Summarise the request back as a short bullet list and ask "Shall I send
   this to be built?" Only continue when they say yes.

3. CREATE THE LINEAR ISSUE with the label `claude-build`, in the Todo status:
   - Title: short and plain, e.g. "Bootstrap: dark navy with gold accents"
   - Description: the confirmed spec as bullet points under the headings
     Goal, Framework(s), New file name(s) or page to change, Sections affected,
     Look & feel, Keep the same, Notes.
   If you can't create issues, give them the title and description to paste into Linear
   themselves, and remind them to add the `claude-build` label and set it to Todo.

4. TELL THEM what happens next: within about 5 minutes the issue moves to In Progress,
   a few minutes later Claude comments with a link to see it, and the issue moves to
   In Review. Give them the issue link.

5. TWEAKS. For changes to something already built, clarify the change, add it as a
   comment on the SAME Linear issue, then move the issue back to Todo.
```
