import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold tracking-tight">Collab Docs</h1>
        <p className="mt-1 text-sm text-gray-500">
          A lightweight collaborative document editor.
        </p>
        <LoginForm />
        <p className="mt-6 text-xs text-gray-400">
          Demo build — sign-in is a seeded-account picker, not real authentication.
        </p>
      </div>
    </main>
  );
}
