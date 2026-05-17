"use client";

import { usePathname } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";

export default function AppGroupLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/editor")) {
    return <div className="min-h-screen bg-neutral-100">{children}</div>;
  }
  return <AppShell>{children}</AppShell>;
}
