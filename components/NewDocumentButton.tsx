"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function NewDocumentButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error();
      const { document } = await res.json();
      router.push(`/doc/${document.id}`);
    } catch {
      setBusy(false);
      alert("Could not create the document. Please try again.");
    }
  }

  return (
    <button
      onClick={create}
      disabled={busy}
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {busy ? "Creating…" : "New document"}
    </button>
  );
}
