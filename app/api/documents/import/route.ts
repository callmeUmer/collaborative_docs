import { NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handleRoute, jsonError } from "@/lib/api-helpers";
import {
  MAX_UPLOAD_BYTES,
  UnsupportedFileError,
  fileToDocument,
} from "@/lib/import";

export async function POST(req: Request) {
  return handleRoute(async () => {
    const user = await requireUser();

    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return jsonError(400, "Expected a multipart form upload");
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      return jsonError(400, "No file provided");
    }
    if (file.size === 0) {
      return jsonError(400, "The file is empty");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return jsonError(413, "File is too large (max 1 MB)");
    }

    let converted;
    try {
      converted = fileToDocument(file.name, await file.text());
    } catch (err) {
      if (err instanceof UnsupportedFileError) return jsonError(415, err.message);
      throw err;
    }

    const doc = await prisma.document.create({
      data: {
        title: converted.title,
        content: converted.content as Prisma.InputJsonValue,
        ownerId: user.id,
      },
    });
    return NextResponse.json({ document: { id: doc.id, title: doc.title } }, { status: 201 });
  });
}
