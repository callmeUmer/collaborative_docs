import { cookies } from "next/headers";
import { cache } from "react";
import { prisma } from "@/lib/db";

// Mock auth, a deliberate scope cut: the session is an httpOnly cookie holding the
// user id of a seeded account. No passwords or tokens — see ARCHITECTURE.md.
export const SESSION_COOKIE = "collab_uid";

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
} as const;

export const getCurrentUser = cache(async () => {
  const store = await cookies();
  const uid = store.get(SESSION_COOKIE)?.value;
  if (!uid) return null;
  return prisma.user.findUnique({ where: { id: uid } });
});

/** For route handlers: returns the user or throws a 401-shaped error. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new UnauthorizedError();
  return user;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Not signed in");
    this.name = "UnauthorizedError";
  }
}
