"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Send, Square, Bot, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MessageInputProps {
  onSend: (message: string) => void;
  onAbort?: () => void;
  isStreaming?: boolean;
  disabled?: boolean;
  placeholder?: string;
  agenticMode?: boolean;
  onToggleAgenticMode?: () => void;
}

export function MessageInput({
  onSend,
  onAbort,
  isStreaming = false,
  disabled = false,
  placeholder = "Ask about the Ownstory codebase...",
  agenticMode = true,
  onToggleAgenticMode,
}: MessageInputProps) {
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (message.trim() && !disabled && !isStreaming) {
      onSend(message.trim());
      setMessage("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex gap-2 p-4 border-t bg-background">
      {/* Agent Mode Toggle */}
      {onToggleAgenticMode && (
        <Button
          variant={agenticMode ? "default" : "outline"}
          size="icon"
          onClick={onToggleAgenticMode}
          title={agenticMode ? "Agent mode: LLM uses tools" : "Standard mode: Fixed pipeline"}
          className="flex-shrink-0"
        >
          {agenticMode ? (
            <Sparkles className="h-4 w-4" />
          ) : (
            <Bot className="h-4 w-4" />
          )}
        </Button>
      )}
      <Input
        ref={inputRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled || isStreaming}
        className="flex-1"
      />
      {isStreaming ? (
        <Button
          variant="destructive"
          size="icon"
          onClick={onAbort}
          title="Stop generating"
        >
          <Square className="h-4 w-4" />
        </Button>
      ) : (
        <Button
          onClick={handleSend}
          disabled={!message.trim() || disabled}
          size="icon"
          title="Send message"
        >
          <Send className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
