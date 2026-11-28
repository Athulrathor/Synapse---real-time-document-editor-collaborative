
import Link from "next/link";
import { ArrowLeft, MessagesSquare } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function DiscussionsPage() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-6 flex size-16 items-center justify-center rounded-2xl border bg-muted/50">
          <MessagesSquare className="size-8 text-muted-foreground" />
        </div>

        <span className="mb-3 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
          Coming soon
        </span>

        <h1 className="text-2xl font-semibold tracking-tight">
          Discussions
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Collaborative discussions are not available yet. We&apos;re working
          on bringing conversations directly into Synapse Workspace.
        </p>

        <Button asChild className="mt-7 gap-2">
          <Link href="/dashboard">
            <ArrowLeft className="size-4" />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </main>
  );
}
