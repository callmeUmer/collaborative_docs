/**
 * Export: turns a Tiptap document back into Markdown — the inverse of
 * lib/import.ts, so an imported file can be exported and re-imported without
 * losing structure.
 *
 * Markdown has no underline, so underlined text is emitted as inline `<u>`
 * HTML, which markdown permits and our importer parses back into an underline
 * mark.
 */

type Node = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: Node[];
};

/** Escapes characters that would otherwise be read as markdown syntax. */
function escapeText(text: string): string {
  return text.replace(/([\\`*_[\]])/g, "\\$1");
}

/**
 * Applies marks to a text node. Leading/trailing spaces are moved outside the
 * emphasis markers, since `** bold **` is not valid emphasis in CommonMark.
 */
function renderText(node: Node): string {
  const raw = node.text ?? "";
  const marks = node.marks ?? [];
  const has = (type: string) => marks.some((m) => m.type === type);

  // Inline code takes precedence and its contents are never escaped.
  if (has("code")) return "`" + raw + "`";

  const [, lead, core, trail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw) as RegExpExecArray;
  if (!core) return raw;

  let out = escapeText(core);
  if (has("bold")) out = `**${out}**`;
  if (has("italic")) out = `*${out}*`;
  if (has("strike")) out = `~~${out}~~`;
  if (has("underline")) out = `<u>${out}</u>`;

  const link = marks.find((m) => m.type === "link");
  const href = link?.attrs?.href;
  if (typeof href === "string" && href) out = `[${out}](${href})`;

  return lead + out + trail;
}

/** Renders the inline children of a block node. */
function renderInline(nodes: Node[] | undefined): string {
  if (!nodes) return "";
  return nodes
    .map((child) => {
      if (child.type === "text") return renderText(child);
      if (child.type === "hardBreak") return "  \n";
      // Unknown inline node: fall back to its text content.
      return renderInline(child.content);
    })
    .join("");
}

function indent(block: string, prefix: string, firstPrefix = prefix): string {
  return block
    .split("\n")
    .map((line, i) => {
      const p = i === 0 ? firstPrefix : prefix;
      return line ? p + line : line.trimEnd();
    })
    .join("\n");
}

/** Renders a block-level node into markdown (without trailing blank line). */
function renderBlock(node: Node): string {
  switch (node.type) {
    case "paragraph":
      return renderInline(node.content);

    case "heading": {
      const level = Math.min(Math.max(Number(node.attrs?.level ?? 1), 1), 6);
      return `${"#".repeat(level)} ${renderInline(node.content)}`;
    }

    case "bulletList":
      return (node.content ?? [])
        .map((item) => indent(renderListItem(item), "  ", "- "))
        .join("\n");

    case "orderedList": {
      const start = Number(node.attrs?.start ?? 1) || 1;
      return (node.content ?? [])
        .map((item, i) => {
          const marker = `${start + i}. `;
          return indent(renderListItem(item), " ".repeat(marker.length), marker);
        })
        .join("\n");
    }

    case "blockquote":
      return indent(renderBlocks(node.content), "> ");

    case "codeBlock": {
      const language = typeof node.attrs?.language === "string" ? node.attrs.language : "";
      // Trailing newlines are dropped: the closing fence supplies the break,
      // otherwise each export/import cycle would grow a blank line.
      const code = (node.content ?? []).map((c) => c.text ?? "").join("").replace(/\n+$/, "");
      return "```" + language + "\n" + code + "\n```";
    }

    case "horizontalRule":
      return "---";

    default:
      // Unknown block: render whatever content it holds rather than dropping it.
      return node.content ? renderBlocks(node.content) : renderInline(node.content);
  }
}

/** A list item holds blocks; nested lists follow their paragraph directly. */
function renderListItem(item: Node): string {
  return (item.content ?? [])
    .map(renderBlock)
    .filter((s) => s !== "")
    .join("\n\n");
}

function renderBlocks(nodes: Node[] | undefined): string {
  return (nodes ?? [])
    .map(renderBlock)
    .filter((block) => block.trim() !== "")
    .join("\n\n");
}

export function tiptapToMarkdown(doc: unknown): string {
  const root = doc as Node | null;
  if (!root || root.type !== "doc") return "";
  const body = renderBlocks(root.content);
  return body ? body + "\n" : "";
}

/** Builds a safe `name.md` filename from a document title. */
export function markdownFilename(title: string): string {
  const safe = Array.from(title)
    // Drop control characters, path separators, and names illegal on Windows.
    .filter((ch) => ch.charCodeAt(0) >= 32 && !'/\\?%*:|"<>'.includes(ch))
    .join("")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
  return `${safe || "document"}.md`;
}
