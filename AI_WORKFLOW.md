# AI Workflow Note

## Tools used

- **Claude Code** (Anthropic's CLI agent) drove the implementation: scaffolding,
  writing application code, tests, and docs, and running its own verification
  loops. I directed priorities (document engine first, then simple
  functionality, then sharing), reviewed the output, and made the product calls.

## Where AI materially sped things up

- **Framework drift.** The scaffold came up on Next.js 16 and Prisma 7, both
  newer than the model's training data. Instead of guessing, the agent read the
  docs Next.js now ships inside `node_modules` and the skills Prisma installs
  on init, and caught two real breaking changes up front: route-handler
  `params` are now async, and Prisma 7 requires an explicit driver adapter
  (`@prisma/adapter-pg`). That likely saved an hour of confusing runtime errors.
- **Breadth.** API routes, zod schemas, Tiptap wiring, seed data, and Tailwind
  UI were produced in parallel at a pace no human types.
- **Self-verification.** The agent ran headless-Chromium sessions against the
  dev server that clicked through login → create → format → autosave → reload →
  share → second-user edit → revoke, and read its own screenshots to check
  visual quality — not just "it compiles."

## AI output changed or rejected

- **Prisma version:** npm's `latest` tag resolved to an 8.0 release candidate;
  it was pinned back to stable 7.10.0. An RC has no place in a reviewed build.
- **Autosave loop:** the first implementation used recursive self-invocation to
  drain queued edits; the React Compiler lint rejected it, and it was rewritten
  as an iterative queue drain — simpler and correct for edits arriving mid-save.
- **Type shortcuts:** `unknown`-typed editor content flowed into Prisma and
  Tiptap without explicit boundaries; casts were confined to the two
  serialization edges rather than loosening the schemas.

## How correctness was verified

- **Unit tests (26, vitest)** on the logic where bugs are costly: access-control
  rules, input validation, markdown/text → document conversion.
- **API-level probing with curl** for every route: wrong user, missing auth,
  malformed JSON, empty titles, oversized files, duplicate shares, self-shares,
  revoked access — each checked for the intended status code and message.
- **Browser automation (Playwright)** for the flows a reviewer will actually
  perform, including persistence-after-reload with formatting intact and a
  two-user sharing round trip.
- **Static gates:** `tsc --noEmit`, ESLint (React Compiler rules), and a
  production `next build` all pass clean.

The pattern throughout: AI for speed and breadth, with every feature gated on
an independent check (test, probe, or screenshot) before being called done.
