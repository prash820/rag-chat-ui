"use client";

import { useState } from "react";
import { FileCode, Copy, Check, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { SourceCitation } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SourceCardProps {
  source: SourceCitation;
  index: number;
}

export function SourceCard({ source, index }: SourceCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const fileName = source.file_path.split("/").pop() || source.file_path;
  const displayName = source.function_name || source.title || fileName;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(source.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="overflow-hidden">
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center gap-2 p-3 hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-center w-6 h-6 rounded bg-primary/10 text-primary text-xs font-medium">
              {index + 1}
            </div>
            <FileCode className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <div className="flex-1 text-left min-w-0">
              <div className="text-sm font-medium truncate">{displayName}</div>
              <div className="text-xs text-muted-foreground truncate">
                {source.file_path}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {(source.score * 100).toFixed(0)}%
              </span>
              {isOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t">
            <div className="flex items-center justify-between px-3 py-1 bg-muted/30">
              <span className="text-xs text-muted-foreground">
                {source.chunk_type || "code"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </Button>
            </div>
            <pre className="p-3 text-xs font-mono overflow-x-auto bg-muted/20 max-h-60">
              <code>{source.content}</code>
            </pre>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
