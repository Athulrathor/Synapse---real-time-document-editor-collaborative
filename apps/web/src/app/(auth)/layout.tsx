
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="flex min-h-svh w-full items-center justify-center overflow-x-hidden bg-background px-4 py-8 sm:px-6">
      {children}
    </main>
  );
}
