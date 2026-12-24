<div align="center">

# SystemAudit

### Know exactly what's in your codebase — before it costs you.

**Paste a GitHub link. Get a free scan in under 3 minutes.**
Security and secrets scan, architecture map and health grades, free. A $49 Full Audit adds ranked risks, cost estimates and a fix plan.

This repository holds the open-source structure scanner. The security rules and the AI analysis are part of the hosted product and are not published here ([what's in this repository](#open-source)).

[![Try Free Scan](https://img.shields.io/badge/Try_Free_Scan-systemaudit.dev-7c3aed?style=for-the-badge)](https://systemaudit.dev)
&nbsp;&nbsp;
[![MIT License](https://img.shields.io/badge/license-MIT-violet.svg)](LICENSE)

</div>

---

## Why This Exists

Most founders, CTOs, and investors have no idea what's actually inside their codebase.

- You're paying developers but can't tell if they're building on a solid foundation or a house of cards
- You're about to acquire or invest in a tech company but have no way to verify the code quality
- Your AI tools are generating code faster than anyone can review it
- Your team says "it works" but nobody can explain the architecture to a non-technical stakeholder

**A traditional code audit costs $5,000–$16,000 and takes 1–3 weeks.**
SystemAudit doesn't replace one. It shows you in minutes what a scan can find, so you know what is worth paying a person to look at.

---

## What's New — September 2026

**Every finding now shows its evidence.** The deterministic layer always produced
file-and-line evidence; it now reaches the report instead of stopping at the
server. Each finding carries the file, the line number and a redacted snippet,
so you can open the code and judge it yourself rather than taking a verdict on
trust.

**Urgent findings are never paywalled.** If the scan finds a live credential or
a critical flaw, you see exactly where it is — file, line, masked snippet — with
no signup and no payment. Withholding the location of an exposed secret behind a
paywall is not a business model we're willing to run. Lower-severity locations
and the full report remain part of the paid tiers.

**Coverage is stated, not implied.** Every report now says how many files were
analysed out of how many exist, e.g. *"Analysed 80 of 214 files."* The scanner
reads a prioritised subset rather than cloning the whole repository, so an empty
finding list means *nothing found in what we read* — never *nothing wrong*. You
should not have to guess at the denominator.

**Fewer false positives.** The pattern rules gained three guards: declaration
lines (a rule table naming its own patterns no longer matches itself), a
context window (a JSON-LD block spanning several lines is no longer read as an
injection sink), and a validator check (request input is only flagged where
nothing validates it). Measured against a real 41,000-line TypeScript codebase,
this took the raw pattern output from 13 matches to 2 — and both survivors were
genuine.

---

## What You Get

| What You See | Why It Matters |
|---|---|
| **System Architecture Map** | Visual diagram of how every piece of your system connects — finally see the full picture |
| **Security & Vulnerability Scan** | Finds hardcoded API keys, SQL injection patterns, insecure code, and missing security layers — with exact file and line number evidence |
| **Dependency Graph Analysis** | Detects circular dependencies, single points of failure, and dead code — proven architectural risks, not guesses |
| **Risk Assessment** | Each risk ranked by severity with "cost to fix" and "cost if ignored" — translated into business language |
| **Feature Verification** | Cross-references your features against test files — shows what's tested and what's flying blind |
| **AI Readiness Score** | 5-dimension assessment (A–F grade) of whether your codebase is structured for safe AI-assisted development |
| **Health Score** | One number across 20+ checks: tests, security, CI/CD, documentation, dependency health, project structure |
| **Dependency Health Check** | Flags legacy/deprecated packages and missing security configurations that create supply chain risk |
| **Prioritized Fix Plan** | Week-by-week remediation roadmap with investment tiers, ROI projection, and hiring guidance |
| **Exportable PDF** | Professional report you can hand to investors, board members, or your dev team |

---

## How It Works

```
1. Go to systemaudit.dev
2. Paste any GitHub repository URL
3. Get your scan results in under 3 minutes
```

That's it. No setup. No install. No developer required.

The system automatically detects your project's real source code size — excluding config files, lock files, and dependencies — and adjusts the depth of analysis accordingly.

---

## Who It's For

### Founders & CEOs
> "I hired a dev team 6 months ago. Are they building something solid, or am I burning cash?"

Scan your repo. See the architecture, risks, and health score in plain English. Make informed decisions without needing to read code.

### Investors & Acquirers
> "We're doing due diligence on a tech company. How do we evaluate their codebase?"

Get an instant technical overview — architecture quality, security posture, dependency risks, and maintenance burden — in minutes instead of weeks. If a buyer or investor will rely on the result, ask for the [due diligence review](https://systemaudit.dev/due-diligence), which a person checks and signs.

### CTOs & Tech Leads
> "We ship fast but I'm not sure what we've accumulated in technical debt."

Run periodic scans to track system health. See your dependency graph, detect circular dependencies, and get a prioritized fix plan with effort estimates your team can execute on immediately.

### Teams Using AI Code Tools
> "We're generating code with AI but we have no idea if the output is maintainable."

SystemAudit scores your codebase across 5 AI-readiness dimensions and tells you exactly where AI modifications are safe vs. risky.

---

## Sample Report

Here's what a real report looks like — every section written for decision-makers, not just developers:

<details>
<summary><strong>📊 The Bottom Line</strong></summary>

> This is a solid AI document search platform with a quality score of 78/100. The core system is well-built, but some user data is stored insecurely on devices and key components are too complex to modify quickly. Your architecture is strong — the risk is in the details.

</details>

<details>
<summary><strong>🔴 Business Risks</strong></summary>

| Risk | Severity | Cost to Fix | Cost if Ignored |
|---|---|---|---|
| Customer conversations stored without encryption | Critical | $800 – $1,500 (1-2 days) | Risk of failing enterprise security reviews |
| User access controls can fail silently | High | $800 – $2,400 (1-3 days) | Increased support tickets, potential data access issues |
| Code too complex to modify quickly | High | $2,500 – $5,000 (1-2 weeks) | Feature delivery slows as complexity compounds |

Each risk includes **who it affects**, **what happens if you ignore it**, and **exactly what to fix**.

</details>

<details>
<summary><strong>🔗 Architecture Analysis</strong></summary>

| Finding | What It Means |
|---|---|
| 3 circular dependencies detected | Files depend on each other in a loop — changes to one can break the others unexpectedly |
| `src/lib/utils.ts` imported by 23 files | Single point of failure — any bug here ripples across the entire system |
| 8 orphaned files with no connections | Dead code adding confusion and maintenance cost |
| Average coupling: 2.4 imports per file | Moderate — refactoring individual modules is feasible |

These findings are deterministic — extracted directly from your source code, not estimated by AI.

</details>

<details>
<summary><strong>🛡️ Security Scan</strong></summary>

| Pattern | Severity | Location |
|---|---|---|
| SQL string concatenation with user input | Critical | `src/api/users.ts:47` |
| Hardcoded API key | Critical | `src/config/payments.ts:12` |
| innerHTML without sanitization | High | `src/components/preview.tsx:89` |
| Sensitive data in console output | Medium | `src/auth/login.ts:34` |

Exact file, line number, and code snippet for each finding — no ambiguity about what needs to change.

</details>

<details>
<summary><strong>🧠 AI Readiness Score</strong></summary>

| Dimension | Score | What It Means |
|---|---|---|
| Code Clarity | 72/100 | Developers understand the system quickly, but large components take 2-3x longer to change |
| Test Coverage | 65/100 | E2E tests catch major regressions, but lack of unit tests means refactoring is risky |
| Modularity | 82/100 | Clean module boundaries — but some components handle too many concerns |
| Documentation | 85/100 | Strong README, architecture diagrams, JSDoc on key modules |
| Type Safety | 88/100 | Full TypeScript across 353 files. Compiler catches most errors before runtime |

**Overall: B (78/100)** — AI can safely modify most of this system with moderate oversight.

</details>

<details>
<summary><strong>💰 Investment & ROI</strong></summary>

| Priority | Timeline | Cost | What It Fixes |
|---|---|---|---|
| **Urgent** — Fix Now | 3-5 days | $2,000 – $5,000 | Security issues that could block enterprise sales |
| **Recommended** — Next Sprint | 1-2 weeks | $4,000 – $8,000 | Code complexity causing development slowdowns |
| **Optional** — When Ready | 2-4 days | $1,500 – $4,000 | Monitoring and automated quality checks |

Plus: **Quick wins** your team can start this week, and **who you need** (existing team vs. outside help).

</details>

---

## What It Scans

The hosted scan maps structure, lists dependencies and looks for exposed secrets in projects written in the languages below. Its security checks go deepest on JavaScript and TypeScript: most of its code-level rules, and the check for packages with known vulnerabilities, are built for them, so it finds fewer security problems in other languages.

Frameworks it recognises:

| Language | Frameworks |
|---|---|
| **JavaScript / TypeScript** | Next.js, React, Express, Fastify, Koa |
| **Python** | Django, FastAPI, Flask |
| **Java / Kotlin** | Spring Boot (Maven, Gradle) |
| **Go** | Gin, Echo, Chi, Fiber |
| **Rust** | Actix, Axum, Rocket |
| **C# / .NET** | ASP.NET Core |
| **PHP** | Laravel, Symfony |
| **Ruby** | Ruby on Rails |
| **General** | Docker, CI/CD pipelines, serverless, monorepos |

---

## Pricing

| | Price | What you get |
|---|---|---|
| **Free scan** | $0 | Every critical and high finding with its exact file and line, handoff and supply chain grades, and your dependencies. Public repositories need no signup; private ones work once you connect GitHub. |
| **Quick Audit** | $19 | One report, up to 150,000 lines. An AI verdict on each urgent finding (real, false alarm or can't tell) and your top five risks in order. |
| **Full Audit** | $49 | Any project up to 150,000 lines. Every finding, the whole fix-first plan, cost estimates, AI readiness grade, PDF, and re-scans of that repository. |
| **Engineer-checked audit** | $299 | Up to 75,000 lines. The Full Audit, with a person checking the findings against your code and signing them. [Request one](https://systemaudit.dev/pricing#engineer-check). |
| **Due diligence review** | from $1,500 | A signed report for an investor or buyer. [Request one](https://systemaudit.dev/due-diligence). |

Projects above 150,000 lines are quoted: support@systemaudit.dev.

Your email, with no payment, also unlocks the interactive architecture map, the written architecture overview, and the locations of medium and low findings.

**Size doesn't change the price** up to 150,000 lines. It changes how many source files the paid analysis reads: up to 80, 160 or 240. Your report says how many it read out of how many you have.

**Money back.** Email us within 14 days for a full refund of a Quick or Full Audit, no reason needed, once per customer.

<div align="center">

[![Start With a Free Scan](https://img.shields.io/badge/Start_With_a_Free_Scan-systemaudit.dev-7c3aed?style=for-the-badge)](https://systemaudit.dev)

</div>

---

## Is My Code Safe?

- Read-only access through GitHub's official API — we never request write scopes
- Source is not stored or cached after the scan completes
- The free scan is fully deterministic: your code is never sent to a language model
- Paid tiers send the selected files to a third-party LLM provider for the
  interpretation layer. That is one external processor — so "nobody ever sees it"
  would not be true, and we would rather say which step involves whom
- A public repository's report opens for anyone who has its link. A private repository's report also checks that the reader is allowed to see it

---

## Tested & Verified

We don't ship and hope — we measure. The grading below is ours, run against a corpus we assembled; it catches regressions reliably and proves nothing to a sceptic. The externally checkable numbers are the ones with denominators, further down.

SystemAudit is continuously tested against a **corpus of 10 real public codebases** spanning different sizes (800 to 600K+ lines of code), languages (TypeScript, Python, Go, Ruby), and architectures (utility libraries, full-stack apps, monorepos, open-source frameworks).

Every report is graded on 4 dimensions: factual accuracy, free tier reliability, full analysis quality, and business translation clarity.

| Metric | Result |
|---|---|
| **Overall quality score** | **10/10 against our own rubric** — we designed the four dimensions and chose the corpus, so read this as a regression signal, not an independent grade |
| **Free scan reliability** | **10/10** — up from 5.9 after hardening |
| **Cost estimate accuracy** | Capped to real-world engineering benchmarks — no inflated scare numbers |
| **Project size accuracy** | Hybrid estimation using GitHub's language data + sampled calibration — no more counting config files or dependencies as "your code" |
| **AI findings** | Checked against your source. One that can't be tied to a file and line is downgraded or dropped. We have not measured a hallucination rate, so we don't quote one |
| **Repos tested** | 10 — from 800-line utilities to 600K+ line enterprise platforms |

**What this doesn't mean:** the free scan still raises false alarms and misses real problems. Every critical and high finding shows its file and line so you can check it. Cost figures are estimates, not quotes.

---

## Engineering Approach

<details>
<summary><strong>The design thinking behind SystemAudit</strong></summary>

### The Core Problem with AI Code Analysis

Most AI code analysis tools send raw source code to a language model and hope for the best. The output sounds confident — but it's often wrong. The model hallucinates vulnerabilities that don't exist, misses ones that do, and produces cost estimates untethered from reality.

We solved this by **not trusting the AI with facts it can get wrong.**

### Two-Layer Architecture

SystemAudit runs two analysis layers — and the order matters.

**Layer 1: Deterministic analysis (zero AI cost).** Before any language model touches the code, we run a comprehensive static analysis pass. This produces hard evidence: exact vulnerability patterns with file and line references, a full import dependency graph with proven circular dependencies, dependency health flags, structure quality metrics, and verified configuration state. These are facts, not opinions.

**Layer 2: AI interpretation (grounded in Layer 1).** The language model receives the selected source files alongside the Layer 1 findings. It can call an urgent finding a false alarm only by pointing to the code that shows it. Its job is to do what AI does well — synthesize patterns, identify architectural concerns, and translate technical findings into business language — while being anchored to evidence it didn't generate.

This is why our reports cite specific files and line numbers for security findings. It's why the cost estimates are calibrated to actual complexity. And it's why the architecture analysis reflects what's really in the codebase rather than what a model pattern-matched from its training data.

### Design Decisions That Matter

**Analysis depth scales with project size.** Larger codebases trigger wider file selection with intelligent prioritization — security-critical paths, high-complexity modules, and architectural entry points come first, up to the file limit for the project's size.

**Multi-pass AI architecture.** Different analysis tasks need different approaches. Architectural reasoning requires broad context and creativity. Risk identification demands precision and evidence. Business translation needs accessibility and calibrated cost awareness. Collapsing these into a single prompt degrades all three. Separating them — with the right sequencing and parallelization — produces higher quality at lower latency.

**Progressive value delivery.** The free scan delivers genuine, actionable findings (security vulnerabilities, dependency issues, structure gaps) — not a teaser with blurred content. This creates informed urgency: users who see real problems in their codebase convert because they understand the value of the full analysis, not because they're curious about what's behind a wall.

**One price up to 150,000 lines.** Bigger projects cost us more to analyse, but a price you can know before scanning is worth more to a buyer than one that moves with a line count.

**Accurate project sizing.** Most code analysis tools count everything in a repository — config files, lock files, dependencies, generated code — and report wildly inflated numbers. SystemAudit uses a hybrid approach: GitHub's own language analysis data (which filters vendored and generated code), combined with sampled real line counts from your actual source files and language-specific calibration. Without cloning the repository, it is still an estimate.

**Continuous quality measurement.** Every change to the analysis pipeline is tested against a corpus of 10 real public repositories across multiple languages, sizes, and architectures. Output quality is automatically graded on factual accuracy, reliability, analysis depth, and business translation clarity. The current score is 10/10 against that rubric, which is our own.

</details>

---

## Open Source

This repository contains the **structure scanner**: rule-based, no AI, MIT-licensed. For any GitHub repository it reports:

- Files, estimated lines of code and the language breakdown
- npm dependencies from the root `package.json`
- The largest files, folder structure, entry points and config files
- Whether there is a README, license, CI, tests, linter, TypeScript, Docker and an example env file

See [real sample output](examples/sample-output.md).

**Not in this repository:** the security rules, secret detection, vulnerable-package checks, import graph, scores and grades, dependency parsing for other languages, and the AI analysis. Those run only in the hosted product at [systemaudit.dev](https://systemaudit.dev).

<details>
<summary><strong>Getting Started</strong></summary>

```bash
git clone https://github.com/nicuk/systemaudit.git
cd systemaudit
npm install

# Scan a repository
npm run scan -- https://github.com/vercel/next.js
```

Add `--json` to save the full result to a file. Set a `GITHUB_TOKEN` environment variable for private repos or higher rate limits.

</details>

---

## Contributing

Contributions welcome. See [open issues](https://github.com/nicuk/systemaudit/issues) or start with:

- Language-specific complexity heuristics beyond LOC
- AST-level security pattern detection
- Git history analysis (commit frequency, bus factor, contributor patterns)
- GitLab and Bitbucket API support
- SBOM (Software Bill of Materials) export
- Vulnerability database cross-referencing for dependencies

## License

[MIT](LICENSE)

---

<div align="center">

**Designed and built by [Nic Chin](https://nicchin.com)** — Fractional CTO & AI Lead Architect

Production AI systems | LLM pipeline design | Deterministic grounding architectures

[**Try SystemAudit Free →**](https://systemaudit.dev)&nbsp;&nbsp;|&nbsp;&nbsp;[**Portfolio →**](https://nicchin.com)

</div>
