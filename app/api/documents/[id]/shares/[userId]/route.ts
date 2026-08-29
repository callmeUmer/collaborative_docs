import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { canShare, canView } from "@/lib/access";
import { handleRoute, jsonError } from "@/lib/api-helpers";
import { getDocumentWithAccess } from "@/lib/documents";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; userId: string }> },
) {
  return handleRoute(async () => {
    const user = await requireUser();
    const { id, userId } = await params;
    const found = await getDocumentWithAccess(id);
    if (!found || !canView(found.access, user.id)) {
      return jsonError(404, "Document not found");
    }
    if (!canShare(found.access, user.id)) {
      return jsonError(403, "Only the owner can manage sharing");
    }

    const { count } = await prisma.documentShare.deleteMany({
      where: { documentId: id, userId },
    });
    if (count === 0) return jsonError(404, "That user does not have access");
    return NextResponse.json({ ok: true });
  });
}
