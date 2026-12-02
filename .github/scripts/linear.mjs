// Mirrors every Claude build run into Linear (https://linear.app).
// No dependencies: runs on the Node that ships with GitHub's runners.
//
//   node linear.mjs start   -> creates the Linear issue for this run, prints outputs
//   node linear.mjs finish  -> comments the result and moves it to review (e.g. "In Review") when built
//
// A new GitHub request creates a Linear issue (linked to the GitHub issue).
// Each "@claude" follow-up creates a sub-issue under it (linked to the comment).
//
// Env: LINEAR_API_KEY (secret), LINEAR_TEAM_KEY (optional repo variable, e.g. "ENG";
// defaults to the first team), plus the GitHub context values set by the workflow.

import { appendFileSync } from "node:fs";

const env = process.env;
const API = "https://api.linear.app/graphql";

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
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `${name}=${value}\n`);
  console.log(`${name}=${value}`);
}

async function team() {
  const { teams } = await gql(`query { teams { nodes { id key name } } }`);
  const wanted = (env.LINEAR_TEAM_KEY || "").trim().toUpperCase();
  const found = wanted ? teams.nodes.find((t) => t.key.toUpperCase() === wanted) : teams.nodes[0];
  if (!found) throw new Error(`No Linear team found for key "${wanted}".`);
  return found;
}

async function stateOfType(teamId, type) {
  const { team } = await gql(
    `query($id: String!) { team(id: $id) { states { nodes { id name type position } } } }`,
    { id: teamId },
  );
  return team.states.nodes.filter((s) => s.type === type).sort((a, b) => a.position - b.position)[0];
}

async function stateNamed(teamId, pattern) {
  const { team } = await gql(
    `query($id: String!) { team(id: $id) { states { nodes { id name type position } } } }`,
    { id: teamId },
  );
  return team.states.nodes.filter((s) => pattern.test(s.name)).sort((a, b) => a.position - b.position)[0];
}

async function findIssueForUrl(url) {
  const { attachmentsForURL } = await gql(
    `query($url: String!) { attachmentsForURL(url: $url) { nodes { issue { id identifier url } } } }`,
    { url },
  );
  return attachmentsForURL.nodes[0]?.issue;
}

async function start() {
  const t = await team();
  const inProgress = await stateOfType(t.id, "started");
  const isFollowUp = env.EVENT_NAME === "issue_comment";
  const parent = isFollowUp ? await findIssueForUrl(env.GH_ISSUE_URL) : undefined;

  const title = isFollowUp
    ? `Tweak: ${env.GH_ISSUE_TITLE}`.slice(0, 250)
    : env.GH_ISSUE_TITLE.slice(0, 250);
  const request = isFollowUp ? env.GH_COMMENT_BODY : env.GH_ISSUE_BODY;
  const linkUrl = isFollowUp ? env.GH_COMMENT_URL : env.GH_ISSUE_URL;

  const description = [
    isFollowUp ? `Follow-up on GitHub issue #${env.GH_ISSUE_NUMBER}.` : `Change request from GitHub issue #${env.GH_ISSUE_NUMBER}.`,
    `Requested by @${env.GH_ACTOR}. Claude Code is building it on \`develop\`.`,
    ``,
    `**Request**`,
    ``,
    request || "_(no text)_",
    ``,
    `[GitHub issue](${env.GH_ISSUE_URL}) · [Build run](${env.RUN_URL})`,
  ].join("\n");

  const { issueCreate } = await gql(
    `mutation($input: IssueCreateInput!) { issueCreate(input: $input) { success issue { id identifier url } } }`,
    {
      input: {
        teamId: t.id,
        title,
        description,
        ...(inProgress && { stateId: inProgress.id }),
        ...(parent && { parentId: parent.id }),
      },
    },
  );
  const issue = issueCreate.issue;

  await gql(
    `mutation($input: AttachmentCreateInput!) { attachmentCreate(input: $input) { success } }`,
    {
      input: {
        issueId: issue.id,
        url: linkUrl,
        title: isFollowUp ? `GitHub comment on #${env.GH_ISSUE_NUMBER}` : `GitHub issue #${env.GH_ISSUE_NUMBER}`,
      },
    },
  );

  output("issue_id", issue.id);
  output("identifier", issue.identifier);
  output("url", issue.url);
}

async function finish() {
  const issueId = env.LINEAR_ISSUE_ID;
  if (!issueId) return console.log("No Linear issue for this run; skipping.");

  const outcome = env.OUTCOME; // built | no-change | failed
  const header = {
    built: `✅ Built and pushed to \`develop\` ([commit](${env.COMMIT_URL})). The site updates in about 2 minutes.`,
    "no-change": `❓ No change was made. Claude needs more information (see its questions below / on GitHub).`,
    failed: `⚠️ The build failed. See the [run log](${env.RUN_URL}).`,
  }[outcome] ?? `Run finished with outcome "${outcome}". [Run log](${env.RUN_URL})`;

  const body = [header, env.CLAUDE_SUMMARY ? `\n---\n\n${env.CLAUDE_SUMMARY}` : ""].join("\n");
  await gql(`mutation($input: CommentCreateInput!) { commentCreate(input: $input) { success } }`, {
    input: { issueId, body },
  });

  if (outcome === "built") {
    // Built changes go to review (a state with "review" in its name, e.g. "In Review").
    // Teams without one fall back to the first "completed" state (Done).
    const { issue } = await gql(`query($id: String!) { issue(id: $id) { team { id } } }`, { id: issueId });
    const target = (await stateNamed(issue.team.id, /review/i)) ?? (await stateOfType(issue.team.id, "completed"));
    if (target) {
      await gql(`mutation($id: String!, $stateId: String!) { issueUpdate(id: $id, input: { stateId: $stateId }) { success } }`, {
        id: issueId,
        stateId: target.id,
      });
      console.log(`Moved Linear issue to "${target.name}".`);
    }
  }
}

const cmd = process.argv[2];
if (!env.LINEAR_API_KEY) {
  console.log("::warning::LINEAR_API_KEY secret is not set, so nothing was recorded in Linear.");
} else if (cmd === "start") {
  await start();
} else if (cmd === "finish") {
  await finish();
} else {
  throw new Error(`Unknown command "${cmd}" (use start or finish).`);
}
