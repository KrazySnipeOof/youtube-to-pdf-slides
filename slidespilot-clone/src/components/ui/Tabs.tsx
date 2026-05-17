"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export function TabsRoot({
  defaultValue,
  value,
  onValueChange,
  children,
  className,
}: {
  defaultValue?: string;
  value?: string;
  onValueChange?: (v: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tabs.Root
      className={cn("w-full", className)}
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
    >
      {children}
    </Tabs.Root>
  );
}

export function TabsList({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <Tabs.List className={cn("inline-flex h-10 items-center justify-center rounded-md bg-neutral-100 p-1", className)}>
      {children}
    </Tabs.List>
  );
}

export function TabsTrigger({ value, className, children }: { value: string; className?: string; children: React.ReactNode }) {
  return (
    <Tabs.Trigger
      value={value}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium text-neutral-600 transition-all",
        "data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm",
        className,
      )}
    >
      {children}
    </Tabs.Trigger>
  );
}

export function TabsContent({ value, className, children }: { value: string; className?: string; children?: React.ReactNode }) {
  return (
    <Tabs.Content value={value} className={cn("mt-4 outline-none", className)}>
      {children}
    </Tabs.Content>
  );
}
