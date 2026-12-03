// Linear side of the Claude build flow (https://linear.app).
// No dependencies: runs on the Node that ships with GitHub's runners.
//
//   node linear.mjs claim    -> finds Linear issues to build, moves them to In Progress,
//                               outputs `issues` (JSON list of identifiers)
//   node linear.mjs context  -> writes the issue (title, description, comments) to
//                               REQUEST_FILE for Claude to read, outputs issue_id/url/title
//   node linear.mjs finish   -> comments Claude's summary and moves the issue to review
//   node linear.mjs watch    -> keeps checking Linear (every POLL_SECONDS, default 30) for
//                               WATCH_MINUTES (default 340) and starts the build workflow
//                               whenever an issue is waiting (used by claude-watch.yml)
//
// An issue is picked up when it has the label LINEAR_LABEL (default "claude-build") and
// sits in a "Todo"-type state. Setting LINEAR_ISSUE (e.g. "ENG-12") builds just that one;
// setting NEW_TITLE (+ NEW_DESCRIPTION) creates a labelled Linear issue and builds it.
//
// Env: LINEAR_API_KEY (secret), LINEAR_TEAM_KEY (optional repo variable, e.g. "ENG",
// limits polling to one team), plus the values set by the workflow.

import { appendFileSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const env = process.env;
const API = "https://api.linear.app/graphql";
const LABEL = (env.LINEAR_LABEL || "claude-build").trim();

async function gql(query, variables = {}) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: env.LINEAR_API_KEY },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(`Linear API error: ${JSON.stringify(json.errors ?? json)}`);
  }
  return json.data;
}

function output(name, value) {
  if (env.GITHUB_OUTPUT) {
    const delim = `EOF_${Math.random().toString(36).slice(2)}`;
    appendFileSync(env.GITHUB_OUTPUT, `${name}<<${delim}\n${value}\n${delim}\n`);
  }
  console.log(`${name}=${value}`);
}

async function teamStates(teamId) {
  const { team } = await gql(
    `query($id: String!) { team(id: $id) { states { nodes { id name type position } } } }`,
    { id: teamId },
  );
  return team.states.nodes.sort((a, b) => a.position - b.position);
}

async function moveTo(issue, pick) {
  const state = pick(await teamStates(issue.team.id));
  if (!state) return undefined;
  await gql(
    `mutation($id: String!, $stateId: String!) { issueUpdate(id: $id, input: { stateId: $stateId }) { success } }`,
    { id: issue.id, stateId: state.id },
  );
  return state;
}

async function comment(issueId, body) {
  await gql(`mutation($input: CommentCreateInput!) { commentCreate(input: $input) { success } }`, {
    input: { issueId, body },
  });
}

const ISSUE_FIELDS = `id identifier title url state { type name } team { id key }`;

async function labelId() {
  const { issueLabels } = await gql(
    `query($name: String!) { issueLabels(filter: { name: { eqIgnoreCase: $name } }) { nodes { id } } }`,
    { name: LABEL },
  );
  if (issueLabels.nodes[0]) return issueLabels.nodes[0].id;
  const { issueLabelCreate } = await gql(
    `mutation($input: IssueLabelCreateInput!) { issueLabelCreate(input: $input) { issueLabel { id } } }`,
    { input: { name: LABEL, color: "#7c3aed", description: "Claude builds this request on a branch and opens a pull request" } },
  );
  return issueLabelCreate.issueLabel.id;
}

// Creates a labelled Linear issue (used when the workflow is run with a title).
async function createIssue(title, description) {
  const { teams } = await gql(`query { teams { nodes { id key } } }`);
  const wanted = (env.LINEAR_TEAM_KEY || "").trim().toUpperCase();
  const team = wanted ? teams.nodes.find((t) => t.key.toUpperCase() === wanted) : teams.nodes[0];
  if (!team) throw new Error(`No Linear team found for key "${wanted}".`);
  const { issueCreate } = await gql(
    `mutation($input: IssueCreateInput!) { issueCreate(input: $input) { issue { ${ISSUE_FIELDS} } } }`,
    { input: { teamId: team.id, title, description, labelIds: [await labelId()] } },
  );
  console.log(`Created ${issueCreate.issue.identifier} in Linear: ${issueCreate.issue.url}`);
  return issueCreate.issue;
}

// Labelled issues sitting in a Todo-type state, i.e. waiting to be built.
async function waitingIssues() {
  const filter = {
    labels: { name: { eqIgnoreCase: LABEL } },
    state: { type: { eq: "unstarted" } },
    ...(env.LINEAR_TEAM_KEY?.trim() && { team: { key: { eq: env.LINEAR_TEAM_KEY.trim().toUpperCase() } } }),
  };
  const data = await gql(
    `query($filter: IssueFilter) { issues(filter: $filter, first: 10) { nodes { ${ISSUE_FIELDS} } } }`,
    { filter },
  );
  return data.issues.nodes;
}

