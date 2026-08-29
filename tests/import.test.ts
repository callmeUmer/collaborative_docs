import { describe, expect, it } from "vitest";
import {
  fileToDocument,
  markdownToTiptap,
  supportedExtension,
  textToTiptap,
  titleFromFilename,
} from "@/lib/import";

describe("supportedExtension", () => {
  it("accepts .txt and .md regardless of case", () => {
    expect(supportedExtension("notes.txt")).toBe(".txt");
    expect(supportedExtension("README.MD")).toBe(".md");
  });

  it("rejects other types", () => {
    expect(supportedExtension("report.docx")).toBeNull();
    expect(supportedExtension("archive.tar.gz")).toBeNull();
    expect(supportedExtension("no-extension")).toBeNull();
  });
});

describe("titleFromFilename", () => {
  it("strips the extension", () => {
    expect(titleFromFilename("Q3 Roadmap.md")).toBe("Q3 Roadmap");
  });

  it("falls back for empty basenames", () => {
    expect(titleFromFilename(".md")).toBe("Imported document");
  });
});

describe("textToTiptap", () => {
  it("turns blank-line-separated blocks into paragraphs", () => {
    const doc = textToTiptap("First paragraph.\n\nSecond paragraph.");
    expect(doc.type).toBe("doc");
    expect(doc.content).toHaveLength(2);
    expect(doc.content[0]).toMatchObject({
      type: "paragraph",
      content: [{ type: "text", text: "First paragraph." }],
    });
  });

  it("keeps single newlines as hard breaks within a paragraph", () => {
    const doc = textToTiptap("line one\nline two");
    const para = doc.content[0] as { content: { type: string }[] };
    expect(para.content.map((n) => n.type)).toEqual(["text", "hardBreak", "text"]);
  });

  it("produces a valid empty doc for whitespace-only input", () => {
    expect(textToTiptap("  \n\n  ").content).toEqual([{ type: "paragraph" }]);
  });
});

describe("markdownToTiptap", () => {
  it("converts headings, lists, and emphasis into document structure", () => {
    const doc = markdownToTiptap(
      "# Title\n\nSome **bold** and *italic* text.\n\n- one\n- two\n",
    );
    const types = (doc.content as { type: string }[]).map((n) => n.type);
    expect(types).toEqual(["heading", "paragraph", "bulletList"]);

    const heading = doc.content[0] as { attrs: { level: number } };
    expect(heading.attrs.level).toBe(1);

    const para = JSON.stringify(doc.content[1]);
    expect(para).toContain('"bold"');
    expect(para).toContain('"italic"');
  });

  it("converts ordered lists", () => {
    const doc = markdownToTiptap("1. first\n2. second\n");
    expect((doc.content[0] as { type: string }).type).toBe("orderedList");
  });
});

describe("fileToDocument", () => {
  it("routes .md through the markdown converter", () => {
    const { title, content } = fileToDocument("Spec.md", "# Heading");
    expect(title).toBe("Spec");
    expect((content.content[0] as { type: string }).type).toBe("heading");
  });

  it("routes .txt through the plain-text converter", () => {
    const { content } = fileToDocument("notes.txt", "# not a heading");
    expect((content.content[0] as { type: string }).type).toBe("paragraph");
  });

  it("throws a typed error for unsupported files", () => {
    expect(() => fileToDocument("virus.exe", "boo")).toThrowError(/Unsupported/);
  });
});
