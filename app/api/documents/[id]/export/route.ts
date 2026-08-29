import { requireUser } from "@/lib/auth";
import { canView } from "@/lib/access";
import { handleRoute, jsonError } from "@/lib/api-helpers";
import { getDocumentWithAccess } from "@/lib/documents";
import { markdownFilename, tiptapToMarkdown } from "@/lib/export";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handleRoute(async () => {
    const user = await requireUser();
    const { id } = await params;
    const found = await getDocumentWithAccess(id);
    if (!found || !canView(found.access, user.id)) {
      return jsonError(404, "Document not found");
    }

    const markdown = tiptapToMarkdown(found.doc.content);
    const filename = markdownFilename(found.doc.title);

    return new Response(markdown, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        // RFC 5987 filename* carries non-ASCII titles safely.
        "Content-Disposition": `attachment; filename="${filename.replace(/[^\x20-\x7e]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    });
  });
}
