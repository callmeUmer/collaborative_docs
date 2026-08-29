"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export function ImportButton() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/documents/import", { method: "POST", body: form });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Import failed");
        return;
      }
      router.push(`/doc/${data.document.id}`);
    } catch {
      setError("Network error during upload");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="file"
        accept=".txt,.md"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // allow re-selecting the same file
          if (file) void upload(file);
        }}
      />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        title="Import a .txt or .md file as a new document"
        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
      >
        {busy ? "Importing…" : "Import .txt /.md"}
      </button>
      {error && (
        <p className="absolute right-0 top-full mt-1 w-64 rounded border border-red-200 bg-red-50 px-2 py-1 text-right text-xs text-red-700 shadow-sm">
          {error}
        </p>
      )}
    </div>
  );
}
