# Architecture Note

## What this is

A deliberately small full-stack slice of a Google-Docs-like product: document
CRUD with rich text and autosave, file import, and email-based sharing — each
built to work end to end rather than broadly and shallowly.

## Stack and why

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) + TypeScript | One repo, one deploy; server components read the DB directly, route handlers form the API |
| Editor | Tiptap 3 (ProseMirror) | Battle-tested rich-text model; documents serialize to clean JSON, which is what we persist |
| Database | Postgres via Prisma 7 (`jsonb` content column) | Relational fits users/documents/shares; jsonb round-trips the editor structure exactly |
| Styling | Tailwind 4 | Fast to build a coherent, minimal UI without a component library |
| Tests | Vitest | Unit tests on the pure logic that matters most (access rules, validation, import conversion) |

## Priorities (in order)

1. **Document engine first.** Create/rename/edit/save/reopen with debounced
   autosave and a visible save state. If this doesn't feel solid, nothing else
   matters. Autosave drains a pending-changes queue one PATCH at a time, so
   edits made mid-request are never lost, and failures re-queue with a retry
   affordance.
2. **File import.** `.txt`/`.md` become new editable documents. Markdown goes
   through `marked` → HTML → Tiptap's `generateJSON`, so headings, lists, and
   emphasis arrive as real document structure, not flattened text.
3. **Sharing.** Owner shares by email; recipients can open and edit but not
   rename, share, or delete. Owned vs shared documents are visually distinct
   on the home page and in the editor header.
4. **Markdown export** (the one stretch feature). Deliberately chosen as the
   exact inverse of import, which makes it verifiable rather than merely
   present: tests assert that `markdown → document → markdown` returns the
   original text, and that a second cycle is stable. Markdown has no underline,
   so underlines round-trip as inline `<u>` HTML. Exporting flushes any pending
   autosave first, so the file always matches what is on screen.

## Key design decisions

- **Access control is server-side and centralized.** `lib/access.ts` holds pure
  rule functions (`canView`, `canRename`, `canShare`, …) used by every route
  handler and page. The UI hides what you can't do, but the API is the
  enforcement point. Missing and forbidden documents both return 404 so
  document ids can't be probed.
- **Content is stored as Tiptap JSON, not HTML.** No sanitization headaches on
  the write path (the schema validates the envelope and caps size at 1 MB) and
  formatting round-trips exactly.
- **Auth is deliberately demo-grade.** Email + password with signup; passwords
  are salted and hashed with Node's built-in scrypt (no auth dependency), and a
  session is an httpOnly cookie holding the user id. Seeded accounts share the
  password `password` and get one-click sign-in buttons so reviewers can switch
  users instantly to test sharing. Production auth (sessions table, rate
  limiting, OAuth, password reset) is well-understood work that would have eaten
  the timebox without demonstrating anything about the product.
- **Every input path is validated** (zod), and every route returns typed JSON
  errors with correct status codes; a shared `handleRoute` wrapper maps
  auth/validation/unexpected errors to 401/400/500.

## Deliberate scope cuts

- **No real-time collaborative editing** (CRDTs/OT). The largest possible time
  sink; the sharing model gives sequential collaboration (last write wins), and
  the persistence design (JSON document state) would slot a Yjs layer in later.
- **No `.docx` import** — needs a conversion library and fidelity decisions;
  `.txt`/`.md` prove the pipeline. Stated in the UI.
- **No roles on shares** (viewer vs editor), no folders, search, or comments.
- **Single editing session per doc assumed** — concurrent editors won't corrupt
  the document (whole-document saves), but they can overwrite each other.

## With another 2–4 hours

1. **Share roles** — a `role` column on `DocumentShare` (viewer/editor); the
   access-rule layer was shaped so this is a small, contained change.
2. **Presence indicator** — lightweight polling ("Grace opened this 2m ago"),
   the honest budget version of real-time.
3. **Conflict safety** — send `updatedAt` with each PATCH and reject stale
   writes with a "document changed elsewhere" banner.
4. **PDF export** — reuse the export route with a print stylesheet.
