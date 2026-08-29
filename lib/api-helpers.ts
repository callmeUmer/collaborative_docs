import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { UnauthorizedError } from "@/lib/auth";

export function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Wraps a route handler body: turns known error types into proper HTTP
 * responses and everything else into a logged 500.
 */
export async function handleRoute<T>(
  fn: () => Promise<T>,
): Promise<T | NextResponse> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof UnauthorizedError) return jsonError(401, "Not signed in");
    if (err instanceof ZodError) {
      return jsonError(400, err.issues[0]?.message ?? "Invalid input");
    }
    console.error("API error:", err);
    return jsonError(500, "Something went wrong");
  }
}

/** Parses a JSON body, returning null on malformed JSON instead of throwing. */
export async function readJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
