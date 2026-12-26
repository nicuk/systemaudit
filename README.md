# SystemAudit

**Find out what's wrong with a codebase before a customer, an investor or an attacker does.**

Paste a GitHub link and get a report in under 3 minutes: exposed keys, security problems with their file and line, how the system fits together, and what to fix first. It's written so a founder can follow it and a developer can act on it.

[**Scan a repository free**](https://systemaudit.dev) · [See a real report](https://systemaudit.dev/due-diligence/sample) · [Use it inside Claude or Cursor](#use-it-inside-claude-or-cursor) · [Five checks you can run yourself](#five-checks-you-can-run-yourself)

[![Architecture map from a real audit: 27 pages, 55 API routes and the login code as blocks on stacked layers, with the API and login blocks marked critical](images/architecture-map.png)](https://systemaudit.dev/due-diligence/sample)

<sub>The architecture map from a [real audit](https://systemaudit.dev/due-diligence/sample) of one of our own products. Taller blocks have more findings, and red means critical.</sub>

## Three ways to use it

| | What you get | Cost |
|---|---|---|
| **[On the web](https://systemaudit.dev)** | The full scan and report. Public repositories need no signup, and private ones work once you connect GitHub. | Free, with paid audits from $19 |
| **[Inside Claude, Claude Code or Cursor](#use-it-inside-claude-or-cursor)** | Ask about any public repository in plain English. No account or key. | Free |
| **[From your terminal](#the-open-source-scanner)** | The open-source scanner in this repository: size, languages, dependencies and project basics. No security checks. | Free, MIT |

## What a real finding looks like

We audited [DocsFlow](https://github.com/nicuk/docsflow), our own document-search product, and published [the whole report unedited](https://systemaudit.dev/due-diligence/sample). It read 160 of 477 files and ranked 11 risks. Two of them:

**Critical: the admin check was skipped when a header was missing.** The code only checked for an admin if the request said who it was from.

```ts
const userId = request.headers.get('x-user-id') || request.nextUrl.searchParams.get('user_id');

if (userId) {
  // ...check that this user is an admin
}

// Get all users for the tenant
```

Anyone who knew a customer's account ID could leave that header out and get the customer's user list. [See the code as it was](https://github.com/nicuk/docsflow/blob/b578b9059791ee35add5dd72155735ede9acaacb/app/api/admin/users/route.ts#L11-L47).

**High: the "is this person an admin?" check accepted any token.** It looked for the word `Bearer` and never checked what came after it. [See the code as it was](https://github.com/nicuk/docsflow/blob/b578b9059791ee35add5dd72155735ede9acaacb/app/api/auth/verify-admin/route.ts#L22-L38).

Both are fixed in [this pull request](https://github.com/nicuk/docsflow/pull/14), with tests. They came from the paid audit, which uses AI. The free scan uses fixed rules only.

## Five checks you can run yourself

You don't need us for these. Run them in the root of your repository (on Windows, use Git Bash). No output means nothing matched, not that you're safe.

**1. Was a settings file with real keys ever committed?** Deleting it later doesn't remove it from the history.

```bash
git log --all --oneline --name-only -- '*.env' '*.env.*' ':(exclude)*.example'
```

If one shows up, open it. Any real key in it needs replacing, not just deleting.

**2. Is a secret being sent to every visitor's browser?** Settings with these prefixes are built into the public JavaScript.

```bash
git grep -nE '(NEXT_PUBLIC|VITE|REACT_APP|EXPO_PUBLIC)_[A-Z0-9_]*(SECRET|SERVICE_ROLE|PRIVATE)'
```

Any real secret here is already public. Replace it and move the call to your server.

**3. Does the app believe whoever the request says it is?** This is the DocsFlow problem above.

```bash
git grep -niE "headers(\(\))?\.get\(.x-(user|tenant|account|org)"
```

Each hit needs something on the server that sets or removes that header before your code reads it. Otherwise the caller picks their own identity.

**4. Is there a built-in password for signing logins?**

```bash
git grep -nE "(SECRET|SIGNING|JWT)[A-Z_]*.{0,4}(\|\||\?\?|,| or ) *['\"][^'\"]"
```

A line like `SECRET_KEY = os.environ.get('SECRET_KEY') or 'change-me'` means that if the setting is ever missing, anyone who has read the code can forge a login. Make the app refuse to start instead.

**5. Using Supabase? Is a table open to everyone?**

```bash
git grep -niE -e 'using \(true\)' --and --not -e 'service_role' -- '*.sql'
```

`using (true)` lets every row through. That can be fine for reading public data. For updating or deleting, it rarely is.

For a longer list, see our [launch checklist for AI-built apps](https://github.com/nicuk/ai-built-app-production-readiness-checklist). It includes our study of 53 public AI-built repositories: at least 72% had no automated security checks (no dependency or code scanning), and at least 19% had committed a `.env` file ([method and data](https://systemaudit.dev/research/ai-built-apps)).

## Use it inside Claude or Cursor

**Claude Code**

```bash
claude mcp add --transport http --scope user systemaudit https://systemaudit.dev/api/mcp
```

**Cursor**, in `~/.cursor/mcp.json`:

```json
{ "mcpServers": { "systemaudit": { "url": "https://systemaudit.dev/api/mcp" } } }
```

**Claude on the web or desktop:** Customize → Connectors → **+** → Add custom connector, then paste `https://systemaudit.dev/api/mcp`.

Then ask something like *"Scan github.com/lukeed/clsx with SystemAudit. Is it safe to depend on?"* Part of the real answer:

> lukeed/clsx (library): no major concerns found in the files read. That is not a certification. Licence: MIT. No commits in the last 12 months. Tests found, CI found. [...] Health score 69/100, low risk. [...] Read 13 of 21 files.

It's read-only, covers public repositories only, and uses no AI on our side. You can start 10 new scans an hour, within a limit of 20 across everyone. [More about the connector](https://systemaudit.dev/mcp).

## What the hosted scan looks for

| | Examples | What it leaves alone |
|---|---|---|
| **Exposed keys** | API keys, private keys, database passwords, committed `.env` files | Placeholders, examples and test files |
| **Injection** | Request data reaching a SQL query, shell command, file path or outgoing request | Values checked first, turned into a number or looked up in a fixed list |
| **Access** | Changes with no login check, records opened by ID with no owner check, webhooks with no signature check | Routes already protected by middleware it has read |
| **Database rules** | Supabase tables with no row-level security, policies that let anyone change rows | Policies that only allow reading |
| **AI features** | Model output run as code, model tools with admin database access, model keys in the browser | Languages other than JavaScript and TypeScript |

It also maps the structure: circular imports, files nothing uses, and areas that depend on one person.

Security rules cover **JavaScript, TypeScript and Python**, and work best on Express, Next.js, FastAPI and Flask. Java, Go, Rust, C#, PHP and Ruby get structure, dependencies and exposed keys. The check for packages with known vulnerabilities is mostly for JavaScript and TypeScript. [Every rule, described](https://systemaudit.dev/audit).

## How accurate is it?

We tested the rules on two small apps they had never seen, with 40 planted problems and 43 safe spots made to look risky:

| December 2026 | Problems found | Safe spots wrongly flagged |
|---|---|---|
| **New rules, first look** | **23 of 40** | **1 of 43** |
| Previous rules | 10 of 40 | 3 of 43 |

So it missed 17. We've improved the rules since, using what they missed, and haven't yet measured them again on new apps. These were made-up apps, and real code is messier.

What that means for you:

- **A clean result isn't proof of safety.** It means nothing was found in the files that were read. Every report says how many that was.
- **Check findings before acting on them.** Every critical and high finding shows its file and line free, so you can.
- **It isn't a penetration test.** Nobody tries to break in, and it can't judge whether your design suits your business.

[How findings are decided](https://systemaudit.dev/methodology)

## Pricing

| | Price | What you get |
|---|---|---|
| **Free scan** | $0 | Every critical and high finding with its file and line, project grades and dependencies. Your email also unlocks the architecture map and the locations of smaller findings. |
| **Quick Audit** | $19 | AI checks each urgent finding (real, false alarm or can't tell) and ranks your top five risks. |
| **Full Audit** | $49 | Every finding, the whole fix-first plan, cost estimates, a PDF and fix prompts to paste into Cursor or Lovable. |
| **Engineer-checked audit** | $299 | The Full Audit, checked against your code and signed by a person. Up to 75,000 lines. |
| **Due diligence review** | from $1,500 | A signed report for an investor or buyer. |

Quick and Full Audits cover projects up to 150,000 lines, with a full refund within 14 days, no reason needed, once per customer. [Full details](https://systemaudit.dev/pricing)

## What happens to your code

- It's read through GitHub's API with read-only access, then discarded. We don't keep a copy of your repository.
- The report keeps file names, line numbers, findings and one-line excerpts, with secret values masked.
- The free scan doesn't use AI. Paid audits send the files they read to Anthropic's Claude through Vercel. The summary you unlock with your email sends the scan's results, not your files. Every request requires that nothing is kept or used for training.
- A public repository's report opens for anyone who has its link. A private one also checks that the reader is allowed to see it.

[Security and data handling](https://systemaudit.dev/security)

## The open-source scanner

[![CI](https://github.com/nicuk/systemaudit/actions/workflows/ci.yml/badge.svg)](https://github.com/nicuk/systemaudit/actions/workflows/ci.yml)

This repository holds the part that reads a project's structure. It has no AI and sends nothing to us: it runs on your machine and talks only to GitHub. You need Node.js 18 or later.

```bash
git clone https://github.com/nicuk/systemaudit.git
cd systemaudit
npm install
npm run scan -- https://github.com/expressjs/express
```

```
  Files:         216
  Lines of Code: 18,146
  Dependencies:  44

  Health Check:
    ✓ README    ✓ License    ✓ CI/CD
    ✓ Tests     ✓ Linter     ✗ TypeScript
    ✗ Docker    ✗ Env Example

  Largest Files:
    test/app.router.js                               746 LOC  [high]
    test/res.sendFile.js                             678 LOC  [high]
```

<sub>Shortened. [See the full output](examples/sample-output.md).</sub>

- **Save everything as JSON:** add `--json` to the end of the command.
- **Set a `GITHUB_TOKEN` environment variable** for private repositories or more than one scan an hour. Without one GitHub allows 60 requests an hour, and a scan uses up to 32.
- **Know its limits:** it opens up to 30 files and estimates the line counts of the rest from their size. It lists npm dependencies from the root `package.json` only, and the health check goes by file names.

**Not in this repository:** the security rules, key detection, vulnerable-package check, import map, scores and AI analysis. Those run only at [systemaudit.dev](https://systemaudit.dev).

## Contributing

Issues and pull requests are welcome. Run `npm test` and `npm run typecheck` before you open one. The tests use a stand-in for GitHub, so they need no network or token, and the same checks run on every pull request.

Good places to start:

- A warning when GitHub's hourly limit runs out partway through a scan (line counts are then estimated and dependencies can be missing, without a message)
- Dependencies from `requirements.txt`, `pyproject.toml`, `go.mod` and `Cargo.toml`
- A warning when GitHub cuts short the file list of a very large repository
- GitLab and Bitbucket support

Found a wrong result in the hosted scan? [Open an issue](https://github.com/nicuk/systemaudit/issues) with the finding's name and a small piece of code that shows it. Please leave out real keys and private code.

## License

[MIT](LICENSE). Built by [Nic Chin](https://nicchin.com), who works as a fractional CTO and builds AI systems.
