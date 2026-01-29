/**
 * Hook for managing conversations.
 */

import { useCallback, useEffect } from "react";
import { useChatStore } from "@/stores/chatStore";
import {
  listConversations,
  getConversation,
  deleteConversation as apiDeleteConversation,
} from "@/lib/api";

export function useConversations() {
  const {
    conversations,
    isLoadingConversations,
    currentConversationId,
    setConversations,
    setIsLoadingConversations,
    setCurrentConversation,
    setMessages,
    removeConversation,
    addConversation,
  } = useChatStore();

  const fetchConversations = useCallback(async () => {
    setIsLoadingConversations(true);
    try {
      const data = await listConversations();
      setConversations(data);
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [setConversations, setIsLoadingConversations]);

  const selectConversation = useCallback(
    async (id: string) => {
      setCurrentConversation(id);
      try {
        const conversation = await getConversation(id);
        setMessages(conversation.messages);
      } catch (error) {
        console.error("Failed to fetch conversation:", error);
      }
    },
    [setCurrentConversation, setMessages]
  );

  const deleteConversation = useCallback(
    async (id: string) => {
      try {
        await apiDeleteConversation(id);
        removeConversation(id);
        if (currentConversationId === id) {
          setCurrentConversation(null);
          setMessages([]);
        }
      } catch (error) {
        console.error("Failed to delete conversation:", error);
      }
    },
    [currentConversationId, removeConversation, setCurrentConversation, setMessages]
  );

  const startNewConversation = useCallback(() => {
    setCurrentConversation(null);
    setMessages([]);
  }, [setCurrentConversation, setMessages]);

  // Load conversations on mount
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  return {
    conversations,
    isLoadingConversations,
    currentConversationId,
    fetchConversations,
    selectConversation,
    deleteConversation,
    startNewConversation,
  };
}
