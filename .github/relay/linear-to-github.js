// Linear → GitHub relay (a Cloudflare Worker). Setup steps: README.md next to this file.
//
// Linear sends a webhook whenever an issue changes. Linear can't call GitHub's API
// itself (GitHub needs a token in a header), so this worker sits in between:
//   1. checks the webhook really came from Linear (signed with LINEAR_WEBHOOK_SECRET),
//   2. keeps only issues that just got the `claude-build` label or just moved to Todo,
//   3. tells GitHub to start the "Claude builds a Linear request" workflow for that issue.
// The workflow checks the issue again before building, so a repeat is harmless.
//
// Settings (Worker → Settings → Variables and secrets):
//   GITHUB_TOKEN          secret: fine-grained token, this repo only, "Contents: Read and write"
//   LINEAR_WEBHOOK_SECRET secret: the webhook's signing secret from Linear
//   GITHUB_REPO           text, e.g. LJ-Hooker-City/prototypes
//   LINEAR_LABEL          text, optional (default claude-build)

export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("Linear → GitHub relay is running.\n");
    }

    const body = await request.text();
    if (!(await signedByLinear(body, request.headers.get("linear-signature"), env.LINEAR_WEBHOOK_SECRET))) {
      return new Response("Bad signature\n", { status: 401 });
    }

    const event = JSON.parse(body);
    // Refuse old deliveries being replayed.
    if (Math.abs(Date.now() - Number(event.webhookTimestamp)) > 5 * 60 * 1000) {
      return new Response("Too old\n", { status: 401 });
    }

    const issue = readyIssue(event, (env.LINEAR_LABEL || "claude-build").toLowerCase());
    if (!issue) return new Response("Ignored\n");

    const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/dispatches`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "linear-github-relay",
      },
      body: JSON.stringify({ event_type: "linear-issue", client_payload: { issue } }),
    });
    if (!res.ok) {
      const detail = await res.text();
      console.log(`GitHub said ${res.status}: ${detail}`);
      // 502 makes Linear retry the delivery later.
      return new Response(`GitHub said ${res.status}\n`, { status: 502 });
    }
    console.log(`Started the build for ${issue}`);
    return new Response(`Started ${issue}\n`);
  },
};

// The issue's ID (e.g. "JAR-182") if it is labelled, in Todo, and was just created or
// just had its state or labels changed; otherwise null.
function readyIssue(event, label) {
  if (event.type !== "Issue" || !["create", "update"].includes(event.action)) return null;
  const issue = event.data ?? {};
  const labelled = (issue.labels ?? []).some((l) => (l.name ?? "").toLowerCase() === label);
  const inTodo = issue.state?.type === "unstarted";
  const changed =
    event.action === "create" ||
    (event.updatedFrom && ("stateId" in event.updatedFrom || "labelIds" in event.updatedFrom));
  const id = String(issue.identifier ?? "");
  // The ID format check keeps anything odd out of the GitHub request.
  return labelled && inTodo && changed && /^[A-Z][A-Z0-9_]*-\d+$/.test(id) ? id : null;
}

// Linear signs the raw body with HMAC-SHA256 and sends the hex digest in Linear-Signature.
async function signedByLinear(body, signature, secret) {
  if (!signature || !secret || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const sigBytes = new Uint8Array(signature.match(/../g).map((h) => parseInt(h, 16)));
  return crypto.subtle.verify("HMAC", key, sigBytes, enc.encode(body));
}
