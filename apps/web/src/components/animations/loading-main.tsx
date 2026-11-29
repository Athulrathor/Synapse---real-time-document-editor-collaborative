
import Image from "next/image";
import synapse from "../../../public/logo.svg";

export function WorkspaceLoadingScreen() {
  return (
    <div
      role="status"
      aria-label="Preparing your Synapse Workspace"
      className="fixed inset-0 z-[100] flex min-h-svh items-center justify-center bg-background px-4 text-foreground"
    >
      <div className="flex w-full max-w-sm flex-col items-center">
        <div className="relative mb-7 size-24 sm:size-28">
          <Image
            src={synapse}
            alt="Synapse"
            fill
            priority
            sizes="112px"
            className="animate-[synapse-logo_2s_ease-in-out_infinite] object-contain motion-reduce:animate-none"
          />
        </div>

        <h1 className="flex flex-wrap items-center justify-center gap-x-2 text-center text-2xl tracking-tight sm:text-3xl">
          <span className="font-semibold">Synapse</span>
          <span className="font-normal text-muted-foreground">
            Workspace
          </span>
        </h1>

        <p className="mt-3 text-center text-sm text-muted-foreground">
          Preparing your workspace
        </p>

        <div aria-hidden="true" className="mt-8 flex items-center gap-2">
          <span className="size-1.5 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
          <span className="size-1.5 animate-pulse rounded-full bg-primary/60 [animation-delay:200ms] motion-reduce:animate-none" />
          <span className="size-1.5 animate-pulse rounded-full bg-primary/30 [animation-delay:400ms] motion-reduce:animate-none" />
        </div>

        <div
          aria-hidden="true"
          className="mt-8 h-1 w-full max-w-64 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full w-1/3 animate-[synapse-progress_2s_ease-in-out_infinite] rounded-full bg-primary motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
