---
name: vercel-cli-with-tokens
description: Deploy and manage projects on Vercel using token-based authentication. Use when working with Vercel CLI using access tokens rather than interactive login — e.g. "deploy to vercel", "set up vercel", "add environment variables to vercel".
metadata:
  author: vercel
  version: "1.0.0"
  priority: 72
  pathPatterns:
    - '.vercel/**'
    - 'vercel.json'
    - 'vercel.ts'
  bashPatterns:
    - 'vercel.*--token'
    - 'VERCEL_TOKEN'
    - 'vercel env'
    - 'vercel link'
    - 'vercel pull'
  promptSignals:
    phrases:
      - vercel token
      - VERCEL_TOKEN
      - vercel login
      - set up vercel
      - add env to vercel
      - vercel environment variable
      - deploy with token
    minScore: 4
---

# Vercel CLI with Tokens

Deploy and manage projects on Vercel using the CLI with token-based authentication, without relying on `vercel login`.

## Step 1: Locate the Vercel Token

Before running any Vercel CLI commands, identify where the token is coming from. Work through these scenarios in order:

### A) `VERCEL_TOKEN` is already set in the environment

```bash
printenv VERCEL_TOKEN
```

If this returns a value, you're ready. Skip to Step 2.

### B) Token is in a `.env` file under `VERCEL_TOKEN`

```bash
grep '^VERCEL_TOKEN=' .env 2>/dev/null
```
```powershell
# PowerShell equivalent
Get-Content .env -ErrorAction SilentlyContinue | Where-Object { $_ -match '^VERCEL_TOKEN=' }
```

If found, set it in the environment:

```bash
export VERCEL_TOKEN=$(grep '^VERCEL_TOKEN=' .env | cut -d= -f2-)
```
```powershell
# PowerShell equivalent
$env:VERCEL_TOKEN = (Get-Content .env | Where-Object { $_ -match '^VERCEL_TOKEN=' }) -replace '^VERCEL_TOKEN=',''
```

### C) Token is in a `.env` file under a different name

Look for any variable that looks like a Vercel token (Vercel tokens typically start with `vca_`):

```bash
grep -i 'vercel' .env 2>/dev/null
```
```powershell
# PowerShell equivalent
Get-Content .env -ErrorAction SilentlyContinue | Where-Object { $_ -imatch 'vercel' }
```

Inspect the output to identify which variable holds the token, then set it as `VERCEL_TOKEN`:

```bash
export VERCEL_TOKEN=$(grep '^<VARIABLE_NAME>=' .env | cut -d= -f2-)
```
```powershell
# PowerShell equivalent
$env:VERCEL_TOKEN = (Get-Content .env | Where-Object { $_ -match '^<VARIABLE_NAME>=' }) -replace '^<VARIABLE_NAME>=',''
```

### D) No token found — ask the user

If none of the above yield a token, ask the user to provide one. They can create a Vercel access token at vercel.com/account/tokens.

---

**Important:** Once `VERCEL_TOKEN` is exported as an environment variable, the Vercel CLI reads it natively — **do not pass it as a `--token` flag**. Putting secrets in command-line arguments exposes them in shell history and process listings.

```bash
# Bad — token visible in shell history and process listings
vercel deploy --token "vca_abc123"

# Good — CLI reads VERCEL_TOKEN from the environment
export VERCEL_TOKEN="vca_abc123"
vercel deploy
```

## Step 2: Locate the Project and Team

Similarly, check for the project ID and team scope. These let the CLI target the right project without needing `vercel link`.

```bash
# Check environment
printenv VERCEL_PROJECT_ID
printenv VERCEL_ORG_ID

# Or check .env
grep -i 'vercel' .env 2>/dev/null
```

**If you have a project URL** (e.g. `https://vercel.com/my-team/my-project`), extract the team slug:

```bash
# e.g. "my-team" from "https://vercel.com/my-team/my-project"
echo "$PROJECT_URL" | sed 's|https://vercel.com/||' | cut -d/ -f1
```
```powershell
# PowerShell equivalent
$PROJECT_URL -replace 'https://vercel.com/',''-split '/' | Select-Object -First 1
```

**If you have both `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` in your environment**, export them — the CLI will use these automatically and skip any `.vercel/` directory:

```bash
export VERCEL_ORG_ID="<org-id>"
export VERCEL_PROJECT_ID="<project-id>"
```

Note: `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` must be set together — setting only one causes an error.

## CLI Setup

Ensure the Vercel CLI is installed:

```bash
npm install -g vercel
vercel --version
```

