
"use client";

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface ConnectionNoticeProps {
  message: string;
  isRetrying?: boolean;
  onRetry?: () => void;
}

export function ConnectionNotice({
  message,
  isRetrying = false,
  onRetry,
}: ConnectionNoticeProps) {
  return (
    <Alert
      variant="destructive"
      className="flex flex-col gap-3 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />

        <div className="min-w-0 space-y-1">
          <AlertTitle className="text-sm font-semibold leading-5 text-foreground">
            Document connection issue
          </AlertTitle>

          <AlertDescription className="break-words text-sm leading-5 text-muted-foreground">
            {message}
          </AlertDescription>
        </div>
      </div>

      {onRetry && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isRetrying}
          onClick={onRetry}
          className="h-9 w-full shrink-0 border-destructive/25 bg-background text-foreground hover:border-destructive/40 hover:bg-destructive/5 sm:w-auto"
        >
          {isRetrying ? (
            <Loader2 className="mr-2 size-3.5 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 size-3.5" />
          )}
          {isRetrying ? "Retrying..." : "Retry"}
        </Button>
      )}
    </Alert>
  );
}
