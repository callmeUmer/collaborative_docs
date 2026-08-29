import { describe, expect, it } from "vitest";
import {
  canDelete,
  canEditContent,
  canRename,
  canShare,
  canView,
  isOwner,
} from "@/lib/access";

const OWNER = "user-owner";
const SHARED = "user-shared";
const STRANGER = "user-stranger";

const doc = { ownerId: OWNER, sharedUserIds: [SHARED] };

describe("document access rules", () => {
  it("recognizes the owner", () => {
    expect(isOwner(doc, OWNER)).toBe(true);
    expect(isOwner(doc, SHARED)).toBe(false);
  });

  it("owner can do everything", () => {
    for (const rule of [canView, canEditContent, canRename, canShare, canDelete]) {
      expect(rule(doc, OWNER)).toBe(true);
    }
  });

  it("shared user can view and edit content only", () => {
    expect(canView(doc, SHARED)).toBe(true);
    expect(canEditContent(doc, SHARED)).toBe(true);
    expect(canRename(doc, SHARED)).toBe(false);
    expect(canShare(doc, SHARED)).toBe(false);
    expect(canDelete(doc, SHARED)).toBe(false);
  });

  it("stranger can do nothing", () => {
    for (const rule of [canView, canEditContent, canRename, canShare, canDelete]) {
      expect(rule(doc, STRANGER)).toBe(false);
    }
  });

  it("document with no shares is private to the owner", () => {
    const solo = { ownerId: OWNER, sharedUserIds: [] };
    expect(canView(solo, OWNER)).toBe(true);
    expect(canView(solo, SHARED)).toBe(false);
  });
});
