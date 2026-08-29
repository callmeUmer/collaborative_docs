import { describe, expect, it } from "vitest";
import { markdownFilename, tiptapToMarkdown } from "@/lib/export";
import { markdownToTiptap } from "@/lib/import";

const doc = (...content: unknown[]) => ({ type: "doc", content });
const text = (t: string, marks?: string[]) => ({
  type: "text",
  text: t,
  ...(marks ? { marks: marks.map((type) => ({ type })) } : {}),
});
const para = (...content: unknown[]) => ({ type: "paragraph", content });
const item = (...content: unknown[]) => ({ type: "listItem", content });

describe("tiptapToMarkdown", () => {
  it("renders headings at the right level", () => {
    expect(tiptapToMarkdown(doc({ type: "heading", attrs: { level: 2 }, content: [text("Title")] }))).toBe(
      "## Title\n",
    );
  });

  it("renders each inline mark", () => {
    expect(tiptapToMarkdown(doc(para(text("b", ["bold"]))))).toBe("**b**\n");
    expect(tiptapToMarkdown(doc(para(text("i", ["italic"]))))).toBe("*i*\n");
    expect(tiptapToMarkdown(doc(para(text("s", ["strike"]))))).toBe("~~s~~\n");
    // Markdown has no underline, so we emit inline HTML.
    expect(tiptapToMarkdown(doc(para(text("u", ["underline"]))))).toBe("<u>u</u>\n");
    expect(tiptapToMarkdown(doc(para(text("c", ["code"]))))).toBe("`c`\n");
  });

  it("combines marks and keeps surrounding spaces outside the markers", () => {
    expect(tiptapToMarkdown(doc(para(text("both", ["bold", "italic"]))))).toBe("***both***\n");
    expect(tiptapToMarkdown(doc(para(text("a "), text("b ", ["bold"]), text("c"))))).toBe(
      "a **b** c\n",
    );
  });

  it("renders links", () => {
    const linked = {
      type: "text",
      text: "site",
      marks: [{ type: "link", attrs: { href: "https://example.com" } }],
    };
    expect(tiptapToMarkdown(doc(para(linked)))).toBe("[site](https://example.com)\n");
  });

  it("renders bulleted and numbered lists", () => {
    expect(
      tiptapToMarkdown(doc({ type: "bulletList", content: [item(para(text("a"))), item(para(text("b")))] })),
    ).toBe("- a\n- b\n");

    expect(
      tiptapToMarkdown(doc({ type: "orderedList", content: [item(para(text("x"))), item(para(text("y")))] })),
    ).toBe("1. x\n2. y\n");
  });

  it("honours an ordered list start attribute", () => {
    expect(
      tiptapToMarkdown(
        doc({ type: "orderedList", attrs: { start: 3 }, content: [item(para(text("third")))] }),
      ),
    ).toBe("3. third\n");
  });

  it("indents nested lists", () => {
    const nested = doc({
      type: "bulletList",
      content: [
        item(para(text("outer")), {
          type: "bulletList",
          content: [item(para(text("inner")))],
        }),
      ],
    });
    expect(tiptapToMarkdown(nested)).toBe("- outer\n\n  - inner\n");
  });

  it("renders blockquotes, code blocks, rules, and hard breaks", () => {
    expect(tiptapToMarkdown(doc({ type: "blockquote", content: [para(text("quoted"))] }))).toBe(
      "> quoted\n",
    );
    expect(
      tiptapToMarkdown(
        doc({ type: "codeBlock", attrs: { language: "ts" }, content: [{ type: "text", text: "const a = 1;" }] }),
      ),
    ).toBe("```ts\nconst a = 1;\n```\n");
    expect(tiptapToMarkdown(doc({ type: "horizontalRule" }))).toBe("---\n");
    expect(tiptapToMarkdown(doc(para(text("one"), { type: "hardBreak" }, text("two"))))).toBe(
      "one  \ntwo\n",
    );
  });

  it("escapes markdown syntax in plain text", () => {
    expect(tiptapToMarkdown(doc(para(text("a * b _ c [d]"))))).toBe("a \\* b \\_ c \\[d\\]\n");
  });

  it("does not escape inside inline code", () => {
    expect(tiptapToMarkdown(doc(para(text("a*b", ["code"]))))).toBe("`a*b`\n");
  });

  it("returns an empty string for an empty or invalid document", () => {
    expect(tiptapToMarkdown(doc(para()))).toBe("");
    expect(tiptapToMarkdown({ type: "paragraph" })).toBe("");
    expect(tiptapToMarkdown(null)).toBe("");
  });
});

describe("markdown round trip (import → export)", () => {
  it("preserves headings, lists, and emphasis", () => {
    const source = "# Title\n\nSome **bold** and *italic* text.\n\n- one\n- two\n";
    expect(tiptapToMarkdown(markdownToTiptap(source))).toBe(source);
  });

  it("preserves ordered lists, quotes, and code blocks", () => {
    const source = "1. first\n2. second\n\n> quoted\n\n```js\nconst a = 1;\n```\n";
    expect(tiptapToMarkdown(markdownToTiptap(source))).toBe(source);
  });

  it("survives a second round trip unchanged (stable output)", () => {
    const source = "## Heading\n\nText with `code` and a [link](https://example.com).\n";
    const once = tiptapToMarkdown(markdownToTiptap(source));
    const twice = tiptapToMarkdown(markdownToTiptap(once));
    expect(twice).toBe(once);
  });
});

describe("markdownFilename", () => {
  it("uses the title and adds the extension", () => {
    expect(markdownFilename("Q3 Roadmap")).toBe("Q3 Roadmap.md");
  });

  it("strips characters that are illegal in filenames", () => {
    expect(markdownFilename('a/b\\c:d*e?f"g<h>i|j')).toBe("abcdefghij.md");
  });

  it("falls back when the title has no usable characters", () => {
    expect(markdownFilename("///")).toBe("document.md");
    expect(markdownFilename("   ")).toBe("document.md");
  });

  it("keeps unicode titles", () => {
    expect(markdownFilename("Café ✓")).toBe("Café ✓.md");
  });
});
