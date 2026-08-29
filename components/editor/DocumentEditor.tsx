"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useEditor, EditorContent, type Content } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import { Toolbar } from "@/components/editor/Toolbar";
import { ShareDialog } from "@/components/editor/ShareDialog";

type SaveState = "saved" | "dirty" | "saving" | "error";

const AUTOSAVE_DEBOUNCE_MS = 800;

export function DocumentEditor({
  documentId,
  initialTitle,
  initialContent,
  isOwner,
  ownerName,
  user,
  initialShares,
}: {
  documentId: string;
  initialTitle: string;
  initialContent: unknown;
  isOwner: boolean;
  ownerName: string;
  user: { name: string; email: string };
  initialShares: { id: string; name: string; email: string }[];
}) {
  const [title, setTitle] = useState(initialTitle);
  const [saveState, setSaveState] = useState<SaveState>("saved");

  // Latest unsaved changes; merged into one PATCH per flush.
  const pendingRef = useRef<{ title?: string; content?: unknown }>({});
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingRef = useRef(false);

  // Drains the pending queue, one PATCH at a time; changes that arrive while a
  // request is in flight are picked up by the next loop iteration.
  const flush = useCallback(async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    try {
      while (
        pendingRef.current.title !== undefined ||
        pendingRef.current.content !== undefined
      ) {
        const pending = pendingRef.current;
        pendingRef.current = {};
        setSaveState("saving");
        try {
          const res = await fetch(`/api/documents/${documentId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pending),
          });
          if (!res.ok) throw new Error(`Save failed (${res.status})`);
        } catch {
          // Re-queue what failed so the next edit or retry click resends it.
          pendingRef.current = { ...pending, ...pendingRef.current };
          setSaveState("error");
          return;
        }
      }
      setSaveState("saved");
    } finally {
      savingRef.current = false;
    }
  }, [documentId]);

  const queueSave = useCallback(
    (changes: { title?: string; content?: unknown }) => {
      pendingRef.current = { ...pendingRef.current, ...changes };
      setSaveState("dirty");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => void flush(), AUTOSAVE_DEBOUNCE_MS);
    },
    [flush],
  );

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveState === "dirty" || saveState === "saving" || saveState === "error") {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveState]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false },
      }),
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: initialContent as Content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => queueSave({ content: editor.getJSON() }),
  });

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="mx-auto flex w-full max-w-4xl items-center gap-3 px-4 py-2">
          <Link
            href="/"
            className="rounded p-1.5 text-gray-500 hover:bg-gray-100"
            title="Back to documents"
            aria-label="Back to documents"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>

          <div className="min-w-0 flex-1">
            {isOwner ? (
              <input
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (e.target.value.trim()) queueSave({ title: e.target.value.trim() });
                }}
                aria-label="Document title"
                className="w-full truncate rounded px-1.5 py-0.5 text-sm font-medium outline-none hover:bg-gray-50 focus:bg-gray-50 focus:ring-1 focus:ring-blue-300"
              />
            ) : (
              <div className="truncate px-1.5 text-sm font-medium">
                {title}
                <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-normal text-amber-800">
                  shared by {ownerName}
                </span>
              </div>
            )}
          </div>

          <SaveIndicator state={saveState} onRetry={() => void flush()} />
          <button
            type="button"
            title="Export as Markdown"
            aria-label="Export as Markdown"
            className="rounded p-1.5 text-gray-500 hover:bg-gray-100"
            onClick={async () => {
              // Flush pending edits first, or the export would be stale.
              if (saveState !== "saved") await flush();
              const link = document.createElement("a");
              link.href = `/api/documents/${documentId}/export`;
              link.download = "";
              document.body.appendChild(link);
              link.click();
              link.remove();
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
          </button>
          {isOwner && <ShareDialog documentId={documentId} initialShares={initialShares} />}
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700" title={`${user.name} (${user.email})`}>
            {user.name[0]}
          </span>
        </div>
        <Toolbar editor={editor} />
      </header>

      <main className="flex-1 px-4 py-8">
        <div
          className="mx-auto w-full max-w-3xl cursor-text rounded-lg border border-gray-200 bg-white px-10 py-12 shadow-sm sm:px-14"
          onClick={() => editor?.commands.focus()}
        >
          <EditorContent editor={editor} />
        </div>
      </main>
    </div>
  );
}

function SaveIndicator({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
  if (state === "error") {
    return (
      <button onClick={onRetry} className="shrink-0 text-xs font-medium text-red-600 hover:underline">
        Save failed — retry
      </button>
    );
  }
  const label = state === "saved" ? "Saved" : state === "saving" ? "Saving…" : "Unsaved changes";
  return (
    <span className={`shrink-0 text-xs ${state === "saved" ? "text-gray-400" : "text-gray-500"}`}>
      {label}
    </span>
  );
}
