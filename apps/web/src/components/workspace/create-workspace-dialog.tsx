
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { LoaderCircle, X } from "lucide-react";

import { workspaceService } from "@/apis/workspace-api";
import { useWorkspaceUIStore } from "@/stores/workspace-ui.store";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const MIN = 2;
const MAX = 40;

interface CreateWorkspaceDialogProps {
  close: () => void;
}

export function CreateWorkspaceDialog({
  close,
}: CreateWorkspaceDialogProps) {
  const workspaces = useWorkspaceUIStore((state) => state.workspaces);
  const setWorkspaces = useWorkspaceUIStore((state) => state.setWorkspaces);
  const setActiveWorkspace = useWorkspaceUIStore(
    (state) => state.setActiveWorkspace,
  );
  const setError = useWorkspaceUIStore((state) => state.setError);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [touched, setTouched] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  const id = useId();
  const nameId = `${id}-name`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const submitErrorId = `${id}-submit-error`;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || dialog.open) return;

    dialog.showModal();
    inputRef.current?.focus();
  }, []);

  const trimmedName = name.trim();

  const nameError =
    trimmedName.length < MIN
      ? `Name must be at least ${MIN} characters.`
      : trimmedName.length > MAX
        ? `Name must be ${MAX} characters or fewer.`
        : workspaces.some(
              (workspace) =>
                workspace.name.toLowerCase() === trimmedName.toLowerCase(),
            )
          ? "A workspace with this name already exists."
          : null;

  const showNameError = touched && Boolean(nameError);

  function resetForm() {
    setName("");
    setDescription("");
    setTouched(false);
    setSubmitError(null);
    setError(null);
  }

  function handleClosed() {
    resetForm();
    close();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;

    setTouched(true);
    setSubmitError(null);
    setError(null);

    if (nameError) {
      inputRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const createdWorkspace = await workspaceService.create({
        name: trimmedName,
        description: description.trim() || undefined,
      });

      setWorkspaces([
        createdWorkspace,
        ...workspaces.filter(
          (workspace) => workspace.id !== createdWorkspace.id,
        ),
      ]);

      setActiveWorkspace(createdWorkspace.id);
      dialogRef.current?.close();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to create workspace. Please try again.";

      setSubmitError(message);
      setError(message);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClosed}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !submittingRef.current
        ) {
          dialogRef.current?.close();
        }
      }}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description-text`}
      className="m-auto max-h-[min(90dvh,42rem)] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px] open:animate-in open:fade-in-0 open:zoom-in-95"
    >
      <form onSubmit={handleSubmit} noValidate>
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1">
            <h2
              id={`${id}-title`}
              className="text-base font-semibold text-foreground"
            >
              Create workspace
            </h2>

            <p
              id={`${id}-description-text`}
              className="text-sm leading-5 text-muted-foreground"
            >
              Keep your documents and teammates organized in one place.
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close dialog"
            disabled={isSubmitting}
            onClick={() => dialogRef.current?.close()}
            className="shrink-0"
          >
            <X className="size-4" />
          </Button>
        </div>

        {/* Form fields */}
        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="space-y-2">
            <label
              htmlFor={nameId}
              className="text-sm font-medium text-foreground"
            >
              Workspace name
              <span className="ml-1 text-destructive">*</span>
            </label>

            <Input
              ref={inputRef}
              id={nameId}
              value={name}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => setTouched(true)}
              maxLength={MAX + 10}
              autoComplete="off"
              placeholder="e.g. Marketing"
              aria-invalid={showNameError || Boolean(submitError)}
              aria-describedby={
                [
                  showNameError ? errorId : null,
                  submitError ? submitErrorId : null,
                ]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
            />

            <div className="flex items-center justify-between gap-2">
              {showNameError ? (
                <p
                  id={errorId}
                  role="alert"
                  className="text-xs text-destructive"
                >
                  {nameError}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Choose a name between {MIN} and {MAX} characters.
                </p>
              )}

              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {name.length}/{MAX}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor={descriptionId}
              className="text-sm font-medium text-foreground"
            >
              Description
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                (Optional)
              </span>
            </label>

            <Textarea
              id={descriptionId}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={200}
              rows={3}
              placeholder="What is this workspace about?"
              className="min-h-24 resize-none"
            />

            <p className="text-right text-xs tabular-nums text-muted-foreground">
              {description.length}/200
            </p>
          </div>

          {submitError && (
            <p
              id={submitErrorId}
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {submitError}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-muted/30 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => dialogRef.current?.close()}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            {isSubmitting && (
              <LoaderCircle className="size-4 animate-spin" />
            )}
            {isSubmitting ? "Creating..." : "Create workspace"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
