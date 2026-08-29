import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE } from "@/lib/auth";
import { handleRoute, jsonError, readJson } from "@/lib/api-helpers";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  return handleRoute(async () => {
    const body = await readJson(req);
    if (body === null) return jsonError(400, "Invalid JSON body");
    const { email } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return jsonError(404, "No account with that email. Use one of the demo accounts.");
    }

    const res = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
    });
    res.cookies.set(SESSION_COOKIE, user.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  });
}
