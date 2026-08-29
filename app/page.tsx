import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listDocumentsFor } from "@/lib/documents";
import { AppHeader } from "@/components/AppHeader";
import { NewDocumentButton } from "@/components/NewDocumentButton";
import { ImportButton } from "@/components/ImportButton";
import { DeleteDocumentButton } from "@/components/DeleteDocumentButton";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { owned, shared } = await listDocumentsFor(user.id);

  return (
    <>
      <AppHeader user={user} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">My documents</h1>
          <div className="flex items-center gap-2">
            <ImportButton />
            <NewDocumentButton />
          </div>
        </div>

        {owned.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
            No documents yet. Create one or import a file to get started.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
            {owned.map((doc) => (
              <li key={doc.id} className="group flex items-center">
                <Link
                  href={`/doc/${doc.id}`}
                  className="flex flex-1 items-baseline justify-between gap-4 px-4 py-3 hover:bg-gray-50"
                >
                  <span className="truncate text-sm font-medium">{doc.title}</span>
                  <span className="shrink-0 text-xs text-gray-400">
                    {formatDate(doc.updatedAt)}
                  </span>
                </Link>
                <div className="pr-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <DeleteDocumentButton documentId={doc.id} title={doc.title} />
                </div>
              </li>
            ))}
          </ul>
        )}

        <h2 className="mt-10 text-xl font-semibold">Shared with me</h2>
        {shared.length === 0 ? (
          <p className="mt-4 text-sm text-gray-400">
            Nothing here yet — documents others share with you will appear in this list.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
            {shared.map((doc) => (
              <li key={doc.id}>
                <Link
                  href={`/doc/${doc.id}`}
                  className="flex items-baseline justify-between gap-4 px-4 py-3 hover:bg-gray-50"
                >
                  <span className="truncate text-sm font-medium">
                    {doc.title}
                    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-normal text-amber-800">
                      shared by {doc.owner.name}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-gray-400">
                    {formatDate(doc.updatedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}
