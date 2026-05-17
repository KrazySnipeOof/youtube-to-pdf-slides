"use client";

import { useQuery } from "@tanstack/react-query";

export function useCredits() {
  return useQuery({
    queryKey: ["credits"],
    queryFn: async () => {
      const res = await fetch("/api/user/credits", { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<{
        creditsRemaining: number;
        creditsUsed: number;
        creditsTotal: number;
      }>;
    },
  });
}
