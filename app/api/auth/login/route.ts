import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { verifyPassword } from "@/lib/passwords";
import { handleRoute, jsonError, readJson } from "@/lib/api-helpers";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  return handleRoute(async () => {
    const body = await readJson(req);
    if (body === null) return jsonError(400, "Invalid JSON body");
    const { email, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { email } });
    // Same message for unknown email and wrong password — don't leak which.
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonError(401, "Invalid email or password");
    }

    const res = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
    });
    res.cookies.set(SESSION_COOKIE, user.id, sessionCookieOptions);
    return res;
  });
}
