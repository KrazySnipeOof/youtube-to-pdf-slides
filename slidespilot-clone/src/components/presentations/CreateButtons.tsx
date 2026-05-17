"use client";

import { Sparkles, FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function CreateButtons({
  onNewAi,
  onAiInfographic,
  onBlank,
}: {
  onNewAi: () => void;
  onAiInfographic: () => void;
  onBlank: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Button onClick={onNewAi} className="gap-2">
        <Sparkles className="h-4 w-4" />+ New presentation
        <Badge variant="new">AI</Badge>
      </Button>
      <Button variant="outline" onClick={onAiInfographic} className="gap-2">
        + AI infographic
        <Badge variant="new">New</Badge>
      </Button>
      <Button variant="outline" onClick={onBlank} className="gap-2">
        <FilePlus2 className="h-4 w-4" />
        New blank
      </Button>
    </div>
  );
}
