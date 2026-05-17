"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";

export function KebabMenu({ children }: { children: React.ReactNode }) {
  return (
    <Dropdown
      trigger={
        <Button variant="ghost" size="icon" className="text-neutral-600" aria-label="Open menu">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      }
    >
      {children}
    </Dropdown>
  );
}

export { DropdownItem as KebabMenuItem };
