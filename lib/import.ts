import { marked } from "marked";
import { generateJSON } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";

/**
 * File import: turns an uploaded .txt or .md file into a Tiptap document.
 * Markdown goes through marked → HTML → generateJSON so headings, lists,
 * emphasis, and code blocks survive as real document structure.
 * (.docx is a deliberate scope cut — see ARCHITECTURE.md.)
 */

export const SUPPORTED_EXTENSIONS = [".txt", ".md"] as const;
export const MAX_UPLOAD_BYTES = 1_000_000; // 1 MB

export function supportedExtension(filename: string): string | null {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  return (SUPPORTED_EXTENSIONS as readonly string[]).includes(ext) ? ext : null;
}

export function titleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").trim();
  return base || "Imported document";
}

type TiptapDoc = { type: "doc"; content: unknown[] };

/** Plain text: blank-line-separated blocks become paragraphs. */
export function textToTiptap(text: string): TiptapDoc {
  const blocks = text
    .replace(/^﻿/, "")
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const content = blocks.map((block) => ({
    type: "paragraph",
    // Single newlines inside a block are kept as hard breaks.
    content: block.split(/\r?\n/).flatMap((line, i) => {
      const nodes: unknown[] = [];
      if (i > 0) nodes.push({ type: "hardBreak" });
      if (line) nodes.push({ type: "text", text: line });
      return nodes;
    }),
  }));

  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

export function markdownToTiptap(markdown: string): TiptapDoc {
  const html = marked.parse(markdown.replace(/^﻿/, ""), { async: false });
  return generateJSON(html, [StarterKit]) as TiptapDoc;
}

export function fileToDocument(
  filename: string,
  text: string,
): { title: string; content: TiptapDoc } {
  const ext = supportedExtension(filename);
  if (!ext) {
    throw new UnsupportedFileError(
      `Unsupported file type. Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`,
    );
  }
  const title = titleFromFilename(filename);
  const content = ext === ".md" ? markdownToTiptap(text) : textToTiptap(text);
  return { title, content };
}

export class UnsupportedFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedFileError";
  }
}
