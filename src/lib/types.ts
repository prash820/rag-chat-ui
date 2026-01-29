/**
 * TypeScript types for the chat UI.
 */

export type MessageRole = "user" | "assistant";

export type ThinkingStepType = "classify" | "graph_walk" | "vector_search" | "generate";

export interface ThinkingStep {
  step: number;
  type: ThinkingStepType;
  description: string;
  details?: Record<string, unknown>;
}

export interface SourceCitation {
  file_path: string;
  function_name?: string;
  title?: string;
  content: string;
  score: number;
  chunk_type?: string;
}

export interface FlowStep {
  step: number;
  type: string;
  label: string;
  file?: string;
  function_name?: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  sources?: SourceCitation[];
  thinking_steps?: ThinkingStep[];
  flow_steps?: FlowStep[];
  query_type?: string;
}

export interface Conversation {
  id: string;
  title?: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
}

export interface ConversationListItem {
  id: string;
  title?: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  preview?: string;
}

export interface SSEEvent {
  event: string;
  data: unknown;
}
