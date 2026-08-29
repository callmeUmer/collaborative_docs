# Collab Docs

A lightweight collaborative document editor — create, edit, and share rich-text
documents in the browser. Built as a timeboxed take-home exercise.

**Live demo:** https://collab-docs-app.vercel.app
**Source:** https://github.com/callmeUmer/collaborative_docs

**Core features**

- Create, rename, edit, delete, and reopen documents with autosave
- Rich text: bold, italic, underline, strikethrough, H1–H3, bulleted/numbered lists, quotes, undo/redo
- Import a `.txt` or `.md` file as a new editable document (markdown structure is preserved)
- Export any document back to Markdown from the editor toolbar (round-trips with import)
- Share a document with another user by email; owned vs shared documents are clearly separated
- Everything persists in Postgres and is enforced server-side

**Supported upload types:** `.txt` and `.md` only (max 1 MB). This is stated in
the UI; `.docx` was deliberately cut — see [ARCHITECTURE.md](ARCHITECTURE.md).

## Demo accounts

Lightweight email + password auth (scrypt-hashed, demo-grade by design). All
seeded accounts use the password **`password`**, and the login page has
one-click buttons for them. You can also create your own account at `/signup`.

| Name | Email | Password |
|---|---|---|
| Ada Lovelace | `ada@example.com` | `password` |
| Grace Hopper | `grace@example.com` | `password` |
| Alan Turing | `alan@example.com` | `password` |

To try sharing: sign in as Ada, open a document, click **Share**, add
`grace@example.com`, then sign in as Grace (e.g. in a private window) and find it
under **Shared with me**.

## Local setup

Prerequisites: Node 20+, Docker (for Postgres).

```bash
npm install                  # also runs `prisma generate`
npm run db:up                # starts Postgres 16 in Docker (port 5432)
npm run db:migrate           # applies migrations
npm run db:seed              # seeds the three demo users + a welcome doc
npm run dev                  # http://localhost:3000
```

The default `DATABASE_URL` lives in `.env` (`.env.example` shows the shape); the
Docker Compose credentials match it out of the box.

## Tests

```bash
npm test        # vitest: access-control rules, input validation, file import conversion
npm run lint    # eslint (includes React Compiler rules)
npx tsc --noEmit
```

## Project layout

```
app/              pages (App Router) + API route handlers under app/api
components/       React components; editor lives in components/editor/
lib/              db client, auth, access rules, validation, import conversion
prisma/           schema, migrations, seed
tests/            vitest unit tests
```

## More docs

- [ARCHITECTURE.md](ARCHITECTURE.md) — what was prioritized, tradeoffs, next steps
- [AI_WORKFLOW.md](AI_WORKFLOW.md) — how AI tools were used and verified
- [SUBMISSION.md](SUBMISSION.md) — index of all deliverables
