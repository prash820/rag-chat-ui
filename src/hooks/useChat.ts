/**
 * Main chat hook that orchestrates SSE streaming and state.
 */

import { useCallback } from "react";
import { useChatStore } from "@/stores/chatStore";
import { useSSE } from "./useSSE";
import { useConversations } from "./useConversations";

export function useChat() {
  // Subscribe to state slices needed by ChatInterface
  // Note: MessageList subscribes to messages/streamingContent directly
  const isStreaming = useChatStore((state) => state.isStreaming);
  const currentSources = useChatStore((state) => state.currentSources);
  const currentThinkingSteps = useChatStore((state) => state.currentThinkingSteps);
  const currentConversationId = useChatStore((state) => state.currentConversationId);

  const { fetchConversations } = useConversations();

  const { sendMessage: sseMessage, abort } = useSSE({
    onComplete: (conversationId) => {
      // Refresh conversations list when a message is complete
      fetchConversations();
    },
    onError: (error) => {
      console.error("Chat error:", error);
    },
  });

  const sendMessage = useCallback(
    async (message: string, agentic: boolean = false) => {
      await sseMessage(message, currentConversationId || undefined, agentic);
    },
    [sseMessage, currentConversationId]
  );

  return {
    isStreaming,
    currentSources,
    currentThinkingSteps,
    sendMessage,
    abort,
  };
}
