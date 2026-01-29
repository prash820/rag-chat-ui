/**
 * Zustand store for chat state management.
 */

import { create } from "zustand";
import {
  ChatMessage,
  ConversationListItem,
  SourceCitation,
  ThinkingStep,
  FlowStep,
} from "@/lib/types";

interface ChatState {
  // Current conversation
  currentConversationId: string | null;
  messages: ChatMessage[];

  // Streaming state
  isStreaming: boolean;
  streamingContent: string;
  currentSources: SourceCitation[];
  currentThinkingSteps: ThinkingStep[];
  currentFlowSteps: FlowStep[];

  // Conversations list
  conversations: ConversationListItem[];
  isLoadingConversations: boolean;

  // Actions
  setCurrentConversation: (id: string | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;

  // Streaming actions
  startStreaming: () => void;
  appendStreamingContent: (token: string) => void;
  setCurrentSources: (sources: SourceCitation[]) => void;
  addThinkingStep: (step: ThinkingStep) => void;
  setCurrentFlowSteps: (steps: FlowStep[]) => void;
  finishStreaming: (finalMessage: ChatMessage) => void;
  clearStreaming: () => void;

  // Conversations actions
  setConversations: (conversations: ConversationListItem[]) => void;
  setIsLoadingConversations: (loading: boolean) => void;
  addConversation: (conversation: ConversationListItem) => void;
  removeConversation: (id: string) => void;

  // Reset
  reset: () => void;
}

const initialState = {
  currentConversationId: null,
  messages: [],
  isStreaming: false,
  streamingContent: "",
  currentSources: [],
  currentThinkingSteps: [],
  currentFlowSteps: [],
  conversations: [],
  isLoadingConversations: false,
};

export const useChatStore = create<ChatState>((set) => ({
  ...initialState,

  setCurrentConversation: (id) =>
    set({ currentConversationId: id, messages: [] }),

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  startStreaming: () =>
    set({
      isStreaming: true,
      streamingContent: "",
      currentSources: [],
      currentThinkingSteps: [],
      currentFlowSteps: [],
    }),

  appendStreamingContent: (token) =>
    set((state) => ({
      streamingContent: state.streamingContent + token,
    })),

  setCurrentSources: (sources) => set({ currentSources: sources }),

  addThinkingStep: (step) =>
    set((state) => {
      // Update existing step or add new one
      const existing = state.currentThinkingSteps.findIndex(
        (s) => s.step === step.step
      );
      if (existing >= 0) {
        const updated = [...state.currentThinkingSteps];
        updated[existing] = step;
        return { currentThinkingSteps: updated };
      }
      return { currentThinkingSteps: [...state.currentThinkingSteps, step] };
    }),

  setCurrentFlowSteps: (steps) => set({ currentFlowSteps: steps }),

  finishStreaming: (finalMessage) =>
    set((state) => ({
      isStreaming: false,
      streamingContent: "",
      messages: [...state.messages, finalMessage],
    })),

  clearStreaming: () =>
    set({
      isStreaming: false,
      streamingContent: "",
      currentSources: [],
      currentThinkingSteps: [],
      currentFlowSteps: [],
    }),

  setConversations: (conversations) => set({ conversations }),

  setIsLoadingConversations: (loading) =>
    set({ isLoadingConversations: loading }),

  addConversation: (conversation) =>
    set((state) => ({
      conversations: [conversation, ...state.conversations],
    })),

  removeConversation: (id) =>
    set((state) => ({
      conversations: state.conversations.filter((c) => c.id !== id),
    })),

  reset: () => set(initialState),
}));
