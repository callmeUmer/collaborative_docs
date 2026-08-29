# Submission Contents

## Included in this folder

- **Source code** — `collab-docs-source.zip` (also browsable, with full commit history, at
  https://github.com/callmeUmer/collaborative_docs)
- **[README.md](README.md)** — local setup and run instructions, demo accounts, supported upload types
- **[ARCHITECTURE.md](ARCHITECTURE.md)** — priorities, tradeoffs, deliberate scope cuts, next steps
- **[AI_WORKFLOW.md](AI_WORKFLOW.md)** — AI tools used, what was changed/rejected, verification approach
- **VIDEO_URL.txt** — walkthrough video link *(to be added)*
- **Live deployment** — https://collab-docs-app.vercel.app (Vercel + Prisma Postgres)

## Quick review path

1. Open the live URL (or `npm install && npm run db:up && npm run db:migrate && npm run db:seed && npm run dev`)
2. Sign in as **Ada Lovelace** (one click; all demo accounts use the password `password`, or create your own account via `/signup`)
3. Create a document; format text (bold/italic/underline, headings, lists); watch the autosave indicator; reload to confirm persistence
4. Import a `.md` file from the home page — it becomes an editable document with structure preserved
5. Open a document → **Share** → add `grace@example.com`
6. Sign in as **Grace Hopper** (private window works well) → the document appears under **Shared with me**; Grace can edit content but not rename, share, or delete

## Status

- **Working end to end:** document CRUD, rich-text editing with autosave, `.txt`/`.md` import, Markdown export, sharing with owner/collaborator distinction, persistence, validation and error handling, 51 unit tests
- **Incomplete:** real-time co-editing, share roles (viewer/editor), `.docx` import — all deliberate cuts, discussed in ARCHITECTURE.md
- **Next 2–4 hours:** share roles, markdown export, presence indicator, stale-write protection (details in ARCHITECTURE.md)
