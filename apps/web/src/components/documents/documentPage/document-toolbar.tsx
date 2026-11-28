
"use client";

import { Search, SlidersHorizontal, ArrowDownUp, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DocumentToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
}

export default function DocumentToolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
}: DocumentToolbarProps) {
  return (
    <section className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          type="search"
          placeholder="Search documents..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="h-10 w-full pl-9 pr-9"
          aria-label="Search documents"
        />

        {search && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Clear search"
            className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"
            onClick={() => onSearchChange("")}
          >
            <X className="size-4" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
        <Select value={status} onValueChange={onStatusChange}>
          <SelectTrigger
            className="h-10 w-full gap-2 sm:w-[150px]"
            aria-label="Filter documents by status"
          >
            <SlidersHorizontal className="size-4 shrink-0 text-muted-foreground" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">All</SelectItem>
            <SelectItem value="DRAFT">Drafted</SelectItem>
            <SelectItem value="PUBLISHED">Active</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger
            className="h-10 w-full gap-2 sm:w-[180px]"
            aria-label="Sort documents"
          >
            <ArrowDownUp className="size-4 shrink-0 text-muted-foreground" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>

          <SelectContent align="end">
            <SelectItem value="UPDATED_DESC">Recently updated</SelectItem>
            <SelectItem value="UPDATED_ASC">Oldest updated</SelectItem>
            <SelectItem value="TITLE_ASC">Title A–Z</SelectItem>
            <SelectItem value="TITLE_DESC">Title Z–A</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}
