import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handleRoute, jsonError, readJson } from "@/lib/api-helpers";
import { createDocumentSchema } from "@/lib/validation";
import { EMPTY_DOC, listDocumentsFor } from "@/lib/documents";

export async function GET() {
  return handleRoute(async () => {
    const user = await requireUser();
    const { owned, shared } = await listDocumentsFor(user.id);
    return NextResponse.json({ owned, shared });
  });
}

export async function POST(req: Request) {
  return handleRoute(async () => {
    const user = await requireUser();
    const body = await readJson(req);
    if (body === null) return jsonError(400, "Invalid JSON body");
    const { title } = createDocumentSchema.parse(body);

    const doc = await prisma.document.create({
      data: {
        title: title ?? "Untitled document",
        content: EMPTY_DOC,
        ownerId: user.id,
      },
    });
    return NextResponse.json({ document: doc }, { status: 201 });
  });
}
