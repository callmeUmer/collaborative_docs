import { NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { canDelete, canEditContent, canRename, canView } from "@/lib/access";
import { handleRoute, jsonError, readJson } from "@/lib/api-helpers";
import { MAX_CONTENT_BYTES, updateDocumentSchema } from "@/lib/validation";
import { getDocumentWithAccess } from "@/lib/documents";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handleRoute(async () => {
    const user = await requireUser();
    const { id } = await params;
    const found = await getDocumentWithAccess(id);
    // 404 (not 403) for both missing and forbidden, so ids can't be probed.
    if (!found || !canView(found.access, user.id)) {
      return jsonError(404, "Document not found");
    }
    return NextResponse.json({ document: found.doc });
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handleRoute(async () => {
    const user = await requireUser();
    const { id } = await params;
    const found = await getDocumentWithAccess(id);
    if (!found || !canView(found.access, user.id)) {
      return jsonError(404, "Document not found");
    }

    const body = await readJson(req);
    if (body === null) return jsonError(400, "Invalid JSON body");
    const { title, content } = updateDocumentSchema.parse(body);

    if (title !== undefined && !canRename(found.access, user.id)) {
      return jsonError(403, "Only the owner can rename this document");
    }
    if (content !== undefined) {
      if (!canEditContent(found.access, user.id)) {
        return jsonError(403, "You don't have edit access");
      }
      if (JSON.stringify(content).length > MAX_CONTENT_BYTES) {
        return jsonError(413, "Document is too large");
      }
    }

    const doc = await prisma.document.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(content !== undefined ? { content: content as Prisma.InputJsonValue } : {}),
      },
    });
    return NextResponse.json({ document: { id: doc.id, title: doc.title, updatedAt: doc.updatedAt } });
  });
}

export async function DELETE(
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
    if (!canDelete(found.access, user.id)) {
      return jsonError(403, "Only the owner can delete this document");
    }
    await prisma.document.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  });
}
