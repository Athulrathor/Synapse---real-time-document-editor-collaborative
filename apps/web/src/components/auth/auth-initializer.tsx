
"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store-ui";

let initializationPromise: Promise<void> | null = null;

export function AuthInitializer() {
  useEffect(() => {
    if (!initializationPromise) {
      initializationPromise = useAuthStore
        .getState()
        .initializeAuth()
        .finally(() => {
          initializationPromise = null;
        });
    }

    void initializationPromise;
  }, []);

  return null;
}
