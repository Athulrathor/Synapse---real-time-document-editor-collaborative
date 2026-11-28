
"use client";

import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

import { cn } from "cn";

const themes = [
  {
    value: "light",
    label: "Light",
    description: "A bright appearance",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "A darker appearance",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    description: "Match your device",
    icon: Monitor,
  },
] as const;

export default function AppearanceSettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="w-full max-w-4xl space-y-6">
      {/* Page heading */}
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Appearance
        </h1>

        <p className="text-sm leading-6 text-muted-foreground">
          Customize how Synapse looks on your device.
        </p>
      </header>

      {/* Theme preference */}
      <section className="space-y-5 rounded-lg border bg-card p-4 sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Theme preference
          </h2>

          <p className="text-sm leading-6 text-muted-foreground">
            Choose how Synapse looks on your device.
          </p>
        </div>

        <div
          className="grid grid-cols-3 gap-2 sm:gap-3"
          role="group"
          aria-label="Theme preference"
        >
          {themes.map((item) => {
            const Icon = item.icon;
            const isSelected = theme === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setTheme(item.value)}
                aria-pressed={isSelected}
                className={cn(
                  "flex min-w-0 flex-col items-center justify-center gap-2 rounded-lg border px-2 py-4 text-center transition-colors",
                  "hover:bg-accent/50",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  isSelected
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground",
                )}
              >
                <Icon className="size-5 shrink-0" />

                <span className="text-xs font-semibold sm:text-sm">
                  {item.label}
                </span>

                <span className="hidden text-xs text-muted-foreground sm:block">
                  {item.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
