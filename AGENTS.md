<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
# Collab Take-Home: Collaborative Document Editor

A lightweight Google-Docs-inspired collaborative document editor. This is a timeboxed
take-home assessment — the goal is a strong, coherent product slice, not feature breadth.
Evaluators care about product judgment, deliberate scope cuts, full-stack execution, and
a polished editing experience.

## Build Priorities (work in this order — do not skip ahead)

**Phase 1 — Document engine (highest priority, get this rock solid first)**
- Create, rename, edit, save, and reopen documents
- Rich-text editing: bold, italic, underline, headings (H1/H2/H3), bulleted + numbered lists
- Autosave (debounced) with a visible save-state indicator ("Saving… / Saved")
- Persistence: content survives refresh with formatting intact
- Document list (home page) → editor page flow

**Phase 2 — Simple core functionality**
- File upload: import `.txt` and `.md` files as new editable documents
  (markdown converted to rich text; supported types stated clearly in the UI and README)
- Basic validation and error handling (empty titles, oversized/unsupported uploads, 404s)
- Delete a document (owner only)

**Phase 3 — Sharing**
- Lightweight auth: seeded users + simple email-based login (no passwords/OAuth — keep it
  demonstrable for reviewers; state this tradeoff in the README)
- Document owner model; owner can grant another user access by email
- "My documents" vs "Shared with me" clearly distinguished in the UI
- Shared users can open and edit; only the owner can rename, share, or delete

**Phase 4 — Optional stretch (ONLY after Phases 1–3 are complete, tested, and deployed)**
- Candidates in order of value: export to Markdown/PDF, version history, role-based
  permissions (viewer vs editor), presence indicators
- Never sacrifice core polish for stretch features

## Stack (decided — do not relitigate)

- **Next.js (App Router) + TypeScript** — one repo, one deploy, API routes for the backend
- **Tiptap** for the editor (ProseMirror-based; stores content as JSON — persist the JSON)
- **Prisma + Postgres** (Neon free tier in prod; local Postgres or Neon branch for dev)
- **Tailwind CSS** for styling — clean and minimal, no component-library bloat
- **Deployment: Vercel** (free tier; reviewers must not need to pay for anything)
- **Tests: Vitest** — at least one meaningful automated test is a hard requirement
  (good targets: document CRUD API, sharing access control, md→doc import conversion)

## Data model (keep it this simple)

- `User` — id, email, name (seeded accounts)
- `Document` — id, title, content (Tiptap JSON), ownerId, createdAt, updatedAt
- `DocumentShare` — documentId, userId, (role — only if Phase 4 reached)

## Conventions

- API routes under `app/api/`; every route validates input (zod) and returns proper
  status codes with JSON error bodies
- Access control enforced **server-side** on every document read/write, not just in the UI
- Keep components small; editor logic lives in one place (`components/editor/`)
- No premature abstraction — this is a small app; three similar lines beat one clever helper
- Commit in small, logical increments with clear messages (delivery discipline is evaluated)

## Required deliverables (track these — incomplete deliverables sink the submission)

- [ ] Working deployed app (Vercel URL) with seeded test accounts reviewers can use
- [ ] `README.md` — local setup/run instructions, supported upload types, test credentials
- [ ] `ARCHITECTURE.md` — short note: what was prioritized and why, tradeoffs, what's next
      with 2–4 more hours
- [ ] `AI_WORKFLOW.md` — which AI tools were used, where they helped, what was
      changed/rejected, how correctness was verified
- [ ] `SUBMISSION.md` — index of everything included
- [ ] At least one meaningful automated test (run in README instructions)
- [ ] Walkthrough video URL in a text file (3–5 min; user records this)
- [ ] Everything collected into one Google Drive folder (user handles final upload)

## Explicit scope cuts (state these in ARCHITECTURE.md, don't build them)

- No real-time collaborative editing (CRDT/OT) — out of scope for the timebox
- No password auth / OAuth — mocked login with seeded users is deliberate
- No `.docx` import in v1 — `.txt`/`.md` only, clearly labeled
- No folders, search, or comments unless Phase 4 is reached

## Definition of done for any phase

Works end-to-end in the browser → persists across refresh → handles the obvious error
case → deployed build still works. Only then move to the next phase.
