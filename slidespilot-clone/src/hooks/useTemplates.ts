"use client";

import { useQuery } from "@tanstack/react-query";

export function useTemplates(params: { category?: string; q?: string }) {
  const sp = new URLSearchParams();
  if (params.category && params.category !== "all") sp.set("category", params.category);
  if (params.q) sp.set("q", params.q);
  return useQuery({
    queryKey: ["templates", params.category ?? "all", params.q ?? ""],
    queryFn: async () => {
      const res = await fetch(`/api/templates?${sp.toString()}`);
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });
}
