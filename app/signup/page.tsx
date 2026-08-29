import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SignupForm } from "@/components/SignupForm";

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
        <p className="mt-1 text-sm text-gray-500">
          Join Collab Docs to create and share documents.
        </p>
        <SignupForm />
        <p className="mt-6 text-xs text-gray-400">
          Demo build — accounts are stored locally for this exercise; don&apos;t reuse a
          real password.
        </p>
      </div>
    </main>
  );
}
