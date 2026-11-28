
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface DashboardSearchProps {
  placeholder?: string;
}

export function DashboardSearch({
  placeholder = "Search documents...",
}: DashboardSearchProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const searchQuery = query.trim();

    if (!searchQuery) return;

    router.push(`/documents?q=${encodeURIComponent(searchQuery)}`);
  }

  function clearSearch() {
    setQuery("");
  }

  return (
    <form
      onSubmit={handleSearch}
      role="search"
      className="flex w-full min-w-0 items-center gap-2"
    >
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />

        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label="Search documents"
          className="h-10 pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden"
        />

        {query.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear search"
            onClick={clearSearch}
            className="absolute right-1 top-1/2 size-8 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        )}
      </div>

      <Button type="submit" size="default" className="h-10 shrink-0">
        <Search aria-hidden="true" className="size-4 sm:mr-2" />
        <span className="hidden sm:inline">Search</span>
      </Button>
    </form>
  );
}