async function claim() {
  let issues;
  if (env.NEW_TITLE?.trim()) {
    issues = [await createIssue(env.NEW_TITLE.trim(), env.NEW_DESCRIPTION ?? "")];
  } else if (env.LINEAR_ISSUE?.trim()) {
    const { issue } = await gql(`query($id: String!) { issue(id: $id) { ${ISSUE_FIELDS} } }`, {
      id: env.LINEAR_ISSUE.trim(),
    });
    issues = [issue];
  } else {
    issues = await waitingIssues();
  }

  for (const issue of issues) {
    // Claim it straight away so the next poll doesn't pick it up again.
    // "In Review" is often a started-type state too, so skip it when claiming.
    await moveTo(
      issue,
      (states) =>
        states.find((s) => s.type === "started" && !/review/i.test(s.name)) ??
        states.find((s) => s.type === "started"),
    );
    await comment(issue.id, `🤖 Claude picked this up and is building it on a new branch off \`main\`. [Watch the run](${env.RUN_URL})`);
    console.log(`Claimed ${issue.identifier}: ${issue.title}`);
  }
  output("issues", JSON.stringify(issues.map((i) => i.identifier)));
}

async function context() {
  const { issue } = await gql(
    `query($id: String!) { issue(id: $id) {
       ${ISSUE_FIELDS} description
       comments(first: 100) { nodes { body createdAt user { name } botActor { name } } }
     } }`,
    { id: env.LINEAR_ISSUE },
  );
  const comments = issue.comments.nodes
    .filter((c) => !c.body.startsWith("🤖") && !c.body.startsWith("✅") && !c.body.startsWith("⚠️") && !c.body.startsWith("❓"))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const md = [
    `# ${issue.identifier}: ${issue.title}`,
    ``,
    `## Request`,
    ``,
    issue.description?.trim() || "_(no description)_",
    ``,
    `## Comments (oldest first)`,
    ``,
    comments.length
      ? comments.map((c) => `### ${c.user?.name ?? c.botActor?.name ?? "Someone"}, ${c.createdAt}\n\n${c.body}`).join("\n\n")
      : "_(none)_",
    ``,
  ].join("\n");
  writeFileSync(env.REQUEST_FILE, md);

  output("issue_id", issue.id);
  output("identifier", issue.identifier);
  output("title", issue.title);
  output("url", issue.url);
}

async function finish() {
  const { issue } = await gql(`query($id: String!) { issue(id: $id) { ${ISSUE_FIELDS} } }`, {
    id: env.LINEAR_ISSUE,
  });
  const summary = env.SUMMARY_FILE && existsSync(env.SUMMARY_FILE) ? readFileSync(env.SUMMARY_FILE, "utf8").trim() : "";
  const outcome = env.OUTCOME; // built | no-change | failed

  const header = {
    built: `✅ Built on \`${env.BRANCH}\` ([commit](${env.COMMIT_URL}))${env.PR_URL ? ` and opened for review: [pull request](${env.PR_URL})` : ""}. The preview site updates in about 2 minutes.`,
    "no-change": `❓ No change was made. Claude needs more information. Reply with a comment, then move this back to Todo to try again.`,
    failed: `⚠️ The build failed. See the [run log](${env.RUN_URL}). Move this back to Todo to try again.`,
  }[outcome] ?? `Run finished with outcome "${outcome}". [Run log](${env.RUN_URL})`;

  await comment(issue.id, [header, summary ? `\n---\n\n${summary}` : ""].join("\n"));

  if (outcome === "built") {
    // A state with "review" in its name (e.g. "In Review"); teams without one get Done.
    const state = await moveTo(
      issue,
      (states) => states.find((s) => /review/i.test(s.name)) ?? states.find((s) => s.type === "completed"),
    );
    console.log(`Moved ${issue.identifier} to "${state?.name}".`);
  }
}

// Polls Linear and starts the build workflow (which claims the issues) when any are
// waiting. After starting a build it waits COOLDOWN_SECONDS so the build has time to
// claim them; if it starts a spare build anyway, that run finds nothing and ends.
async function watch() {
  const seconds = (name, fallback) => Number(env[name] || fallback) * 1000;
  const pollMs = seconds("POLL_SECONDS", 30);
  const cooldownMs = seconds("COOLDOWN_SECONDS", 120);
  const stopAt = Date.now() + seconds("WATCH_MINUTES", 340) * 60;
  const workflow = env.BUILD_WORKFLOW || "claude-build.yml";
  const ref = env.BUILD_REF || "main";
  console.log(`Watching Linear for "${LABEL}" issues in Todo until ${new Date(stopAt).toISOString()}.`);

  while (Date.now() < stopAt) {
    let waitMs = pollMs;
    try {
      const issues = await waitingIssues();
      if (issues.length) {
        console.log(`${new Date().toISOString()} Waiting: ${issues.map((i) => i.identifier).join(", ")}. Starting ${workflow}.`);
        execFileSync("gh", ["workflow", "run", workflow, "--ref", ref], { stdio: "inherit" });
        waitMs = cooldownMs;
      }
    } catch (err) {
      // A hiccup (Linear or GitHub briefly down) shouldn't stop the watcher.
      console.log(`::warning::${err.message}`);
    }
    await new Promise((r) => setTimeout(r, Math.max(0, Math.min(waitMs, stopAt - Date.now()))));
  }
  console.log("Watch period over; the workflow starts a fresh watcher.");
}

const cmd = process.argv[2];
if (!env.LINEAR_API_KEY) {
  console.log("::error::LINEAR_API_KEY secret is not set.");
  process.exit(1);
}
const commands = { claim, context, finish, watch };
if (!commands[cmd]) throw new Error(`Unknown command "${cmd}" (use claim, context, finish or watch).`);
await commands[cmd]();
