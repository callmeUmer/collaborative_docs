import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canView, isOwner } from "@/lib/access";
import { getDocumentWithAccess } from "@/lib/documents";
import { DocumentEditor } from "@/components/editor/DocumentEditor";

export default async function DocumentPage({ params }: PageProps<"/doc/[id]">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const found = await getDocumentWithAccess(id);
  if (!found || !canView(found.access, user.id)) notFound();

  const { doc, access } = found;

  return (
    <DocumentEditor
      documentId={doc.id}
      initialTitle={doc.title}
      initialContent={doc.content}
      isOwner={isOwner(access, user.id)}
      ownerName={doc.owner.name}
      user={{ name: user.name, email: user.email }}
      initialShares={doc.shares.map((s) => s.user)}
    />
  );
}
