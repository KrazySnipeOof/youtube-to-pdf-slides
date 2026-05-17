"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const fetchInit: RequestInit = { credentials: "include" };

export function usePresentations(trash = false) {
  const qc = useQueryClient();
  const key = ["presentations", trash ? "trash" : "active"] as const;
  const query = useQuery({
    queryKey: key,
    queryFn: async () => {
      const res = await fetch(`/api/presentations?trash=${trash ? "1" : "0"}`, fetchInit);
      if (!res.ok) throw new Error("Failed to load");
      return res.json();
    },
  });

  const create = useMutation({
    mutationFn: async (body: { title?: string; blank?: boolean; sourceType?: string }) => {
      const res = await fetch("/api/presentations", {
        ...fetchInit,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Create failed");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["presentations"] }),
  });

  const patch = useMutation({
    mutationFn: async ({ id, ...body }: { id: string; title?: string; isTrashed?: boolean }) => {
      const res = await fetch(`/api/presentations/${id}`, {
        ...fetchInit,
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["presentations"] }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/presentations/${id}`, { ...fetchInit, method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["presentations"] }),
  });

  return { ...query, create, patch, remove };
}
