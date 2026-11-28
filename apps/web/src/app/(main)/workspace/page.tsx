
import { WorkspaceOverview } from "@/components/workspace/workspace-overview";

export default function WorkspacesPage() {
  return (
    <section className="w-full space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Workspaces
        </h1>

        <p className="text-sm leading-6 text-muted-foreground">
          Select a workspace to continue collaborating.
        </p>
      </header>

      <WorkspaceOverview />
    </section>
  );
}
