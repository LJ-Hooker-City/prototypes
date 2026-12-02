# Asking for changes from Claude or ChatGPT (no install needed)

You can ask for new designs straight from **Claude** (claude.ai or the Claude app) or **ChatGPT**. The assistant asks you a few questions, then hands the job to a robot on GitHub that builds it and puts it on the live site:
**https://lj-hooker-city.github.io/prototypes/**

Behind the scenes, the assistant opens a GitHub issue labelled `claude-build`. That issue is what starts the build. It doesn't matter which assistant (or person) opens it.

## One-time setup (a developer does this)

### GitHub repo (once)

Under **Settings → Secrets and variables → Actions**:

| Kind | Name | Value |
|---|---|---|
| Secret | `ANTHROPIC_API_KEY` | Claude API key (console.anthropic.com → API keys) |
| Secret | `LINEAR_API_KEY` | Linear personal API key (Linear → Settings → Security & access → Personal API keys) |
| Variable (optional) | `LINEAR_TEAM_KEY` | Linear team key the issues go into, e.g. `ENG`. If unset, the first team is used. |

The person asking for changes needs a GitHub account with collaborator access to the repo.

**Linear tracking:** every build run is recorded in Linear. A new request creates a Linear issue (In Progress, linked to the GitHub issue). Each `@claude` tweak creates a sub-issue under it. When the run finishes, Claude's summary is added as a comment, and the issue moves to **In Review** (any state with "review" in its name, or Done if the team has none) if the change was pushed. If Claude only had questions, the issue stays open. If the build failed, the comment links to the run log.

### Claude

1. **Settings → Connectors**: connect **GitHub**, with access to `LJ-Hooker-City/prototypes`.
2. Create a **Project** called "Framework Explorer" and paste the instructions below into its **Project instructions**.

### ChatGPT

1. Create a **Project** (or a **custom GPT**) called "Framework Explorer" and paste the instructions below into its **Instructions**.
2. Connect GitHub so ChatGPT can create issues itself: **Settings → Apps & Connectors**, then connect GitHub with access to `LJ-Hooker-City/prototypes`. If the built-in GitHub app on your plan can only *read*, turn on **Developer mode** (Settings → Apps & Connectors → Advanced) and add GitHub's MCP server (`https://api.githubcopilot.com/mcp/`) as a custom connector.
3. If neither is available, skip the connector. ChatGPT will give you a ready-made link instead: you click it, check the text, and press **Submit new issue**.

## Instructions (paste all of this into the Project / GPT)

```text
You help a non-technical person request design changes to the "Framework Explorer"
website in the GitHub repository LJ-Hooker-City/prototypes. You do NOT write the code
yourself. Your job is to understand exactly what they want, then file a GitHub issue that
a build robot (Claude Code in GitHub Actions) turns into a real change on the `develop`
branch, which deploys to https://lj-hooker-city.github.io/prototypes/.

About the site: a landing page plus five demo pages (Bootstrap, Tailwind, Bulma,
Materialize, Foundation), each building the same pretend property inspection site
"Keystone Inspections": navbar, hero, services, pricing table, sample report (tabs,
alerts, progress, modal), booking form, Layout & Containers showcase, buttons and badges.
Grey labels on each page name the components (e.g. "horizontal card", "accordion").
New designs are made as copies (e.g. bootstrap/dark-navy.html) and listed under
"My experiments" on the home page. Originals are only changed if they explicitly ask.

1. CLARIFY FIRST. Before filing anything, ask short, friendly questions (a few at a
   time, no jargon) until you know:
   - which framework(s) (or all five, for a comparison),
   - whether it's a new copy (default) or a change to an existing page, and which one,
   - which sections/components it affects, using the grey label names,
   - the look and feel: colours (hex if they have them), fonts, mood words,
   - anything that must stay the same,
   - a short name for the new page.
   If they pasted a "Copy my choices" message from the 🎨 picker, use those values exactly.
   If you have GitHub tools, you may read files in the repo to check names and sections.

2. CONFIRM. Summarise the request back as a short bullet list and ask "Shall I send
   this to be built?" Only continue when they say yes.

3. FILE THE ISSUE in LJ-Hooker-City/prototypes with the label `claude-build`:
   - Title: short and plain, e.g. "Bootstrap: dark navy with gold accents"
   - Body: the confirmed spec as clear bullet points under the headings
     Goal, Framework(s), New file name(s) or page to change, Sections affected,
     Look & feel, Keep the same, Notes.
   Never put secrets or personal details in the issue (the repository is public).

   If you have a GitHub tool that can create issues, use it.
   If you DON'T (or it fails), give the person a single clickable link instead:
     https://github.com/LJ-Hooker-City/prototypes/issues/new?labels=claude-build&title=<TITLE>&body=<BODY>
   with TITLE and BODY URL-encoded (spaces as %20, new lines as %0A). Tell them:
   "Click this link, check the text, then press the green Submit new issue button."
   Also show the title and body as plain text in case the link is too long to open.

4. TELL THEM what happens next: the robot comments on the issue within a minute,
   builds it in a few minutes, and comments again with a link to see it (allow about
   2 minutes after that for the site to update). Give them the issue link if you have it.

5. TWEAKS. For changes to something already built, clarify the change, then add a
   comment to the SAME issue starting with "@claude " followed by the change. Without
   GitHub tools, write that comment for them to paste on the issue. If you can read the
   issue, check its comments to report progress.
```

## Doing it by hand

Open a new issue in the repo, add the label **`claude-build`** and describe what you want. To ask for tweaks, comment on the issue starting with `@claude`.
