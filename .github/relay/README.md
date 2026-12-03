# Instant start for Linear requests

GitHub's every-5-minutes timer is unreliable: it often runs late or not at all. This
relay starts the build the moment an issue is labelled `claude-build` or moved to Todo.

```
Linear (issue changes) ──webhook──▶ relay (Cloudflare Worker) ──▶ GitHub: start "Claude builds a Linear request"
```

The timer stays on as a backup, and nothing else changes: label the issue, put it in
Todo, and the build starts within seconds.

The steps below are a one-off setup of about 15 minutes. You need a free Cloudflare
account, and admin rights in Linear and on this GitHub repo.

## 1. Make a GitHub token for the relay

1. GitHub → your picture → **Settings** → **Developer settings** → **Personal access
   tokens** → **Fine-grained tokens** → **Generate new token**.
2. Name: `Linear relay`. Resource owner: **LJ-Hooker-City**. Expiration: up to you
   (put a reminder in your calendar to renew it).
3. Repository access: **Only select repositories** → `prototypes`.
4. Permissions → Repository permissions → **Contents: Read and write**. Nothing else.
5. Generate it and copy the token. You'll paste it in step 2. (An org admin may need
   to approve the token first.)

## 2. Create the relay on Cloudflare

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Create Worker**. Name it
   `linear-github-relay` and choose **Deploy**.
2. Choose **Edit code**. Delete what's there, paste in the whole of
   `linear-to-github.js` (in this folder), and choose **Deploy**.
3. Copy the worker's address, e.g. `https://linear-github-relay.<you>.workers.dev`.
   Open it in your browser: it should say "Linear → GitHub relay is running."
4. Go to the worker → **Settings** → **Variables and secrets** and add:
   - `GITHUB_REPO` (type Text): `LJ-Hooker-City/prototypes`
   - `GITHUB_TOKEN` (type Secret): the token from step 1

## 3. Point Linear at the relay

1. Linear → **Settings** → **API** → **Webhooks** → **New webhook**.
2. Label: `GitHub build relay`. URL: the worker address from step 2.
3. Team: the team the requests live in. Data change events: tick **Issues** only.
4. Create it, then copy its **signing secret**.
5. Back in Cloudflare (worker → Settings → Variables and secrets), add
   `LINEAR_WEBHOOK_SECRET` (type Secret): the signing secret.

## 4. Test it

Put a `claude-build` issue in Todo. Within a few seconds a new run should appear under
GitHub → **Actions** → "Claude builds a Linear request", started by `repository_dispatch`.

If nothing happens:

- **Linear** → Settings → API → Webhooks → your webhook shows each delivery and its
  reply. "Bad signature" means `LINEAR_WEBHOOK_SECRET` is wrong. "GitHub said 401/403/404"
  means the token or `GITHUB_REPO` is wrong, or the token doesn't have Contents access.
- **Cloudflare** → worker → **Logs** shows what the relay did with each delivery.
- The instant start only works once this change is merged into `main`.
