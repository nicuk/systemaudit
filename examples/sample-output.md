# Sample Scan Output

This is the open-source scanner's own output for `expressjs/express`, run on December 24, 2026 with `npm run scan -- https://github.com/expressjs/express`. Lines of code are partly estimated from file sizes.

```
============================================================
  expressjs/express
  Fast, unopinionated, minimalist web framework for node.
============================================================

  Files:         216
  Lines of Code: 18,146
  Dependencies:  44
  Max Depth:     6

  Languages:
    JavaScript      79.2%  ██████████████████████████  (142 files)
    Markdown        18.2%  ██████  (4 files)
    YAML             1.8%  █  (7 files)
    JSON             0.6%    (1 files)
    HTML             0.1%    (8 files)
    CSS              0.1%    (4 files)

  Health Check:
    ✓ README    ✓ License    ✓ CI/CD
    ✓ Tests     ✓ Linter     ✗ TypeScript
    ✗ Docker    ✗ Env Example

  Largest Files:
    test/app.router.js                               746 LOC  [high]
    test/res.sendFile.js                             678 LOC  [high]
    test/express.urlencoded.js                       669 LOC  [high]
    lib/response.js                                  627 LOC  [high]
    test/express.json.js                             592 LOC  [high]

  Top-Level Structure:
    /.github
    /examples
    /lib
    /test

  Entry Points:
    → examples/auth/index.js
    → examples/content-negotiation/index.js
    → examples/cookie-sessions/index.js
    → examples/cookies/index.js
    → examples/downloads/index.js

============================================================
  Scan complete. Full JSON available via --json flag.
============================================================
```

## What the Hosted Product Adds (via systemaudit.dev)

The CLI scan above provides the structural foundation. When you run the same repo through [systemaudit.dev](https://systemaudit.dev), you get the security scan and grades for free. The $49 Full Audit adds:

**For developers:**
- **Architecture Diagram** — Mermaid.js visualization of component relationships
- **Risk Matrix** — Security, reliability, scalability, and maintainability risks ranked by severity
- **Technical Debt Inventory** — Each item with estimated fix effort and priority
- **AI Readiness Score** — 0-100 score with breakdown across 5 dimensions
- **Prioritized Recommendations** — What to fix first and why, with effort and impact tags

**For business stakeholders:**
- **The Bottom Line** — Plain-English summary of system health and business implications
- **Business Risk Translation** — Each technical finding rewritten with "who it affects", "cost to fix", and "cost if ignored"
- **Investment Required** — Three-tier breakdown (urgent / recommended / optional) with dollar ranges and timelines
- **ROI Projection** — What the investment prevents in terms of lost revenue, delayed features, or compliance failures
- **Who You Need** — Whether your existing team can handle it or you need outside help
- **Quick Wins** — Specific actions your team can take this week
- **Exportable PDF** — Hand it to your board, investors, or development lead
