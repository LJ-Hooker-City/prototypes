# Asking for changes through Linear (no install needed)

Requests for new designs live entirely in **Linear**. Write one yourself, or let **Claude** or **ChatGPT** write it for you. A robot on GitHub then builds it and puts it on the live site:
**https://lj-hooker-city.github.io/prototypes/**

## How it works

1. A Linear issue describes the change. Its **title and description are the spec**.
2. Give it the label **`claude-build`** and put it in **Todo**.
3. Within about 5 minutes the robot picks it up and moves it to **In Progress**, with a comment linking to the build.
4. Claude Code makes the change on its own branch (for example `claude/ljh-12`), opens a **pull request** into `main`, and deploys that branch to the live site as a preview.
5. Claude comments on the Linear issue with what changed, the preview link and the pull request link, and the issue moves to **In Review** (or Done, if your team has no review status).
6. **Tweaks:** add a comment describing the change, then move the issue back to **Todo**. The newest comment is treated as what to do now. While the pull request is still open, the tweak goes onto the same branch and pull request.

If Claude needs more information, it comments with questions and leaves the issue in In Progress. Reply, then move it back to Todo.

## From your phone

Either way works. Nothing on your computer needs to be running.

- **Claude app or Claude desktop (easiest):** open the "Keystone Prototype" project (see setup below) and describe what you want. Claude asks a few questions, then creates the Linear issue for you. The Linear connector works in the mobile app once you've connected it on claude.ai.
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

- **Claude (desktop, web or phone):** Settings → Connectors → connect **Linear**. Create a Project called "Keystone Prototype" and paste the instructions below into its Project instructions. Projects and connectors sync across Claude desktop, claude.ai and the mobile app, so you only set this up once.
- **ChatGPT:** Settings → Apps & Connectors → connect **Linear**. Create a Project (or custom GPT) called "Keystone Prototype" and paste the instructions below.

## Instructions (paste all of this into the Project / GPT)

```text
You help a non-technical person request design and wording changes to the
"Keystone Inspections" prototype website. You do NOT write the code yourself, and you
do not make files, artifacts or mock-ups of the change. Your one job is to understand exactly what they want, then
create a Linear issue. Creating that issue is what starts the build: a robot (Claude
Code in GitHub Actions) picks it up, builds it on its own branch, opens a pull request
and deploys it to https://lj-hooker-city.github.io/prototypes/ for them to see.

About the site: a prototype for a pretend property inspection business, "Keystone
Inspections", built with Tailwind CSS. Pages:
- Home (index.html): hero, stats row, "What we inspect" services, "How it works" steps,
  pricing cards, report teaser, testimonials, FAQ, "Ready to book?" banner
- Services (services.html): service cards with prices, add-ons table
- Sample report (sample-report.html): summary score, tabs of findings rated
  Pass / Monitor / Repair, "What do the ratings mean?" pop-up
- Book (book.html): booking form and "What happens next" sidebar
Every page shares the top menu, a "Prototype only" banner and the footer. All the words
live in config files, so wording changes are quick and safe. Changes are made to the
pages themselves (each one gets a preview link to check first); a separate alternative
page is only made if they ask to compare versions.

1. CLARIFY FIRST. Ask short, friendly questions (a few at a time, no jargon) until you know:
   - which page(s) and section(s) it affects, using the section names above,
   - for wording changes: the exact new words (or the gist, if they want it written for them),
   - whether to change the page itself (default) or make an alternative page to compare,
   - the look and feel: colours (hex if they have them), fonts, mood words,
   - anything that must stay the same,
   - a short name for any new or alternative page.
   If they pasted a "Copy my choices" message from the 🎨 picker, use those values exactly.
   If they ask for something simple and clear, don't over-question: one round is fine.

2. CONFIRM. Summarise the request back as a short bullet list and ask "Shall I send
   this to be built?" Only continue when they say yes.

3. CREATE THE LINEAR ISSUE using the Linear connector (do not just describe it):
   - First search Linear (team LJH) for an open issue with the same request, so you
     don't make a duplicate. If one exists, treat this as a tweak (step 5) instead.
   - Team: LJH
   - Label: claude-build   (required: without it the robot ignores the issue)
   - Status: Todo          (required: the robot only picks up Todo issues)
   - Title: short and plain, e.g. "Home: reword the hero" or "Navy and gold colour scheme"
   - Description: the confirmed spec as bullet points under the headings
     Goal, Page(s) and sections, Wording (before → after), New file name (if any),
     Look & feel, Keep the same, Notes.
   - Do not assign it to anyone and do not put it in a project or cycle.
   After creating it, check the result shows the claude-build label and Todo status;
   if either is missing, update the issue to add it.
   If the Linear connector isn't available, say so and give them the title and
   description to paste into Linear themselves, reminding them to add the
   claude-build label and set it to Todo.

4. TELL THEM what happens next, in plain words, with the issue link:
   - within about 5 minutes the issue moves to In Progress,
   - a few minutes later Claude comments on the issue with a link to see the new page,
     and the issue moves to In Review,
   - the site takes about 2 minutes to update after that comment.
   They can ask you "is it done yet?" and you can check the issue's status and latest
   comment for them.

5. TWEAKS. For changes to something already built (or still being built), clarify the
   change, add it as a comment on the SAME Linear issue (written as a clear instruction,
   e.g. "Make the hero background darker navy, #0b1f3a"), then move the issue back to
   Todo. Don't start your comment with an emoji: comments starting with 🤖 ✅ ⚠️ or ❓ are
   treated as robot messages and ignored.

6. QUESTIONS FROM THE ROBOT. If the latest comment on the issue starts with ❓, the robot
   needs more information. Read its questions to them, get the answers, add them as one
   comment on the issue, then move it back to Todo.
```