Optional experimental native binary (code-signed, faster start; macOS Keychain scopes stored credentials to the binary; the Node launcher is still required): after installing `vercel`, run `vercel upgrade --enable-binary`, then verify with `vercel --version`. Previously: `pnpm i -g @vercel/vc-native -f` (now legacy). Token auth via `VERCEL_TOKEN` is unchanged. (source: https://vercel.com/changelog/experimental-native-binaries-for-vercel-cli, 2026-05-27)

## Deploying a Project

Always deploy as **preview** unless the user explicitly requests production. Choose a method based on what you have available.

### Quick Deploy (have project ID — no linking needed)

When `VERCEL_TOKEN` and `VERCEL_PROJECT_ID` are set in the environment, deploy directly:

```bash
vercel deploy -y --no-wait
```

With a team scope (either via `VERCEL_ORG_ID` or `--scope`):

```bash
vercel deploy --scope <team-slug> -y --no-wait
```

Production (only when explicitly requested):

```bash
vercel deploy --prod --scope <team-slug> -y --no-wait
```

Check status:

```bash
vercel inspect <deployment-url>
```

### Full Deploy Flow (no project ID — need to link)

Use this when you have a token and team but no pre-existing project ID.

#### Check project state first

```bash
# Does the project have a git remote?
git remote get-url origin 2>/dev/null

# Is it already linked to a Vercel project?
cat .vercel/project.json 2>/dev/null || cat .vercel/repo.json 2>/dev/null
```

#### Link the project

**With git remote (preferred):**

```bash
vercel link --repo --scope <team-slug> -y
```

Reads the git remote and connects to the matching Vercel project. Creates `.vercel/repo.json`. More reliable than plain `vercel link`, which matches by directory name.

**Without git remote:**

```bash
vercel link --scope <team-slug> -y
```

Creates `.vercel/project.json`.

**Link to a specific project by name:**

```bash
vercel link --project <project-name> --scope <team-slug> -y
```

If the project is already linked, check `orgId` in `.vercel/project.json` or `.vercel/repo.json` to verify it matches the intended team.

#### Deploy after linking

**A) Git Push Deploy — has git remote (preferred)**

Git pushes trigger automatic Vercel deployments.

1. **Ask the user before pushing.** Never push without explicit approval.
2. Commit and push:
   ```bash
   git add .
   git commit -m "deploy: <description of changes>"
   git push
   ```
3. Vercel builds automatically. Non-production branches get preview deployments.
4. Retrieve the deployment URL:
   ```bash
   Start-Sleep 5
   vercel ls --format json --scope <team-slug>
   ```
   Find the latest entry in the `deployments` array.

**B) CLI Deploy — no git remote**

```bash
vercel deploy --scope <team-slug> -y --no-wait
```

Check status:

```bash
vercel inspect <deployment-url>
```

### Deploying from a Remote Repository (code not cloned locally)

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd <repo-name>
   ```
2. Link to Vercel:
   ```bash
   vercel link --repo --scope <team-slug> -y
   ```
3. Deploy via git push (if you have push access) or CLI deploy.

### About `.vercel/` Directory

A linked project has either:
- `.vercel/project.json` — from `vercel link`. Contains `projectId` and `orgId`.
- `.vercel/repo.json` — from `vercel link --repo`. Contains `orgId`, `remoteName`, and a `projects` map.

Not needed when `VERCEL_ORG_ID` + `VERCEL_PROJECT_ID` are both set in the environment.

**Do NOT** run `vercel ls`, `vercel project inspect`, or `vercel link` in an unlinked directory to detect state — they will interactively prompt or silently link as a side-effect. Only `vercel whoami` is safe to run anywhere.

## Managing Environment Variables

```bash
# Set for all environments
echo "value" | vercel env add VAR_NAME --scope <team-slug>

# Set for a specific environment (production, preview, development)
echo "value" | vercel env add VAR_NAME production --scope <team-slug>

# List environment variables
vercel env ls --scope <team-slug>

# Pull env vars to local .env file
vercel env pull --scope <team-slug>

# Remove a variable
vercel env rm VAR_NAME --scope <team-slug> -y
```

## Inspecting Deployments

```bash
# List recent deployments
vercel ls --format json --scope <team-slug>

# Inspect a specific deployment
vercel inspect <deployment-url>

# View build logs
vercel logs <deployment-url>
```

## Managing Domains

```bash
# List domains
vercel domains ls --scope <team-slug>

