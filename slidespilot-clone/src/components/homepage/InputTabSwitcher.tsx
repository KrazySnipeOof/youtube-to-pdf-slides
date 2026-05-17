"use client";

import { useState } from "react";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/components/ui/Tabs";
import { FileDropZone } from "@/components/homepage/FileDropZone";
import { URLInput } from "@/components/homepage/URLInput";
import { TextInput } from "@/components/homepage/TextInput";
import { GenerateInput } from "@/components/homepage/GenerateInput";

export function InputTabSwitcher() {
  const [tab, setTab] = useState("file");
  return (
    <TabsRoot value={tab} onValueChange={setTab} className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <TabsList className="flex w-full flex-wrap gap-1 bg-neutral-100/80 p-1">
        <TabsTrigger value="file">PDF / Word → deck</TabsTrigger>
        <TabsTrigger value="url">Links → deck</TabsTrigger>
        <TabsTrigger value="text">Paste text</TabsTrigger>
        <TabsTrigger value="gen">Generate deck</TabsTrigger>
      </TabsList>
      <TabsContent value="file">
        <FileDropZone />
      </TabsContent>
      <TabsContent value="url">
        <URLInput />
      </TabsContent>
      <TabsContent value="text">
        <TextInput />
      </TabsContent>
      <TabsContent value="gen">
        <GenerateInput />
      </TabsContent>
    </TabsRoot>
  );
}
