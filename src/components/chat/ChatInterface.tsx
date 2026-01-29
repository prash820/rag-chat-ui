"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useChat } from "@/hooks/useChat";
import { useConversations } from "@/hooks/useConversations";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { ConversationSidebar } from "@/components/sidebar/ConversationSidebar";
import { ThinkingSteps } from "@/components/thinking/ThinkingSteps";
import { ThemeToggle } from "@/components/ThemeToggle";

export function ChatInterface() {
  const [agenticMode, setAgenticMode] = useState(true); // Default to agentic mode

  const {
    isStreaming,
    currentThinkingSteps,
    sendMessage,
    abort,
  } = useChat();

  const {
    conversations,
    isLoadingConversations,
    currentConversationId,
    selectConversation,
    deleteConversation,
    startNewConversation,
  } = useConversations();

  return (
    <div className="h-screen flex bg-background">
      {/* Mobile sidebar */}
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 left-2 md:hidden z-10"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-72">
          <SheetTitle className="sr-only">Conversations</SheetTitle>
          <ConversationSidebar
            conversations={conversations}
            currentConversationId={currentConversationId}
            isLoading={isLoadingConversations}
            onSelectConversation={selectConversation}
            onDeleteConversation={deleteConversation}
            onNewConversation={startNewConversation}
          />
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <div className="hidden md:block w-64 flex-shrink-0">
        <ConversationSidebar
          conversations={conversations}
          currentConversationId={currentConversationId}
          isLoading={isLoadingConversations}
          onSelectConversation={selectConversation}
          onDeleteConversation={deleteConversation}
          onNewConversation={startNewConversation}
        />
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="h-12 border-b flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm md:text-base">Ownstory RAG</span>
          </div>
          <ThemeToggle />
        </div>

        {/* Thinking steps - shows during streaming */}
        {currentThinkingSteps.length > 0 && (
          <ThinkingSteps steps={currentThinkingSteps} isStreaming={isStreaming} />
        )}

        {/* Messages */}
        <MessageList />

        {/* Input */}
        <MessageInput
          onSend={(message) => sendMessage(message, agenticMode)}
          onAbort={abort}
          isStreaming={isStreaming}
          agenticMode={agenticMode}
          onToggleAgenticMode={() => setAgenticMode(!agenticMode)}
        />
      </div>
    </div>
  );
}
