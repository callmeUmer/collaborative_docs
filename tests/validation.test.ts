import { describe, expect, it } from "vitest";
import {
  loginSchema,
  titleSchema,
  tiptapDocSchema,
  updateDocumentSchema,
} from "@/lib/validation";

describe("titleSchema", () => {
  it("trims and accepts normal titles", () => {
    expect(titleSchema.parse("  Q3 Roadmap ")).toBe("Q3 Roadmap");
  });

  it("rejects empty and whitespace-only titles", () => {
    expect(() => titleSchema.parse("")).toThrow();
    expect(() => titleSchema.parse("   ")).toThrow();
  });

  it("rejects titles over 200 characters", () => {
    expect(() => titleSchema.parse("x".repeat(201))).toThrow();
  });
});

describe("tiptapDocSchema", () => {
  it("accepts a minimal Tiptap doc", () => {
    expect(() =>
      tiptapDocSchema.parse({ type: "doc", content: [{ type: "paragraph" }] }),
    ).not.toThrow();
  });

  it("rejects a non-doc root", () => {
    expect(() => tiptapDocSchema.parse({ type: "paragraph" })).toThrow();
    expect(() => tiptapDocSchema.parse("<p>html</p>")).toThrow();
  });
});

describe("updateDocumentSchema", () => {
  it("rejects an update with nothing to change", () => {
    expect(() => updateDocumentSchema.parse({})).toThrow();
  });

  it("accepts a title-only or content-only update", () => {
    expect(() => updateDocumentSchema.parse({ title: "New name" })).not.toThrow();
    expect(() =>
      updateDocumentSchema.parse({ content: { type: "doc" } }),
    ).not.toThrow();
  });
});

describe("loginSchema", () => {
  it("normalizes email case and whitespace", () => {
    expect(
      loginSchema.parse({ email: " Ada@Example.COM ", password: "password" }).email,
    ).toBe("ada@example.com");
  });

  it("rejects invalid emails", () => {
    expect(() =>
      loginSchema.parse({ email: "not-an-email", password: "password" }),
    ).toThrow();
  });
});
