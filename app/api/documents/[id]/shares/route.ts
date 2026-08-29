import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { canShare, canView } from "@/lib/access";
import { handleRoute, jsonError, readJson } from "@/lib/api-helpers";
import { shareSchema } from "@/lib/validation";
import { getDocumentWithAccess } from "@/lib/documents";

export async function POST(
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
    if (!canShare(found.access, user.id)) {
      return jsonError(403, "Only the owner can share this document");
    }

    const body = await readJson(req);
    if (body === null) return jsonError(400, "Invalid JSON body");
    const { email } = shareSchema.parse(body);

    const target = await prisma.user.findUnique({ where: { email } });
    if (!target) return jsonError(404, "No user with that email");
    if (target.id === user.id) {
      return jsonError(400, "You already own this document");
    }
    if (found.access.sharedUserIds.includes(target.id)) {
      return jsonError(409, `Already shared with ${target.name}`);
    }

    await prisma.documentShare.create({
      data: { documentId: id, userId: target.id },
    });
    return NextResponse.json(
      { share: { user: { id: target.id, name: target.name, email: target.email } } },
      { status: 201 },
    );
  });
}
