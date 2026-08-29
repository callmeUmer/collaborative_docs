# Collab Docs — Submission

A lightweight collaborative document editor: create, format, import, export, and
share rich-text documents. Built as a timeboxed take-home.

## Links

| What | Where |
|---|---|
| **Live app** | https://collab-docs-app.vercel.app |
| **Source code** | https://github.com/callmeUmer/collaborative_docs |
| **Walkthrough video** | https://youtu.be/4t0VEmu97Pc |
| **Drive folder** | https://drive.google.com/drive/folders/1QJESx90MzG0lJc4MWQCFqBMlWlXq10GU |

## Test accounts

Sign in with one click on the login page, or type the email and password. You can
also create your own account at `/signup`.

| Name | Email | Password |
|---|---|---|
| Ada Lovelace | `ada@example.com` | `password` |
| Grace Hopper | `grace@example.com` | `password` |
| Alan Turing | `alan@example.com` | `password` |

**To see sharing in action:** sign in as Ada, open a document, click **Share**, add
`grace@example.com`. Then open a private window, sign in as Grace, and the document
appears under **Shared with me** — editable, but Grace cannot rename, share, or
delete it.

## Features

### Document creation and editing

- Create, rename, and delete documents (delete is owner-only, with confirmation)
- Rename inline from the editor header
- Reopen any document with formatting intact
- **Rich text:** bold, italic, underline, strikethrough, inline code
- **Headings:** H1, H2, H3
- **Lists:** bulleted and numbered, including nested lists
- Blockquotes, code blocks, horizontal rules
- Undo / redo
- Keyboard shortcuts (⌘/Ctrl + B, I, U) alongside the toolbar
- Markdown input rules — typing `# `, `## `, `- `, or `1. ` creates the block
- **Autosave**, debounced, with an explicit state indicator: Saved / Saving… /
  Unsaved changes / Save failed — retry
- Failed saves re-queue and are recoverable; a warning fires if you close the tab
  with unsaved work

### File upload / import

- Import a **`.txt`** or **`.md`** file as a new editable document
- Markdown converts to real document structure — headings, lists, emphasis, links,
  and code blocks become editor nodes, not flattened text
- Plain text converts to paragraphs, preserving line breaks
- The filename becomes the document title
- **Supported types are stated in the UI.** Limits: `.txt` and `.md` only, 1 MB max
- Validation with clear errors for unsupported types, empty files, and oversized files

### Export (stretch feature)

- Export any document back to **Markdown** from the editor toolbar
- Handles every node the editor produces: headings, all marks, links, nested lists
  with correct indentation, quotes, code blocks, rules, hard breaks
- Correct escaping, so text containing `*` or `[` survives a re-import
- Unicode-safe filenames (RFC 5987)
- Pending autosaves are flushed before download, so the file always matches the screen
- **Verified by round-trip test:** markdown → document → markdown returns an
  identical file, and a second cycle is stable

### Accounts and sessions

- Sign-up with name, email, and password (minimum 6 characters)
- Passwords hashed with scrypt (salted, constant-time comparison) — no plaintext
- Login by email and password; three seeded demo accounts with one-click sign-in
- Unknown email and wrong password return the same message, so accounts can't be
  enumerated
- Session is an httpOnly cookie; sign-out clears it

### Sharing

- Every document has an **owner**
- The owner shares by email from a dialog in the editor and can revoke access
- **Owned vs shared is visually distinct:** separate "My documents" and "Shared with
  me" lists, plus a "shared by <name>" badge on shared documents
- A collaborator can open and edit content
- A collaborator **cannot** rename, share, or delete — the Share button and title
  field are not shown, and the API rejects the attempt
- Enforced **server-side on every route** — hiding UI is not the security boundary
- Documents you can't access return 404 rather than 403, so IDs can't be probed
- Deleting a document cleanly removes it from collaborators' lists

### Persistence

- Postgres (Prisma ORM); documents, users, and shares all persist
- Content stored as editor JSON in a `jsonb` column, so formatting round-trips exactly
- Everything survives refresh, sign-out, and redeploy

