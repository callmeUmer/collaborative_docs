/**
 * Access rules for documents, kept as pure functions so they are trivially
 * unit-testable and identical everywhere they are enforced (always server-side).
 *
 * Model: the owner can do everything; a user the document is shared with can
 * read and edit content, but cannot rename, share, or delete.
 */

export type DocumentAccessInfo = {
  ownerId: string;
  sharedUserIds: string[];
};

export function isOwner(doc: DocumentAccessInfo, userId: string): boolean {
  return doc.ownerId === userId;
}

export function canView(doc: DocumentAccessInfo, userId: string): boolean {
  return isOwner(doc, userId) || doc.sharedUserIds.includes(userId);
}

export function canEditContent(doc: DocumentAccessInfo, userId: string): boolean {
  return canView(doc, userId);
}

export function canRename(doc: DocumentAccessInfo, userId: string): boolean {
  return isOwner(doc, userId);
}

export function canShare(doc: DocumentAccessInfo, userId: string): boolean {
  return isOwner(doc, userId);
}

export function canDelete(doc: DocumentAccessInfo, userId: string): boolean {
  return isOwner(doc, userId);
}
