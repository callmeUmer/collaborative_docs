"use client";

import { useEffect, useRef, useState } from "react";

type SharedUser = { id: string; name: string; email: string };

export function ShareDialog({
  documentId,
  initialShares,
}: {
  documentId: string;
  initialShares: SharedUser[];
}) {
  const [open, setOpen] = useState(false);
  const [shares, setShares] = useState(initialShares);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  async function addShare(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/documents/${documentId}/shares`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not share");
        return;
      }
      setShares((prev) => [...prev, data.share.user]);
      setEmail("");
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  }

  async function removeShare(userId: string) {
    const prev = shares;
    setShares((s) => s.filter((u) => u.id !== userId));
    const res = await fetch(`/api/documents/${documentId}/shares/${userId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setShares(prev); // roll back optimistic removal
      setError("Could not remove access");
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
          <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" /><line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
        </svg>
        Share
        {shares.length > 0 && (
          <span className="rounded-full bg-blue-500 px-1.5 text-[10px]">{shares.length}</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-80 rounded-lg border border-gray-200 bg-white p-4 shadow-lg">
          <h3 className="text-sm font-semibold">Share this document</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            People you add can open and edit it.
          </p>

          <form onSubmit={addShare} className="mt-3 flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@example.com"
              className="min-w-0 flex-1 rounded border border-gray-200 px-2 py-1.5 text-sm focus:border-blue-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !email.trim()}
              className="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy ? "Adding…" : "Add"}
            </button>
          </form>
          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

          <ul className="mt-3 space-y-1">
            {shares.length === 0 && (
              <li className="text-xs text-gray-400">Not shared with anyone yet.</li>
            )}
            {shares.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-2 rounded px-1 py-1 hover:bg-gray-50">
                <span className="min-w-0">
                  <span className="block truncate text-sm">{u.name}</span>
                  <span className="block truncate text-xs text-gray-400">{u.email}</span>
                </span>
                <button
                  onClick={() => removeShare(u.id)}
                  className="shrink-0 text-xs text-gray-400 hover:text-red-600"
                  aria-label={`Remove ${u.name}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
