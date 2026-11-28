
import { FileText } from "lucide-react";

import { NewDocumentButton } from "@/components/documents/documentPage/document-button";

interface DocumentsPageProps {
  workspaceId: string;
}

export default function DocumentsHeader({
  workspaceId,
}: DocumentsPageProps) {
  return (
    <section className="flex w-full min-w-0 flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 items-start gap-3">
        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
          <FileText className="size-5 text-muted-foreground" />
        </div>

        <div className="min-w-0 space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Documents
          </h1>

          <p className="max-w-xl text-sm leading-5 text-muted-foreground">
            Create, manage, and collaborate on your workspace documents.
          </p>
        </div>
      </div>

      <div className="w-full shrink-0 sm:w-auto">
        <NewDocumentButton workspaceId={workspaceId} />
      </div>
    </section>
  );
}