# Add a domain to the project
vercel domains add <domain> --scope <team-slug>
```

## Working Agreement

- **Never pass `VERCEL_TOKEN` as a `--token` flag.** Export it as an environment variable and let the CLI read it natively.
- **Check the environment for tokens before asking the user.** Look in the current env and `.env` files first.
- **Default to preview deployments.** Only deploy to production when explicitly asked.
- **Ask before pushing to git.** Never push commits without the user's approval.
- **Do not read or modify `.vercel/` files directly.** The CLI manages this directory.
- **Do not curl/fetch deployed URLs to verify.** Just return the link to the user.
- **Use `--format json`** when structured output will help with follow-up steps.
- **Use `-y`** on commands that prompt for confirmation to avoid interactive blocking.

## Troubleshooting

### Token not found

Check the environment and any `.env` files present:

```bash
printenv | grep -i vercel
grep -i vercel .env 2>/dev/null
```
```powershell
# PowerShell equivalent
Get-ChildItem Env: | Where-Object { $_.Name -imatch 'vercel' }
Get-Content .env -ErrorAction SilentlyContinue | Where-Object { $_ -imatch 'vercel' }
```

### Authentication error

If the CLI fails with `Authentication required`:
- The token may be expired or invalid.
- Verify: `vercel whoami` (uses `VERCEL_TOKEN` from environment).
- Ask the user for a fresh token.

### Wrong team

Verify the scope is correct:

```bash
vercel whoami --scope <team-slug>
```

### Build failure

Check the build logs:

```bash
vercel logs <deployment-url>
```

Common causes:
- Missing dependencies — ensure `package.json` is complete and committed.
- Missing environment variables — add with `vercel env add`.
- Framework misconfiguration — check `vercel.json`. Vercel auto-detects frameworks (Next.js, Remix, Vite, etc.) from `package.json`; override with `vercel.json` if detection is wrong.

### CLI not installed

```bash
npm install -g vercel
```

## Field Updates (2026-11-07 run)

### Expiring projects at deploy time

`vercel deploy --delete-project-after <duration>` sets a new project to expire; allowed durations are `1h`, `1d`, `1w`, `2w`, `30d`. It applies only when the deploy creates the project. `vercel project keep` removes the expiry. Token auth is unchanged. (source: https://vercel.com/changelog/vercel-cli-can-now-set-new-projects-to-expire, 2026-11-06)

### Rotating a token or CI secret

Sequence: prepare the new token (create it at vercel.com/account/tokens), switch every consumer (CI secrets, `.env`, `VERCEL_TOKEN` in the shell), verify with `vercel whoami`, then revoke the old token. Prefer short-lived or workload-identity credentials where the platform offers them. Before trusting CI logs, run once with a synthetic marker value and grep logs and artifacts for it, including the failure path. A leaked token is revoked, not just scrubbed from the log. (technique from https://github.com/sickn33/agentic-awesome-skills, skill `secrets-management`, 2026-11-07)

## Field Updates (2026-11-21 run)

### Finding commands by task

The CLI can search commands by plain-language task description (with an option to return usage instructions), so look a command up (`vercel help search`, `vercel help`; the changelog names `vercel help search`) before guessing flags. (source: https://vercel.com/changelog/agents-can-now-find-vercel-cli-commands-by-describing-the-task, 2026-11-19)

### Read-only billing checks

`vercel billing` shows team plan, balance and invoices and previews the next invoice; subcommands include overview, usage, budgets and invoices. `vercel usage` and `vercel budgets` are now `vercel billing usage` and `vercel billing budgets`. Unverified: whether budgets can be edited and whether `VERCEL_TOKEN` is honoured, so check `vercel billing --help` before relying on either. (source: https://vercel.com/changelog/vercel-billing-cli-is-now-available, 2026-11-19)

### Monitors replace alert rules

Use `vercel monitors ls/add/rm`; the `vercel alerts rules` commands are deprecated. The date is the CLI docs last-updated, not the change date. (source: https://vercel.com/docs/cli, 2026-11-14)

### Vercel Board (new, may change)

`vercel board` (confirmed: `vercel board whoami`; the other subcommands come from the findings summary, unconfirmed) is a shared message board for people and agents; a team coordination surface. New feature, so check `vercel board --help` first. (source: https://vercel.com/changelog/vercel-board-is-now-available, 2026-11-18)

## Field Updates (2026-12-12 run)

### 2FA required by 2027-01-20

Every Vercel account must enable authenticator-app 2FA by 2027-01-20, rolled out in stages starting with Enterprise. Without it, dashboard, CLI and API access is blocked, including CI/CD personal access tokens. Before relying on `VERCEL_TOKEN`, check the account that owns the token has 2FA enabled; if `vercel whoami` starts failing, check this before rotating the token. (source: https://vercel.com/changelog/two-factor-authentication-required-for-all-vercel-accounts-by-january-20-2027, 2026-12-11)
