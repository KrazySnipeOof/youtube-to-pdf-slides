"use client";

import { TabsList, TabsRoot, TabsTrigger } from "@/components/ui/Tabs";

export function CategoryFilter({
  value,
  onChange,
}: {
  value: "all" | "business" | "education";
  onChange: (v: "all" | "business" | "education") => void;
}) {
  return (
    <TabsRoot value={value} onValueChange={(v) => onChange(v as typeof value)}>
      <TabsList>
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="business">Business</TabsTrigger>
        <TabsTrigger value="education">Education</TabsTrigger>
      </TabsList>
    </TabsRoot>
  );
}
