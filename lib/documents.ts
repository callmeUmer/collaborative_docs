import { prisma } from "@/lib/db";
import { DocumentAccessInfo } from "@/lib/access";

export const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

/** Owned and shared documents for the home page, newest-updated first. */
export async function listDocumentsFor(userId: string) {
  const [owned, shared] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: "desc" },
      select: documentListSelect,
    }),
    prisma.document.findMany({
      where: { shares: { some: { userId } } },
      orderBy: { updatedAt: "desc" },
      select: documentListSelect,
    }),
  ]);
  return { owned, shared };
}

const documentListSelect = {
  id: true,
  title: true,
  updatedAt: true,
  ownerId: true,
  owner: { select: { name: true, email: true } },
} as const;

/** Full document plus the flattened access info the rules in lib/access.ts use. */
export async function getDocumentWithAccess(id: string) {
  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      shares: { include: { user: { select: { id: true, name: true, email: true } } } },
    },
  });
  if (!doc) return null;
  const access: DocumentAccessInfo = {
    ownerId: doc.ownerId,
    sharedUserIds: doc.shares.map((s) => s.userId),
  };
  return { doc, access };
}
