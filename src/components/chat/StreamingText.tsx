"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface StreamingTextProps {
  content: string;
  isStreaming?: boolean;
}

/**
 * Preprocess markdown to ensure proper formatting.
 * Converts unicode bullets, fixes list formatting, adds proper spacing.
 */
function preprocessMarkdown(content: string): string {
  let processed = content;

  // Convert unicode bullet points (•) to markdown list syntax
  processed = processed.replace(/•\s*/g, "- ");

  // Ensure double newline before headings (##, ###, etc.)
  processed = processed.replace(/([^\n])\n?(#{1,6}\s)/g, "$1\n\n$2");

  // Ensure double newline before numbered list items at start of section
  processed = processed.replace(/([^\n\d])\n?(\d+\.\s+\*)/g, "$1\n\n$2");

  // Ensure newline before each list item (- or numbered)
  processed = processed.replace(/([^\n])\n?([-]\s)/g, "$1\n$2");
  processed = processed.replace(/([^\n])\n?(\d+\.\s)/g, "$1\n$2");

  // Add newlines before bold section headers (e.g., **Features:**)
  processed = processed.replace(/([^\n])(\*\*[A-Z][^*]+:\*\*)/g, "$1\n\n$2");

  // Fix Source references that break formatting (e.g., *Source: /docs/...)
  processed = processed.replace(/\*Source:\s*`([^`]+)`/g, "\n  *Source: `$1`*");

  // Ensure blank line before sub-lists (nested bullets)
  processed = processed.replace(/(\d+\.\s+\*[^*]+\*)\n([-])/g, "$1\n\n$2");

  return processed;
}

export function StreamingText({ content, isStreaming = false }: StreamingTextProps) {
  const processedContent = preprocessMarkdown(content);

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Style code blocks
          code: ({ className, children, ...props }) => {
            const isInline = !className;
            return isInline ? (
              <code
                className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono"
                {...props}
              >
                {children}
              </code>
            ) : (
              <code
                className="block bg-muted p-3 rounded-lg text-sm font-mono overflow-x-auto"
                {...props}
              >
                {children}
              </code>
            );
          },
          // Style paragraphs
          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
          // Style lists
          ul: ({ children }) => <ul className="list-disc pl-4 mb-2">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-4 mb-2">{children}</ol>,
          li: ({ children }) => <li className="mb-1">{children}</li>,
          // Style headings with better spacing
          h1: ({ children }) => <h1 className="text-xl font-bold mt-4 mb-2 first:mt-0">{children}</h1>,
          h2: ({ children }) => <h2 className="text-lg font-semibold mt-4 mb-2 first:mt-0 border-b border-border pb-1">{children}</h2>,
          h3: ({ children }) => <h3 className="text-base font-semibold mt-3 mb-1 first:mt-0">{children}</h3>,
          // Style pre/code blocks
          pre: ({ children }) => <pre className="bg-muted p-3 rounded-lg overflow-x-auto my-2">{children}</pre>,
          // Style strong/bold text
          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
          // Style italic/emphasis text
          em: ({ children }) => <em className="italic">{children}</em>,
        }}
      >
        {processedContent}
      </ReactMarkdown>
      {isStreaming && (
        <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-0.5" />
      )}
    </div>
  );
}