### Validation and error handling

- Every API route validates input with zod and returns typed JSON errors with
  correct status codes (400, 401, 403, 404, 409, 413, 415, 405)
- Empty or overlong titles, malformed JSON, oversized documents, duplicate shares,
  self-shares, and unknown recipients are all handled explicitly
- Friendly 404 page for missing or inaccessible documents
- Inline, human-readable errors in the UI

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript |
| Editor | Tiptap 3 (ProseMirror) — content persisted as JSON |
| Database | Postgres via Prisma 7 |
| Styling | Tailwind CSS 4 |
| Tests | Vitest |
| Hosting | Vercel + Prisma Postgres |

## Running locally

Requires Node 20+ and Docker.

```bash
npm install       # also generates the Prisma client
npm run db:up     # Postgres in Docker
npm run db:migrate
npm run db:seed   # demo users + a welcome document
npm run dev       # http://localhost:3000
```

```bash
npm test          # 51 unit tests
npm run lint
npx tsc --noEmit
```

## How it was verified

- **51 unit tests** covering access-control rules, input validation, markdown
  import conversion, and export round-tripping
- **44-assertion API audit** run against local dev, a production build, and the
  live deployment — covering auth, forged sessions, CRUD, permissions for owner /
  collaborator / stranger, import limits, sharing edge cases, and logout
- **Browser automation** for the real flows: keyboard formatting, undo/redo,
  persistence after reload, autosave failure and retry, file import through the
  file picker, export download, and a two-user sharing round trip
- Typecheck, lint, and a clean production build all pass

## Deliberate scope cuts

- **No real-time co-editing (CRDT/OT).** The single largest time sink. Sharing gives
  sequential collaboration; the JSON persistence model leaves room to add Yjs later.
  Concurrent editors won't corrupt a document, but last write wins.
- **No `.docx` import** — needs a conversion library and fidelity decisions. `.txt`
  and `.md` already prove the pipeline. Stated in the UI.
- **Auth is demo-grade** — real signup and hashed passwords, but no OAuth, password
  reset, rate limiting, or sessions table.
- **No share roles** (viewer vs editor), folders, search, or comments.

## What I'd build next, with another 2–4 hours

1. **Share roles** — a `role` column on the share table; the access rules are
   already pure functions in one file, so this is a contained change.
2. **Presence indicator** — lightweight polling ("Grace opened this 2m ago"), the
   honest budget version of real-time.
3. **Stale-write protection** — send `updatedAt` with each save and reject stale
   writes with a "changed elsewhere" banner.
4. **PDF export** — reuse the export route with a print stylesheet.

## AI workflow

Built with **Claude Code**, directing it phase by phase: document engine first, then
file handling, then sharing, with stretch work last.

**Where it materially helped:** the scaffold came up on Next.js 16 and Prisma 7, both
newer than the model's training data. Rather than guessing, it read the docs shipped
inside `node_modules` and caught two breaking changes up front — async route params
and Prisma 7's required driver adapter — saving an hour of confusing runtime errors.
It also covered breadth quickly: routes, schemas, editor wiring, and UI in parallel.

**What I changed or rejected:** npm resolved Prisma to an 8.0 release candidate, which
I pinned back to stable — an RC has no place in a reviewed build. The first autosave
implementation used recursive self-invocation; the React Compiler lint flagged it and
it was rewritten as an iterative queue drain, which is simpler and handles edits
arriving mid-save correctly. I also removed 90 vendor files a tool had committed.

**How correctness was verified:** every feature was gated on an independent check
before being called done — unit tests, API probes of the error paths, or browser
automation. That caught real bugs, including an export defect where code blocks
gained a blank line on every round trip, which would have silently corrupted files.

## Status

**Working end to end:** document CRUD, rich-text editing with autosave, `.txt`/`.md`
import, Markdown export, signup and login, sharing with owner/collaborator
permissions, persistence, validation and error handling.

**Incomplete by choice:** real-time co-editing, share roles, `.docx` import,
comments — each listed above with the reasoning.
