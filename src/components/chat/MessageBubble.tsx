"use client";

import { useState } from "react";
import { User, Bot, FileCode, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatMessage, SourceCitation } from "@/lib/types";
import { StreamingText } from "./StreamingText";

interface MessageBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
  streamingContent?: string;
  streamingSources?: SourceCitation[];
}

export function MessageBubble({
  message,
  isStreaming = false,
  streamingContent,
  streamingSources,
}: MessageBubbleProps) {
  const isUser = message.role === "user";
  const content = isStreaming ? streamingContent || "" : message.content;
  // Use streaming sources during streaming, or message sources after
  const sources = isStreaming ? streamingSources : message.sources;

  return (
    <div
      className={cn(
        "flex gap-3 px-4 py-3",
        isUser ? "bg-muted/50" : "bg-background"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          isUser ? "bg-primary text-primary-foreground" : "bg-secondary"
        )}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="text-xs text-muted-foreground mb-1">
          {isUser ? "You" : "Ownstory RAG"}
        </div>
        {content ? (
          <StreamingText content={content} isStreaming={isStreaming} />
        ) : isStreaming ? (
          <TypingIndicator />
        ) : null}

        {/* Sources - show below message */}
        {!isUser && sources && sources.length > 0 && (
          <SourcesList sources={sources} />
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-1 py-2">
      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
    </div>
  );
}

function SourcesList({ sources }: { sources: SourceCitation[] }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-3 border-t pt-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <FileCode className="h-3.5 w-3.5" />
        <span>{sources.length} source{sources.length !== 1 ? "s" : ""}</span>
        {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>

      {expanded && (
        <div className="mt-2 space-y-2">
          {sources.map((source, index) => (
            <SourceCard key={index} source={source} />
          ))}
        </div>
      )}
    </div>
  );
}

function SourceCard({ source }: { source: SourceCitation }) {
  const [copied, setCopied] = useState(false);
  const fileName = source.file_path?.split("/").pop() || "Unknown";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(source.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-muted/50 rounded-lg p-3 text-xs">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <FileCode className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-medium">{fileName}</span>
          {source.function_name && (
            <span className="text-muted-foreground">
              • {source.function_name}()
            </span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="p-1 hover:bg-muted rounded transition-colors"
          title="Copy code"
        >
          {copied ? (
            <Check className="h-3 w-3 text-green-500" />
          ) : (
            <Copy className="h-3 w-3 text-muted-foreground" />
          )}
        </button>
      </div>
      <pre className="bg-background p-2 rounded text-xs overflow-x-auto max-h-32 overflow-y-auto">
        <code>{source.content}</code>
      </pre>
    </div>
  );
}
