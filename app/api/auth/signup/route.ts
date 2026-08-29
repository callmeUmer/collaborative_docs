import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { hashPassword } from "@/lib/passwords";
import { handleRoute, jsonError, readJson } from "@/lib/api-helpers";
import { signupSchema } from "@/lib/validation";

export async function POST(req: Request) {
  return handleRoute(async () => {
    const body = await readJson(req);
    if (body === null) return jsonError(400, "Invalid JSON body");
    const { name, email, password } = signupSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return jsonError(409, "An account with that email already exists — sign in instead");
    }

    const user = await prisma.user.create({
      data: { name, email, passwordHash: hashPassword(password) },
    });

    const res = NextResponse.json(
      { user: { id: user.id, email: user.email, name: user.name } },
      { status: 201 },
    );
    res.cookies.set(SESSION_COOKIE, user.id, sessionCookieOptions);
    return res;
  });
}
