"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./MessageBubble";
import { useChatStore } from "@/stores/chatStore";

export function MessageList() {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [, forceUpdate] = useState(0);

  // Subscribe to store with direct subscription for guaranteed updates
  const messages = useChatStore((state) => state.messages);
  const isStreaming = useChatStore((state) => state.isStreaming);
  const streamingContent = useChatStore((state) => state.streamingContent);
  const currentSources = useChatStore((state) => state.currentSources);

  // Force re-render when streaming content changes (backup for Zustand reactivity)
  useEffect(() => {
    const unsubscribe = useChatStore.subscribe(
      (state, prevState) => {
        if (state.streamingContent !== prevState.streamingContent) {
          forceUpdate((n) => n + 1);
        }
      }
    );
    return unsubscribe;
  }, []);

  // Auto-scroll to bottom on new messages or streaming content
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  if (messages.length === 0 && !isStreaming) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center text-muted-foreground max-w-md">
          <h2 className="text-lg font-semibold mb-2">Ownstory RAG</h2>
          <p className="text-sm mb-4">
            Ask questions about the Ownstory codebase. I can trace code flows,
            find bugs, explain features, and more.
          </p>
          <div className="text-xs space-y-1">
            <p><strong>Try asking:</strong></p>
            <p>&quot;What happens when a user creates a memorial?&quot;</p>
            <p>&quot;How does the tribute feature work?&quot;</p>
            <p>&quot;Where is the media upload logic?&quot;</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="divide-y">
        {messages.map((message, index) => {
          const isLastMessage = index === messages.length - 1;
          const showStreaming = isLastMessage && isStreaming && message.role === "assistant";

          return (
            <MessageBubble
              key={message.id}
              message={message}
              isStreaming={showStreaming}
              streamingContent={showStreaming ? streamingContent : undefined}
              streamingSources={showStreaming ? currentSources : undefined}
            />
          );
        })}

        {/* Show streaming bubble for new assistant message */}
        {isStreaming && messages[messages.length - 1]?.role === "user" && (
          <MessageBubble
            message={{
              id: "streaming",
              role: "assistant",
              content: streamingContent || "",
              timestamp: new Date().toISOString(),
            }}
            isStreaming={true}
            streamingContent={streamingContent}
            streamingSources={currentSources}
          />
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
