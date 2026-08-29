import Link from "next/link";
import { LogoutButton } from "@/components/LogoutButton";

export function AppHeader({ user }: { user: { name: string; email: string } }) {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-3">
        <Link href="/" className="text-sm font-bold tracking-tight">
          Collab&nbsp;Docs
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-gray-500 sm:inline">{user.name}</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
            {user.name[0]}
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
