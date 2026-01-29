/**
 * Hook for handling Server-Sent Events (SSE) streaming.
 */

import { useCallback, useRef } from "react";
import { getChatStreamUrl } from "@/lib/api";
import { useChatStore } from "@/stores/chatStore";
import { SourceCitation, ThinkingStep, FlowStep, ChatMessage } from "@/lib/types";

interface UseSSEOptions {
  onComplete?: (conversationId: string, messageId: string) => void;
  onError?: (error: Error) => void;
}

export function useSSE(options: UseSSEOptions = {}) {
  const abortControllerRef = useRef<AbortController | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const sendMessage = useCallback(
    async (message: string, conversationId?: string, agentic: boolean = false) => {
      // Abort any existing stream
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();

      // Get fresh store actions - avoids stale closure issues
      const store = useChatStore.getState();

      // Add user message immediately
      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: message,
        timestamp: new Date().toISOString(),
      };
      store.addMessage(userMessage);

      // Start streaming state
      store.startStreaming();

      let fullContent = "";
      let sources: SourceCitation[] = [];
      let thinkingSteps: ThinkingStep[] = [];
      let flowSteps: FlowStep[] = [];
      let finalConversationId = conversationId;

      try {
        const response = await fetch(getChatStreamUrl(), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            conversation_id: conversationId,
            agentic,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error("No response body");
        }

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // Parse SSE events
          const lines = buffer.split("\n");
          buffer = lines.pop() || ""; // Keep incomplete line in buffer

          let currentEvent = "";
          let currentData = "";

          for (const line of lines) {
            // Trim to handle \r from SSE format
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith("event: ")) {
              currentEvent = trimmedLine.slice(7).trim();
            } else if (trimmedLine.startsWith("data: ")) {
              currentData = trimmedLine.slice(6);

              if (currentEvent && currentData) {
                try {
                  const data = JSON.parse(currentData);

                  switch (currentEvent) {
                    case "thinking":
                      const step = data as ThinkingStep;
                      useChatStore.getState().addThinkingStep(step);
                      thinkingSteps = [...thinkingSteps.filter(s => s.step !== step.step), step];
                      break;

                    case "sources":
                      sources = data as SourceCitation[];
                      useChatStore.getState().setCurrentSources(sources);
                      break;

                    case "flow":
                      flowSteps = data as FlowStep[];
                      useChatStore.getState().setCurrentFlowSteps(flowSteps);
                      break;

                    case "token":
                      const token = data.token as string;
                      fullContent += token;
                      useChatStore.getState().appendStreamingContent(token);
                      break;

                    case "done":
                      finalConversationId = data.conversation_id;
                      const messageId = data.message_id;

                      // Create final assistant message
                      const assistantMessage: ChatMessage = {
                        id: messageId,
                        role: "assistant",
                        content: fullContent,
                        timestamp: new Date().toISOString(),
                        sources: sources.length > 0 ? sources : undefined,
                        thinking_steps: thinkingSteps.length > 0 ? thinkingSteps : undefined,
                        flow_steps: flowSteps.length > 0 ? flowSteps : undefined,
                      };

                      useChatStore.getState().finishStreaming(assistantMessage);
                      optionsRef.current.onComplete?.(finalConversationId!, messageId);
                      break;
                  }
                } catch (e) {
                  console.error("[SSE] Failed to parse data:", e, "Raw data:", currentData);
                }

                currentEvent = "";
                currentData = "";
              }
            } else if (trimmedLine === "") {
              currentEvent = "";
              currentData = "";
            }
          }
        }
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          console.log("Stream aborted");
        } else {
          console.error("SSE error:", error);
          optionsRef.current.onError?.(error as Error);
        }
        useChatStore.getState().clearStreaming();
      }
    },
    []
  );

  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      useChatStore.getState().clearStreaming();
    }
  }, []);

  return { sendMessage, abort };
}
