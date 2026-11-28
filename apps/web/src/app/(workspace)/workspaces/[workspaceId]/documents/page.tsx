
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

import DocumentsHeader from "@/components/documents/documentPage/document-header";
import DocumentToolbar from "@/components/documents/documentPage/document-toolbar";
import DocumentListing from "@/components/documents/documentPage/document-listing";

import { useDebounce } from "@/hooks/use-debounce";

type DocumentStatus = "ALL" | "DRAFT" | "PUBLISHED";
type DocumentSort = "UPDATED_DESC" | "UPDATED_ASC" | "TITLE_ASC" | "TITLE_DESC";

export default function DocumentsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<DocumentStatus>("ALL");
  const [sort, setSort] = useState<DocumentSort>("UPDATED_DESC");

  const debouncedSearch = useDebounce(search, 300);

  return (
    <section className="w-full space-y-6">
      <DocumentsHeader workspaceId={workspaceId} />

      <DocumentToolbar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={(value) => {
          if (value === "ALL" || value === "DRAFT" || value === "PUBLISHED") {
            setStatus(value);
          }
        }}
        sort={sort}
        onSortChange={(value) => {
          if (
            value === "UPDATED_DESC" ||
            value === "UPDATED_ASC" ||
            value === "TITLE_ASC" ||
            value === "TITLE_DESC"
          ) {
            setSort(value);
          }
        }}
      />

      <DocumentListing
        workspaceId={workspaceId}
        search={debouncedSearch}
        status={status}
        sort={sort}
      />
    </section>
  );
}
