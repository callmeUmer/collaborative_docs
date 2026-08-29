import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/passwords";
import { loginSchema, signupSchema } from "@/lib/validation";

describe("password hashing", () => {
  it("verifies the correct password", () => {
    const stored = hashPassword("password");
    expect(verifyPassword("password", stored)).toBe(true);
  });

  it("rejects a wrong password", () => {
    const stored = hashPassword("password");
    expect(verifyPassword("Password", stored)).toBe(false);
    expect(verifyPassword("", stored)).toBe(false);
  });

  it("salts hashes so the same password hashes differently", () => {
    expect(hashPassword("password")).not.toBe(hashPassword("password"));
  });

  it("rejects any password against an unset/malformed hash", () => {
    expect(verifyPassword("password", "")).toBe(false);
    expect(verifyPassword("password", "not-a-hash")).toBe(false);
  });
});

describe("signupSchema", () => {
  it("accepts a valid signup and normalizes the email", () => {
    const out = signupSchema.parse({
      name: " New User ",
      email: "New@Example.COM",
      password: "password",
    });
    expect(out.name).toBe("New User");
    expect(out.email).toBe("new@example.com");
  });

  it("rejects short passwords and missing names", () => {
    expect(() =>
      signupSchema.parse({ name: "A", email: "a@b.co", password: "12345" }),
    ).toThrow();
    expect(() =>
      signupSchema.parse({ name: "  ", email: "a@b.co", password: "password" }),
    ).toThrow();
  });
});

describe("loginSchema", () => {
  it("requires a password", () => {
    expect(() => loginSchema.parse({ email: "ada@example.com", password: "" })).toThrow();
  });
});
