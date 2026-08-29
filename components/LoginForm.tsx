"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

// One-click demo sign-in uses the seeded password under the hood.
const DEMO_PASSWORD = "password";
const DEMO_ACCOUNTS = [
  { email: "ada@example.com", name: "Ada Lovelace" },
  { email: "grace@example.com", name: "Grace Hopper" },
  { email: "alan@example.com", name: "Alan Turing" },
];

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function signIn(asEmail: string, asPassword: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: asEmail, password: asPassword }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Sign-in failed");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error — is the server running?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8">
      <div className="space-y-2">
        {DEMO_ACCOUNTS.map((acct) => (
          <button
            key={acct.email}
            onClick={() => signIn(acct.email, DEMO_PASSWORD)}
            disabled={busy}
            className="w-full flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-left hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
              {acct.name[0]}
            </span>
            <span>
              <span className="block text-sm font-medium">{acct.name}</span>
              <span className="block text-xs text-gray-500">{acct.email}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-gray-400">
        Demo accounts sign in with the password{" "}
        <code className="rounded bg-gray-100 px-1">password</code>.
      </p>

      <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
        <span className="h-px flex-1 bg-gray-200" />
        or sign in with email &amp; password
        <span className="h-px flex-1 bg-gray-200" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (email.trim() && password) signIn(email, password);
        }}
        className="space-y-2"
      >
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoComplete="current-password"
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !email.trim() || !password}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Sign in
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <p className="mt-5 text-center text-sm text-gray-500">
        New here?{" "}
        <Link href="/signup" className="font-medium text-blue-600 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
