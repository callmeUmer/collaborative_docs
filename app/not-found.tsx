import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-2xl font-bold">Document not found</h1>
      <p className="text-sm text-gray-500">
        It may have been deleted, or you may not have access to it.
      </p>
      <Link href="/" className="mt-2 text-sm font-medium text-blue-600 hover:underline">
        Back to your documents
      </Link>
    </main>
  );
}
