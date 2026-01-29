"use client";

import { FileCode } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SourceCitation } from "@/lib/types";
import { SourceCard } from "./SourceCard";

interface SourcePanelProps {
  sources: SourceCitation[];
}

export function SourcePanel({ sources }: SourcePanelProps) {
  if (sources.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-4">
        <FileCode className="h-8 w-8 mb-2" />
        <p className="text-sm text-center">
          Sources will appear here when you ask a question
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b">
        <h3 className="font-semibold text-sm">Sources ({sources.length})</h3>
        <p className="text-xs text-muted-foreground">
          Code snippets used to answer your question
        </p>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {sources.map((source, index) => (
            <SourceCard key={index} source={source} index={index} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
